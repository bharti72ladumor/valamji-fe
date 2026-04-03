import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Deserialize, Serialize } from 'cerialize';
import { debounceTime, distinctUntilChanged, Subject } from 'rxjs';
import { Reason } from 'src/app/models/Reason';
import { activeInactiveStatus, REASON_MASTER } from 'src/app/shared/constants/constant';
import { UtilsService } from 'src/app/shared/services/utils.service';
import { saveAs } from 'file-saver';
declare var window: any;

@Component({
  selector: 'app-not-interested-reason',
  templateUrl: './not-interested-reason.component.html',
  styleUrls: ['./not-interested-reason.component.scss']
})
export class NotInterestedReasonComponent implements OnInit {

  activeInactiveStatus = activeInactiveStatus
  reasonMasterModal: any;
  deleteReasonMasterModal: any;

  reasonTH: any[] = []
  selectedIds: any[] = []
  reasonList: Reason[] = [];
  reasonObj = new Reason();
  activeFlag: boolean = true;
  reasonGroup: FormGroup;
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
  pagination: any;

  constructor(public utilsService: UtilsService, private fb: FormBuilder) {
    this.reasonTH = REASON_MASTER
  }

  ngOnInit() {

    this.searchSubject.pipe(debounceTime(300), distinctUntilChanged()).subscribe((res: string) => {
      this.pageNo = 1;
      // this.pageSize = '100';
      this.searchText = null;
      this.searchText = res;
      this.getReasonList();
    }); 

    this.getReasonList();
    this.reasonFormGroup();

    this.reasonMasterModal = new window.bootstrap.Modal(
      document.getElementById('reasonMasterModal')
    );

    this.deleteReasonMasterModal = new window.bootstrap.Modal(
      document.getElementById('deleteReasonMasterModal')
    );

    document.getElementById('reasonMasterModal').addEventListener('shown.bs.modal', () => {
      document.getElementById('f').focus();
    });
  }

  getReasonList() {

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

    this.utilsService.postMethodAPI(false, this.utilsService.serverVariableService.REASON_LISTING, param, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.reasonList = Deserialize(response.content, Reason);
        this.totalData = response.totalElements;
        this.pagination = response;
      } else {
        this.reasonList = [];
      }
    })
  }

  reasonFormGroup() {
    this.reasonGroup = this.fb.group({
      name: ['', Validators.compose([Validators.required, Validators.pattern(this.utilsService.validationService.PATTERN_FOR_ALPHANUMERIC_WITH_SPECIAL_CHAR)])],
      short_code: ['', Validators.compose([Validators.required])],
      status: [true, Validators.compose([Validators.required])]
    })
  }

  openAddEditModal(obj: Reason, status: string) {
    this.reasonObj = new Reason();
    this.reasonGroup.reset();
    this.statusForModal = status;

    if (this.statusForModal === 'Add') {
      setTimeout(() => {
        this.reasonObj.isActive = true;
      }, 100);
    }

    if (obj) {
      setTimeout(() => {
        this.reasonObj = Serialize(obj);
      }, 100);
    }
    this.reasonMasterModal.show();
  }

  addPageSizeData(event) {
    this.pageNo = 1;
    this.pageSize = event;
    this.getReasonList();
  }

  pageNumber(event) {
    this.pageNo = event
    this.getReasonList();
  }

  trackBy(index: number, item: Reason): number {
    return item.id;
  }

  onSaveReason() {

    if (this.reasonGroup.invalid) {
      this.reasonGroup.markAllAsTouched();
      return;
    }

    let param = this.utilsService.trimObjectValues(Serialize(this.reasonObj));
    this.utilsService.postMethodAPI(true, this.utilsService.serverVariableService.REASON_SAVE_EDIT_DELETE, param, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.reasonMasterModal.hide();
        this.getReasonList();
      }
    })

  }

  openDeleteReasonModal(obj: Reason) {
    this.reasonObj = Serialize(obj)
    this.deleteReasonMasterModal.show();
  }
  
  deleteReason() {
    this.utilsService.deleteMethodAPI(true, this.utilsService.serverVariableService.REASON_SAVE_EDIT_DELETE + `?id=${this.reasonObj.id}`, {}, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.deleteReasonMasterModal.hide();
        if(!this.pagination?.first && this.pagination?.last && this.pagination?.numberOfElements === 1) {
          this.pageNo = this.pageNo - 1
        }
        this.getReasonList();
      }
    })
  }

  // Select Deselect 

  selectAll() {
    if (this.flagForSelectAll === true) {
      this.selectedIds = new Array<string>();
    }
    const obj = this.reasonList.filter((val, index) => {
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
    this.reasonList.filter((val, index) => {
      if (val['isSelected'] === false) {
        flag = false;
        return;
      }
    });
    return flag;
  }

  // sorting 

  onSortTH(key) {

    if (this.utilsService.isEmptyObjectOrNullUndefined(this.reasonList)) {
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
    this.getReasonList();
  }

  // status 

  onChangeStatus(item: Reason, value, index) {

    this.utilsService.putMethodAPI(true, this.utilsService.serverVariableService.REASON_STATUS_CHANGE + `${item.id}/${value}`, {}, '', (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response.data)) {
        this.reasonList[index].isActive = value
      } else {
        this.reasonList[index].isActive = !value
      }
      if(!this.pagination?.first && this.pagination?.last && this.pagination?.numberOfElements === 1 && this.activeFlag) {
        this.pageNo = this.pageNo - 1
      }
      this.getReasonList()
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
    this.getReasonList();
  }

  // export 

  exportReport() {

    const param = {
      ids: this.selectedIds ? this.selectedIds : [],
      searchText: this.searchText,
      isActive: this.activeFlag,
      sortOrder: this.sortOrder,
      sortColumn: this.sortColumn,
    }

    this.utilsService.exportReport(param, this.utilsService.serverVariableService.REASON_REPORT).subscribe((data: any) => {
      saveAs(new Blob([data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), 'Reason Sheet');
    });
  }
  
}
