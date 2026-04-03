import { Injectable } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { EnumForRegDetailTabs } from '@enums/EnumForRegDetailTabs.enum';
import { Registration } from '@modal/Registration';
import { RegistrationPagination } from '@modal/request/RegistrationPagination';
import { UtilsService } from '@service/utils.service';
import { Serialize, Deserialize } from 'cerialize';
import { saveAs } from 'file-saver';
import { Subject } from 'rxjs';
import { activeInactiveStatus, BlackBlockList, REG_LIST } from 'src/app/shared/constants/constant';

@Injectable({
  providedIn: 'root'
})
export class RegistrationService {

  enumForSortOrder = this.utilsService.enumForSortOrder;
  selectedIds: any[] = [];
  paginationRequest = new RegistrationPagination();
  activeInactiveStatus = activeInactiveStatus;
  blackblockStatus = BlackBlockList;

  isBlockBlacklist: string;
  regList: Registration[] = [];
  regTH: any[] = [];
  regDropdown: any;
  regObj = new Registration();
  selectedDocIndex: number;
  deleteRegModal: any;
  deleteRegModalDocs: any;

  //reg details
  activeFlagDetail: boolean = null;
  regId: number = null;
  regDetailsList: Registration[] = [];
  regObjDetail = new Registration();
  selectedRegIndex: number = 0;
  enumForTab = EnumForRegDetailTabs
  selectedTab: string = this.enumForTab.OVERVIEW;
  deleteRegModalDetails: any;
  searchItem: string;
  searchSubject: Subject<string> = new Subject<string>();
  selectedItemStatus: boolean = null;
  itemFilterSubject: Subject<boolean> = new Subject<boolean>();

  constructor(public utilsService: UtilsService, public route: ActivatedRoute) { 
    this.regTH = REG_LIST
  }

