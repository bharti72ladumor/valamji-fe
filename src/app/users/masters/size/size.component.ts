import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Deserialize, Serialize } from 'cerialize';
import { debounceTime, distinctUntilChanged, Subject } from 'rxjs';
import { Size } from 'src/app/models/Size';
import { activeInactiveStatus, SIZE_MASTER } from 'src/app/shared/constants/constant';
import { UtilsService } from 'src/app/shared/services/utils.service';
import { saveAs } from 'file-saver';
declare var window: any;

@Component({
  selector: 'app-size',
  templateUrl: './size.component.html',
  styleUrls: ['./size.component.scss']
})
export class SizeComponent implements OnInit {

  activeInactiveStatus = activeInactiveStatus

  selectedDemo1: number = 1;
  selectedDemo2: number = 1;
  selectedPagination: number = 1;

  sizeMasterModal: any;
  deleteSizeModal: any;

  sizeTH: any[] = []
  selectedIds: any[] = []
  sizeList: Size[] = [];
  sizeObj = new Size();
  activeFlag: boolean = true;
  sizeGroup: FormGroup;
  flagForSelectAll: boolean = false;

  pageNo: number = 1;
  pageSize: string = '100';
  sortOrder: string;
  sortColumn: string;
  totalData: number;
  statusForModal: string;

  enumForSortOrder = this.utilsService.enumForSortOrder;
  searchSubject: Subject<string> = new Subject<string>();
  searchText: string;
  blob: Blob;
  pagination: any;

  constructor(public utilsService: UtilsService, private fb: FormBuilder) {
    this.sizeTH = SIZE_MASTER
  }

  ngOnInit() {

    this.searchSubject.pipe(debounceTime(300), distinctUntilChanged()).subscribe((res: string) => {
      this.pageNo = 1;
      // this.pageSize = '100';
      this.searchText = null;
      this.searchText = res;
      this.getSizeList();
    });

    this.getSizeList();
    this.sizeFormGroup();

    this.sizeMasterModal = new window.bootstrap.Modal(
      document.getElementById('sizeMasterModal')
    );

    this.deleteSizeModal = new window.bootstrap.Modal(
      document.getElementById('deleteSizeModal')
    );

    document.getElementById('sizeMasterModal').addEventListener('shown.bs.modal', () => {
      document.getElementById('f').focus();
    });
  }

