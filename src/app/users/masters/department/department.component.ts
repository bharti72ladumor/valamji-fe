import { Component, computed, OnInit, signal } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Deserialize, Serialize } from 'cerialize';
import { debounceTime, distinctUntilChanged, Subject } from 'rxjs';
import { Department } from 'src/app/models/Department';
import { activeInactiveStatus, DEPT_MASTER } from 'src/app/shared/constants/constant';
import { UtilsService } from 'src/app/shared/services/utils.service';
import { saveAs } from 'file-saver';
import { createArraySignal, initObj } from '@libs';

declare var window: any;

@Component({
  selector: 'app-department',
  templateUrl: './department.component.html',
  styleUrls: ['./department.component.scss']
})
export class DepartmentComponent implements OnInit {

  activeInactiveStatus = activeInactiveStatus
  deptMasterModal: any;
  deleteDeptMasterModal: any;

  deptTH: any[] = []
  deptList = createArraySignal<Department>([]);
  filteredList = computed(() => this.deptList.get().filter(item => item.isSelected).map(item => item.id))
  deptListEmpty = computed(() => this.deptList.get().length === 0);
  checkIfAllSelected = computed(() => this.deptList.get().every(item => item.isSelected));
  deptObj = new Department();
  activeFlag: boolean = true;
  deptGroup: FormGroup;
  flagForSelectAll = signal(false);

  pageNo: number = 1;
  pageSize: string = '100';
  sortOrder: string;
  sortColumn: string;
  totalData: number;
  statusForModal: string;

  enumForSortOrder = this.utilsService.enumForSortOrder;
  searchSubject: Subject<string> = new Subject<string>();
  searchText: string;
  pagination: any;

  constructor(public utilsService: UtilsService, private fb: FormBuilder) {
    this.deptTH = DEPT_MASTER
    this.deptFormGroup();
  }

  ngOnInit() {

    this.searchSubject.pipe(debounceTime(300), distinctUntilChanged()).subscribe((res: string) => {
      this.pageNo = 1;
      // this.pageSize = '100';
      this.searchText = null;
      this.searchText = res;
      this.getDeptList();
    }); 

    this.getDeptList();

    this.deptMasterModal = new window.bootstrap.Modal(
      document.getElementById('deptMasterModal')
    );

    this.deleteDeptMasterModal = new window.bootstrap.Modal(
      document.getElementById('deleteDeptMasterModal')
    );

    document.getElementById('deptMasterModal').addEventListener('shown.bs.modal', () => {
      document.getElementById('f').focus();
    });

  }

  getDeptList() {

    this.flagForSelectAll.set(false);
    this.totalData = 0;

    const param = {
      pageNo: this.pageNo,
      pageSize: this.pageSize,
      sortOrder: this.sortOrder,
      sortColumn: this.sortColumn,
      name: this.searchText,
      isActive: this.activeFlag
    }

    this.utilsService.postMethodAPI(false, this.utilsService.serverVariableService.DEPT_LISTING, param, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.deptList.set(Deserialize(response.content, Department));
        this.totalData = response.totalElements;
        this.pagination = response;
      } else {
        this.deptList.set([]);
      }
    })

  }

  deptFormGroup() {
    this.deptGroup = this.fb.group({
      name: ['', Validators.compose([Validators.required, Validators.pattern(this.utilsService.validationService.PATTERN_FOR_ALPHANUMERIC_WITH_SPECIAL_CHAR)])],
      status: [true, Validators.compose([Validators.required])]
    })
  }

  openAddEditModal(obj: Department, status: string) {
    this.deptObj = new Department();
    this.deptGroup.reset();
    this.statusForModal = status;

    if (this.statusForModal === 'Add') {
      setTimeout(() => {
        this.deptObj.isActive = true;
      }, 100);
    }

    if (obj) {
      setTimeout(() => {
        this.deptObj = Serialize(obj);
      }, 100);
    }
    this.deptMasterModal.show();
  }

  addPageSizeData(event) {
    this.pageNo = 1;
    this.pageSize = event;
    this.getDeptList();
  }

  pageNumber(event) {
    this.pageNo = event
    this.getDeptList();
  }

  trackBy(index: number, item: Department): number {
    return item.id;
  }

  onSaveDept() {

    if (this.deptGroup.invalid) {
      this.deptGroup.markAllAsTouched();
      return;
    }

    let param = this.utilsService.trimObjectValues(Serialize(this.deptObj));
    this.utilsService.postMethodAPI(true, this.utilsService.serverVariableService.DEPT_SAVE_EDIT_DELETE, param, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.deptMasterModal.hide();
        this.getDeptList();
      }
    })

  }

  openDeleteDeptModal(obj: Department) {
    this.deptObj = Serialize(obj)
    this.deleteDeptMasterModal.show();
  }

  deleteDept() {

    this.utilsService.deleteMethodAPI(true, this.utilsService.serverVariableService.DEPT_SAVE_EDIT_DELETE + `?id=${this.deptObj.id}`, {}, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.deleteDeptMasterModal.hide();
        if(!this.pagination?.first && this.pagination?.last && this.pagination?.numberOfElements === 1) {
          this.pageNo = this.pageNo - 1
        }
        this.getDeptList();
      }
    })
  }

  // Select Deselect 

  selectAll($event: any) {
    for (const item of this.deptList.get()) {
      const index = this.deptList.get().indexOf(item);
      this.selectUnselect(index, $event);
    }
  }

  selectUnselect(index: number, $event: any) {
    this.deptList.updateAt(index, item => initObj(Department, { ...item, isSelected: $event }));
    this.flagForSelectAll.set(this.checkIfAllSelected());
  }

  // sorting 

  onSortTH(key: string) {
    if (this.utilsService.isEmptyObjectOrNullUndefined(this.deptListEmpty())) {
      return;
    }
    const { A, D } = this.enumForSortOrder;
    this.sortOrder = (key === this.sortColumn && this.sortOrder === A) ? D : (key === this.sortColumn && this.sortOrder === D) ? A : D;
    this.sortColumn = key;
    this.getDeptList();
  }

  // status 

  onChangeStatus(item: Department, value: boolean, index: number) {

    this.utilsService.putMethodAPI(true, this.utilsService.serverVariableService.DEPT_STATUS_CHANGE + `${item.id}`, {}, '', (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response.data)) {
        this.deptList.updateAt(index, item => initObj(Department, { ...item, isActive: value }));
      } else {
        this.deptList.updateAt(index, item => initObj(Department, { ...item, isActive: !value }));
      }
      if(!this.pagination?.first && this.pagination?.last && this.pagination?.numberOfElements === 1 && this.activeFlag) {
        this.pageNo = this.pageNo - 1
      }
      this.getDeptList()
    }, true);
  }

  //Search
  onSearch(event: any) {
    this.searchSubject.next(event.target.value);
  }

  // active/inactive

  onChangeActive() {
    this.pageNo = 1;
    this.getDeptList();
  }

  // export 

  exportReport() {

    const param = {
      searchText: this.searchText,
      isActive: this.activeFlag,
      ids: this.filteredList(),
      sortOrder: this.sortOrder,
      sortColumn: this.sortColumn,
    }

    this.utilsService.exportReport(param, this.utilsService.serverVariableService.DEPT_EXPORT).subscribe((data: any) => {
      saveAs(new Blob([data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), 'Department Sheet');
    });
  }
}