  getAllReg() {

    let ls_param = null
    ls_param = JSON.parse(localStorage.getItem('param'))

    if (!this.utilsService.isNullUndefinedOrBlank(ls_param)) {
      if (ls_param.pageName === 'reg') {
        this.paginationRequest.pageNo = ls_param.pageNo,
          this.paginationRequest.pageSize = ls_param.pageSize,
          this.paginationRequest.sortOrder = ls_param.sortOrder
          this.paginationRequest.sortColumn = ls_param.sortColumn,
          this.paginationRequest.name = ls_param.name,
          this.paginationRequest.registrationType = ls_param.registrationType,
          this.paginationRequest.isActive = ls_param.isActive
          this.paginationRequest.isBlocklist = ls_param.isBlocklist
          this.paginationRequest.isBlacklist = ls_param.isBlacklist
      }
    }

    this.paginationRequest.flagForSelectAll = false;
    this.selectedIds = []

    if (this.isBlockBlacklist === 'black') {
      this.paginationRequest.isBlacklist = true;
      this.paginationRequest.isBlocklist = null;
    }
    if (this.isBlockBlacklist === 'block') {
      this.paginationRequest.isBlacklist = null;
      this.paginationRequest.isBlocklist = true;
    }
    if (!this.isBlockBlacklist) {
      this.paginationRequest.isBlacklist = null;
      this.paginationRequest.isBlocklist = null;
    }

    this.utilsService.postMethodAPI(false, this.utilsService.serverVariableService.REG_LISTING, Serialize(this.paginationRequest), (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.regList = Deserialize(response.content, Registration);
        this.regList.forEach(a => {
          a.profileUrl = a.registrationDocsList.filter(a => !a.customerDetailId && !a.supplierDetailId)[0];
        })
        this.paginationRequest.totalData = response.totalElements;
        this.paginationRequest.pagination = response;
        localStorage.removeItem('param')
      } else {
        this.regList = [];
      }
    })
  }

  getPaginationReqData() {
    this.regDropdown = null;
    this.utilsService.getMethodAPI(false, this.utilsService.serverVariableService.REG_LIST_DROPDOWN, null, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.regDropdown = response;
      }
    })
  }

  //pagination
  addPageSizeData(event) {
    this.paginationRequest.pageNo = 1;
    this.paginationRequest.pageSize = event;
    this.getAllReg();
  }

  pageNumber(event) {
    this.paginationRequest.pageNo = event
    this.getAllReg();
  }

  trackBy(index: number, item: Registration): number {
    return item.id;
  }

  redirectToDetails() {
    let param = null;
    param = {
      pageNo: this.paginationRequest.pageNo,
      pageSize: this.paginationRequest.pageSize,
      sortOrder: this.paginationRequest.sortOrder,
      sortColumn: this.paginationRequest.sortColumn,
      name: this.paginationRequest.name,
      isActive: this.paginationRequest.isActive,
      registrationType: this.paginationRequest.registrationType,
      isBlocklist: this.paginationRequest.isBlocklist,
      isBlacklist: this.paginationRequest.isBlacklist,
      pageName: 'reg'
    }
    localStorage.setItem('param', JSON.stringify(param))
  }

  // Select Deselect 
  selectAll() {
    if (this.paginationRequest.flagForSelectAll === true) {
      this.selectedIds = new Array<string>();
    }
    const obj = this.regList.filter((val, index) => {
      if (this.paginationRequest.flagForSelectAll === true) {
        val['isSelected'] = true;
        this.selectedIds.push(val.id);
      } else {
        val['isSelected'] = false;
        this.selectedIds.splice(index, 1);
      }
    });
    if (this.paginationRequest.flagForSelectAll === false) {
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
    this.paginationRequest.flagForSelectAll = this.checkIfAllSelected();
  }

  checkIfAllSelected() {
    let flag = true;
    this.regList.filter((val, index) => {
      if (val['isSelected'] === false) {
        flag = false;
        return;
      }
    });
    return flag;
  }

  // sorting 
  onSortTH(key) {

    if (this.utilsService.isEmptyObjectOrNullUndefined(this.regList)) {
      return;
    }

    if (key === this.paginationRequest.sortColumn) {
      if (this.paginationRequest.sortOrder === this.enumForSortOrder.A) {
        this.paginationRequest.sortOrder = this.enumForSortOrder.D;
      } else if (this.paginationRequest.sortOrder === this.enumForSortOrder.D) {
        this.paginationRequest.sortOrder = this.enumForSortOrder.A;
      }
    } else {
      this.paginationRequest.sortOrder = this.enumForSortOrder.D;
    }

    this.paginationRequest.sortColumn = key;
    this.getAllReg();
  }

  //Search
  onSearch(event: any) {
    this.paginationRequest.searchSubject.next(event.target.value);
  }

  // active/inactive
  onChangeActive() {
    this.paginationRequest.pageNo = 1;
    this.getAllReg();
  }

  // status 
  onChangeStatus(item: Registration, value, index) {
    this.utilsService.putMethodAPI(true, this.utilsService.serverVariableService.REG_STATUS_CHANGE + `/${item.id}/${value} `, {}, '', (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response.data)) {
        this.regList[index].isActive = value
      } else {
        this.regList[index].isActive = !value
      }
      if (!this.paginationRequest.pagination?.first && this.paginationRequest.pagination?.last && this.paginationRequest.pagination?.numberOfElements === 1 && this.paginationRequest.isActive) {
        this.paginationRequest.pageNo = this.paginationRequest.pageNo - 1
      }
      this.getAllReg()
    }, true);
  }

  // export 
  exportReport() {

    const param = {
      ids: this.selectedIds ? this.selectedIds : [],
      isActive: this.paginationRequest.isActive,
      name: this.paginationRequest.name,
      sortOrder: this.paginationRequest.sortOrder,
      sortColumn: this.paginationRequest.sortColumn,
      registrationType: this.paginationRequest.registrationType,
      isBlocklist: this.paginationRequest.isBlocklist,
      isBlacklist: this.paginationRequest.isBlacklist,
    }

    this.utilsService.exportReport(param, this.utilsService.serverVariableService.REG_EXPORT).subscribe((data: any) => {
      saveAs(new Blob([data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), 'Registration Sheet');
    });
  }

  /// delete
  openDeleteRegModal(obj: Registration) {
    this.regObj = Serialize(obj)
    this.deleteRegModal.show();
  }

  deleteReg() {

    this.utilsService.deleteMethodAPI(true, this.utilsService.serverVariableService.REG_SAVE_EDIT_DELETE + `?registrationId=${this.regObj.id}`, {}, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.deleteRegModal.hide();
        if (!this.paginationRequest.pagination?.first && this.paginationRequest.pagination?.last && this.paginationRequest.pagination?.numberOfElements === 1) {
          this.paginationRequest.pageNo = this.paginationRequest.pageNo - 1
        }
        this.getAllReg();
      }
    })
  }

  openDeleteDocsModal(index: number, obj: Registration) {
    this.regObj = Serialize(obj)
    this.selectedDocIndex = index;
    this.deleteRegModalDocs.show();
  }

  deleteDocFromList() {
    this.utilsService.deleteMethodAPI(true, this.utilsService.serverVariableService.REG_DELETE_DOC + `?registrationDocId=${this.regObj.registrationDocsList[this.selectedDocIndex].id}`, {}, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.deleteRegModalDocs.hide();
        this.getAllReg();
      }
    })
  }

  // Details 

  getRegDetails(index: number, regId: number) {

    this.selectedRegIndex = index ? index : 0;
    this.regId = regId ? regId : null;
    this.regObjDetail = new Registration();

    const param = {
      id: this.regId ? this.regId : null,
      isActive: this.activeFlagDetail,
      registrationType: null,
      associateItemName: this.searchItem,
      associateItemIsActive: this.selectedItemStatus
    }

    this.utilsService.postMethodAPI(false, this.utilsService.serverVariableService.REG_DETAILS, param, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.regDetailsList = Deserialize(response.Suppliers, Registration);
        this.regDetailsList.forEach(a => {
          a.profileUrl = Serialize(a.registrationDocsList.filter(a => !a.customerDetailId && !a.supplierDetailId)[0])
        })
        this.selectedRegIndex = this.regDetailsList.findIndex(reg => reg.id === this.regId)
        if (response.Registraion) {
          this.regObjDetail = Deserialize(response.Registraion, Registration);
        }
        else {
          this.regObjDetail = null;
        }
      }
    })
  }

  onChangeActiveDetail() {
    this.selectedRegIndex = 0;
    this.getRegDetails(this.selectedRegIndex, null);
  }

  changeRegDetailsTab(value: string) {
    this.selectedTab = value;
  }

  changeItem(index: number, id: number) {
    this.utilsService.redirectTo('/users/registration/registration-details/' + id + '/' + this.activeFlagDetail)
    this.getRegDetails(index, id);
  }

  changeActiveInactive(type: string, index?: number, childIndex?: number) {

    let API = null;

    if (type === 'status') {
      API = this.utilsService.serverVariableService.REG_STATUS_CHANGE +
        `/${this.regId}/${this.regObjDetail.isActive}`
    }
    if (type === 'SA') {
      API = this.utilsService.serverVariableService.REG_SA_STATUS_CHANGE +
        `/${this.regObjDetail.shippingAddressList[index].id}/${this.regObjDetail.shippingAddressList[index].isActive}`
    }
    if (type === 'BA') {
      API = this.utilsService.serverVariableService.REG_GST_STATUS_CHANGE +
        `/${this.regObjDetail.gstList[index].gstDetails[childIndex].id}/${this.regObjDetail.gstList[index].gstDetails[childIndex].isActive}`
    }

    this.utilsService.putMethodAPI(true, API, {}, '', (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.getRegDetails(this.selectedRegIndex, this.regId)
      }
    });
  }

  // delete From Detials
  openDeleteDetailsReg(item: Registration) {
    this.regObj = Serialize(item)
    this.deleteRegModalDetails.show()
  }

  deleteRegDetails() {
    this.utilsService.deleteMethodAPI(true, this.utilsService.serverVariableService.REG_SAVE_EDIT_DELETE + `?registrationId=${this.regObj.id}`, {}, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.deleteRegModalDetails.hide();
        this.utilsService.redirectTo('/users/registration/')
      }
    })
  }

  onSearchItem(event: any) {
    this.searchSubject.next(event.target.value);
  }

  onChangeItemStatus(event) {
    if(event) {
      this.itemFilterSubject.next(event.value);
    } else this.itemFilterSubject.next(null);
  }

  createPO = () => {

    const param = {
      regId: this.regId,
      items: (this.regObjDetail?.associatedItems || []).filter(a => a.isActive && (a.breachAlert || []).find(a => a.sortOrder == 1)?.breachQty).map(v => v.id)
    }

    localStorage.setItem('registration', JSON.stringify(param))
    this.utilsService.redirectTo('/users/purchases/po-import/new-po-import/')
  }
}