  getSizeList() {

    this.flagForSelectAll = false;
    this.totalData = 0;
    this.selectedIds = []

    const param = {
      pageNo: this.pageNo,
      pageSize: this.pageSize,
      sortOrder: this.sortOrder,
      sortColumn: this.sortColumn,
      searchText: this.searchText,
      isActive: this.activeFlag
    }

    this.utilsService.postMethodAPI(false, this.utilsService.serverVariableService.SIZE_LISTING, param, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.sizeList = Deserialize(response.content, Size);
        this.totalData = response.totalElements;
        this.pagination = response;
      } else {
        this.sizeList = [];
      }
    })

  }

  sizeFormGroup() {
    this.sizeGroup = this.fb.group({
      name: ['', Validators.compose([Validators.required, Validators.pattern(this.utilsService.validationService.PATTERN_FOR_ALPHANUMERIC_WITH_SPECIAL_CHAR)])],
      short_code: ['', Validators.compose([Validators.required])],
      status: [true, Validators.compose([Validators.required])]
    })
  }

  openAddEditModal(obj: Size, status: string) {
    this.sizeObj = new Size();
    this.sizeGroup.reset();
    this.statusForModal = status;

    if (this.statusForModal === 'Add') {
      setTimeout(() => {
        this.sizeObj.isActive = true;
      }, 100);
    }

    if (obj) {
      setTimeout(() => {
        this.sizeObj = Serialize(obj);
      }, 100);
    }
    this.sizeMasterModal.show();
  }

  addPageSizeData(event) {
    this.pageNo = 1;
    this.pageSize = event;
    this.getSizeList();
  }

  pageNumber(event) {
    this.pageNo = event
    this.getSizeList();
  }

  trackBy(index: number, item: Size): number {
    return item.id;
  }

  onSaveSize() {

    if (this.sizeGroup.invalid) {
      this.sizeGroup.markAllAsTouched();
      return;
    }

    let param = this.utilsService.trimObjectValues(Serialize(this.sizeObj));
    this.utilsService.postMethodAPI(true, this.utilsService.serverVariableService.SIZE_SAVE_EDIT_DELETE, param, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.sizeMasterModal.hide();
        this.getSizeList();
      }
  })

  }

  openDeleteSizeModal(obj: Size) {
    this.sizeObj = Serialize(obj)
    this.deleteSizeModal.show();
  }

  deleteSize() {

    this.utilsService.deleteMethodAPI(true, this.utilsService.serverVariableService.SIZE_SAVE_EDIT_DELETE + `?sizeId=${this.sizeObj.id}`, {}, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.deleteSizeModal.hide();
        if(!this.pagination?.first && this.pagination?.last && this.pagination?.numberOfElements === 1) {
          this.pageNo = this.pageNo - 1
        }
        this.getSizeList();
      }
    })
  }

  // Select Deselect 

  selectAll() {
    if (this.flagForSelectAll === true) {
      this.selectedIds = new Array<string>();
    }
    const obj = this.sizeList.filter((val, index) => {
      if (this.flagForSelectAll === true) {
        val['isSelected'] = true;
        this.selectedIds.push(val.id);
      } else {
        val['isSelected'] = false;
        this.selectedIds.splice(index, 1);
      }
    });
    if (this.flagForSelectAll === false) {
      this.selectedIds = new Array<string>();
    }
  }

  selectUnselect(id: number, index, value) {

    const isSelected = this.selectedIds.includes(id);

    if (value && !isSelected) {

      this.selectedIds.push(id);

    } else if (!value && isSelected) {

      const assetIndex = this.selectedIds.indexOf(id);
      this.selectedIds.splice(assetIndex, 1);
    }
    this.flagForSelectAll = this.checkIfAllSelected();
  }

  checkIfAllSelected() {
    let flag = true;
    this.sizeList.filter((val, index) => {
      if (val['isSelected'] === false) {
        flag = false;
        return;
      }
    });
    return flag;
  }

  // sorting 

  onSortTH(key) {

    if (this.utilsService.isEmptyObjectOrNullUndefined(this.sizeList)) {
      return;
    }

    if (key === this.sortColumn) {
      if (this.sortOrder === this.enumForSortOrder.A) {
        this.sortOrder = this.enumForSortOrder.D;
      } else if (this.sortOrder === this.enumForSortOrder.D) {
        this.sortOrder = this.enumForSortOrder.A;
      }
    } else {
      this.sortOrder = this.enumForSortOrder.D;
    }

    this.sortColumn = key;
    this.getSizeList();
  }

  // status 

  onChangeStatus(item: Size, value, index) {

    this.utilsService.putMethodAPI(true, this.utilsService.serverVariableService.SIZE_STATUS_CHANGE + `${item.id}/${value}`, {}, '', (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response.data)) {
        this.sizeList[index].isActive = value
      } else {
        this.sizeList[index].isActive = !value
      }
      if(!this.pagination?.first && this.pagination?.last && this.pagination?.numberOfElements === 1 && this.activeFlag) {
        this.pageNo = this.pageNo - 1
      }
      this.getSizeList()
    }, true);
  }

  //Search
  onSearch(event: any) {
    this.searchSubject.next(event.target.value);
  }

  // active/inactive

  onChangeActive() {
    this.pageNo = 1;
    // this.pageSize = '100';
    this.getSizeList();
  }

  // export 

  exportReport() {

    const param = {
      searchText: this.searchText,
      isActive: this.activeFlag,
      ids: this.selectedIds ? this.selectedIds : [],
      sortOrder: this.sortOrder,
      sortColumn: this.sortColumn,
    }

    this.utilsService.exportReport(param, this.utilsService.serverVariableService.SIZE_EXPORT).subscribe((data: any) => {
      saveAs(new Blob([data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), 'Size Sheet');
    });
  }
}
