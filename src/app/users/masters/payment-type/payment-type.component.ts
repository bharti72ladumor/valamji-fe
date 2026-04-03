import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Deserialize, Serialize } from 'cerialize';
import { debounceTime, distinctUntilChanged, Subject } from 'rxjs';
import { PaymentType } from 'src/app/models/PaymentType';
import { activeInactiveStatus, PAYMENT_TYPE_MASTER } from 'src/app/shared/constants/constant';
import { UtilsService } from 'src/app/shared/services/utils.service';
import { saveAs } from 'file-saver';
declare var window: any;

@Component({
  selector: 'app-payment-type',
  templateUrl: './payment-type.component.html',
  styleUrls: ['./payment-type.component.scss']
})
export class PaymentTypeComponent implements OnInit {

  activeInactiveStatus = activeInactiveStatus
  paymentTypeMasterModal: any;
  deletePaymentTypeMasterModal: any;

  paymentTypeTH: any[] = []
  selectedIds: any[] = []
  paymentTypeList: PaymentType[] = [];
  paymentTypeObj = new PaymentType();
  activeFlag: boolean = true;
  paymentTypeGroup: FormGroup;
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
    this.paymentTypeTH = PAYMENT_TYPE_MASTER
  }

  ngOnInit() {

    this.searchSubject.pipe(debounceTime(300), distinctUntilChanged()).subscribe((res: string) => {
      this.pageNo = 1;
      // this.pageSize = '100';
      this.searchText = null;
      this.searchText = res;
      this.getPaymentTypeList();
    }); 

    this.getPaymentTypeList();
    this.paymentTypeFormGroup();

    this.paymentTypeMasterModal = new window.bootstrap.Modal(
      document.getElementById('paymentTypeMasterModal')
    );

    this.deletePaymentTypeMasterModal = new window.bootstrap.Modal(
      document.getElementById('deletePaymentTypeMasterModal')
    );

    document.getElementById('paymentTypeMasterModal').addEventListener('shown.bs.modal', () => {
      document.getElementById('f').focus();
    });

  }

  getPaymentTypeList() {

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

    this.utilsService.postMethodAPI(false, this.utilsService.serverVariableService.PAYMENT_TYPE_LISTING, param, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.paymentTypeList = Deserialize(response.content, PaymentType);
        this.totalData = response.totalElements;
        this.pagination = response;
      } else {
        this.paymentTypeList = [];
      }
    })

  }

  paymentTypeFormGroup() {
    this.paymentTypeGroup = this.fb.group({
      name: ['', Validators.compose([Validators.required, Validators.pattern(this.utilsService.validationService.PATTERN_FOR_ALPHANUMERIC_WITH_SPECIAL_CHAR)])],
      status: [true, Validators.compose([Validators.required])]
    })
  }

  openAddEditModal(obj: PaymentType, status: string) {
    this.paymentTypeObj = new PaymentType();
    this.paymentTypeGroup.reset();
    this.statusForModal = status;

    if (this.statusForModal === 'Add') {
      setTimeout(() => {
        this.paymentTypeObj.isActive = true;
      }, 100);
    }

    if (obj) {
      setTimeout(() => {
        this.paymentTypeObj = Serialize(obj);
      }, 100);
    }
    this.paymentTypeMasterModal.show();
  }

  addPageSizeData(event) {
    this.pageNo = 1;
    this.pageSize = event;
    this.getPaymentTypeList();
  }

  pageNumber(event) {
    this.pageNo = event
    this.getPaymentTypeList();
  }

  trackBy(index: number, item: PaymentType): number {
    return item.id;
  }

  onSavePaymentType() {

    if (this.paymentTypeGroup.invalid) {
      this.paymentTypeGroup.markAllAsTouched();
      return;
    }

    let param = this.utilsService.trimObjectValues(Serialize(this.paymentTypeObj));
    this.utilsService.postMethodAPI(true, this.utilsService.serverVariableService.PAYMENT_TYPE_SAVE_EDIT_DELETE, param, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.paymentTypeMasterModal.hide();
        this.getPaymentTypeList();
      }
    })

  }

  openDeletePaymentTypeModal(obj: PaymentType) {
    this.paymentTypeObj = Serialize(obj)
    this.deletePaymentTypeMasterModal.show();
  }

  deletePaymentType() {

    this.utilsService.deleteMethodAPI(true, this.utilsService.serverVariableService.PAYMENT_TYPE_SAVE_EDIT_DELETE + `?id=${this.paymentTypeObj.id}`, {}, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.deletePaymentTypeMasterModal.hide();
        if(!this.pagination?.first && this.pagination?.last && this.pagination?.numberOfElements === 1) {
          this.pageNo = this.pageNo - 1
        }
        this.getPaymentTypeList();
      }
    })
  }

  // Select Deselect 

  selectAll() {
    if (this.flagForSelectAll === true) {
      this.selectedIds = new Array<string>();
    }
    const obj = this.paymentTypeList.filter((val, index) => {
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
    this.paymentTypeList.filter((val, index) => {
      if (val['isSelected'] === false) {
        flag = false;
        return;
      }
    });
    return flag;
  }

  // sorting 

  onSortTH(key) {

    if (this.utilsService.isEmptyObjectOrNullUndefined(this.paymentTypeList)) {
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
    this.getPaymentTypeList();
  }

  onChangeStatus(item: PaymentType, value, index) {

    this.utilsService.putMethodAPI(true, this.utilsService.serverVariableService.PAYMENT_TYPE_STATUS_CHANGE + `${item.id}/${value}`, {}, '', (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response.data)) {
        this.paymentTypeList[index].isActive = value
      } else {
        this.paymentTypeList[index].isActive = !value
      }
      if(!this.pagination?.first && this.pagination?.last && this.pagination?.numberOfElements === 1 && this.activeFlag) {
        this.pageNo = this.pageNo - 1
      }
      this.getPaymentTypeList()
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
    this.getPaymentTypeList();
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

    this.utilsService.exportReport(param, this.utilsService.serverVariableService.PAYMENT_TYPE_EXPORT).subscribe((data: any) => {
      saveAs(new Blob([data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), 'Payment Type Sheet');
    });
  }
  
}
