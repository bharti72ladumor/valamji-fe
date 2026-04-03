import { Component, OnInit } from '@angular/core';
import { Deserialize, Serialize } from 'cerialize';
import { debounceTime, distinctUntilChanged, Subject } from 'rxjs';
import { BankGroup } from 'src/app/models/BankGroup';
import { activeInactiveStatus, BANK_GROUP_MASTER } from 'src/app/shared/constants/constant';
import { UtilsService } from 'src/app/shared/services/utils.service';
import { saveAs } from 'file-saver';
declare var window: any;

@Component({
  selector: 'app-bank-group',
  templateUrl: './bank-group.component.html',
  styleUrls: ['./bank-group.component.scss']
})
export class BankGroupComponent implements OnInit {

  activeInactiveStatus = activeInactiveStatus
  deleteBankGroupModal: any;

  bankGroupTH: any[] = []
  selectedIds: any[] = []
  bankGroupList: BankGroup[] = [];
  bankObj = new BankGroup();
  activeFlag: boolean = true;
  flagForSelectAll: boolean = false;

  pageNo: number = 1;
  pageSize: string = '100';
  sortOrder: string;
  sortColumn: string;
  totalData: number;

  enumForSortOrder = this.utilsService.enumForSortOrder;
  searchSubject: Subject<string> = new Subject<string>();
  searchText: string;
  pagination: any;

  constructor(public utilsService: UtilsService) {
    this.bankGroupTH = BANK_GROUP_MASTER
  }

  ngOnInit() {

    this.searchSubject.pipe(debounceTime(300), distinctUntilChanged()).subscribe((res: string) => {
      this.pageNo = 1;
      // this.pageSize = '100';
      this.searchText = null;
      this.searchText = res;
      this.getBankGroup();
    }); 
    
    this.getBankGroup();

    this.deleteBankGroupModal = new window.bootstrap.Modal(
      document.getElementById('deleteBankGroupModal')
    );

  }

  getBankGroup() {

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

    this.utilsService.postMethodAPI(false, this.utilsService.serverVariableService.BANKGROUP_LISTING, param, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.bankGroupList = Deserialize(response.content, BankGroup);
        this.totalData = response.totalElements;
        this.pagination = response;
      } else {
        this.bankGroupList = [];
      }
    })

  }

  // sorting 

  onSortTH(key) {

    if (this.utilsService.isEmptyObjectOrNullUndefined(this.bankGroupList)) {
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
    this.getBankGroup();
  }

  // Select Deselect 

  selectAll() {
    if (this.flagForSelectAll === true) {
      this.selectedIds = new Array<string>();
    }
    const obj = this.bankGroupList.filter((val, index) => {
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
    this.bankGroupList.filter((val, index) => {
      if (val['isSelected'] === false) {
        flag = false;
        return;
      }
    });
    return flag;
  }

  onChangeActive() {
    this.pageNo = 1;
    // this.pageSize = '100';
    this.getBankGroup();
  }

  // status 
  onChangeStatus(item: BankGroup, value, index) {

    this.utilsService.putMethodAPI(true, this.utilsService.serverVariableService.BANKGROUP_STATUS_CHANGE + `${item.id}/${value}`, {}, '', (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response.data)) {
        this.bankGroupList[index].isActive = value
      } else {
        this.bankGroupList[index].isActive = !value
      }
      if(!this.pagination?.first && this.pagination?.last && this.pagination?.numberOfElements === 1 && this.activeFlag) {
        this.pageNo = this.pageNo - 1
      }
      this.getBankGroup()
    }, true);
  }

  //Search
  onSearch(event: any) {
    this.searchSubject.next(event.target.value);
  }

  addPageSizeData(event) {
    this.pageNo = 1;
    this.pageSize = event;
    this.getBankGroup();
  }

  pageNumber(event) {
    this.pageNo = event
    this.getBankGroup();
  }

  trackBy(index: number, item: BankGroup): number {
    return item.id;
  }

  openDeleteBankGroupModal(obj: BankGroup) {
    this.bankObj = Serialize(obj)
    this.deleteBankGroupModal.show();
  }

  deleteBankGroup() {

    this.utilsService.deleteMethodAPI(true, this.utilsService.serverVariableService.BANKGROUP_SAVE_EDIT_DELETE + `?bankGroupId=${this.bankObj.id}`, {}, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.deleteBankGroupModal.hide();
        if(!this.pagination?.first && this.pagination?.last && this.pagination?.numberOfElements === 1) {
          this.pageNo = this.pageNo - 1
        }
        this.getBankGroup();
      }
    })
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

    this.utilsService.exportReport(param, this.utilsService.serverVariableService.BANKGROUP_REPORT).subscribe((data: any) => {
      saveAs(new Blob([data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), 'Bank Group Sheet');
    });
  }
}
