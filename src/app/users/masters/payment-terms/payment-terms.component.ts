import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Deserialize, Serialize } from 'cerialize';
import { debounceTime, distinctUntilChanged, Subject } from 'rxjs';
import { PaymentTerms } from 'src/app/models/PaymentTerms';
import { activeInactiveStatus, PAYMENT_TERMS_MASTER } from 'src/app/shared/constants/constant';
import { UtilsService } from 'src/app/shared/services/utils.service';
import { saveAs } from 'file-saver';
declare var window: any;

@Component({
  selector: 'app-payment-terms',
  templateUrl: './payment-terms.component.html',
  styleUrls: ['./payment-terms.component.scss']
})
export class PaymentTermsComponent implements OnInit {

  activeInactiveStatus = activeInactiveStatus
  paymentTermsMasterModal: any;
  deletePaymentTermsMasterModal: any;

  paymentTermTH: any[] = []
  selectedIds: any[] = []
  paymentTermList: PaymentTerms[] = [];
  paymentTermObj = new PaymentTerms();
  activeFlag: boolean = true;
  paymentTermGroup: FormGroup;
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
    this.paymentTermTH = PAYMENT_TERMS_MASTER
  }

  ngOnInit() {

    this.searchSubject.pipe(debounceTime(300), distinctUntilChanged()).subscribe((res: string) => {
      this.pageNo = 1;
      // this.pageSize = '100';
      this.searchText = null;
      this.searchText = res;
      this.getPaymentTermsList();
    }); 

    this.getPaymentTermsList();
    this.paymentTermsFormGroup();

    this.paymentTermsMasterModal = new window.bootstrap.Modal(
      document.getElementById('paymentTermsMasterModal')
    );

    this.deletePaymentTermsMasterModal = new window.bootstrap.Modal(
      document.getElementById('deletePaymentTermsMasterModal')
    );

    document.getElementById('paymentTermsMasterModal').addEventListener('shown.bs.modal', () => {
      document.getElementById('f').focus();
    });
  }

  getPaymentTermsList() {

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

    this.utilsService.postMethodAPI(false, this.utilsService.serverVariableService.PT_LISTING, param, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.paymentTermList = Deserialize(response.content, PaymentTerms);
        this.totalData = response.totalElements;
        this.pagination = response;
      } else {
        this.paymentTermList = [];
      }
    })

  }

  paymentTermsFormGroup() {
    this.paymentTermGroup = this.fb.group({
      name: ['', Validators.compose([Validators.required, Validators.pattern(this.utilsService.validationService.PATTERN_FOR_ALPHANUMERIC_WITH_SPECIAL_CHAR)])],
      days: ['', Validators.compose([Validators.pattern(this.utilsService.validationService.PATTERN_FOR_NUMBER)])],
      status: [true, Validators.compose([Validators.required])]
    })
  }

  openAddEditModal(obj: PaymentTerms, status: string) {
    this.paymentTermObj = new PaymentTerms();
    this.paymentTermGroup.reset();
    this.statusForModal = status;

    if (this.statusForModal === 'Add') {
      setTimeout(() => {
        this.paymentTermObj.isActive = true;
      }, 100);
    }

    if (obj) {
      setTimeout(() => {
        this.paymentTermObj = Serialize(obj);
      }, 100);
    }
    this.paymentTermsMasterModal.show();
  }

  addPageSizeData(event) {
    this.pageNo = 1;
    this.pageSize = event;
    this.getPaymentTermsList();
  }

  pageNumber(event) {
    this.pageNo = event
    this.getPaymentTermsList();
  }

  trackBy(index: number, item: PaymentTerms): number {
    return item.id;
  }

  onSavePaymentTerm() {

    if (this.paymentTermGroup.invalid) {
      this.paymentTermGroup.markAllAsTouched();
      return;
    }

    let param = this.utilsService.trimObjectValues(Serialize(this.paymentTermObj));
    this.utilsService.postMethodAPI(true, this.utilsService.serverVariableService.PT_SAVE_EDIT_DELETE, param, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.paymentTermsMasterModal.hide();
        this.getPaymentTermsList();
      }
    })

  }

  openDeletePTModal(obj: PaymentTerms) {
    this.paymentTermObj = Serialize(obj)
    this.deletePaymentTermsMasterModal.show();
  }

  deletePT() {

    this.utilsService.deleteMethodAPI(true, this.utilsService.serverVariableService.PT_SAVE_EDIT_DELETE + `?id=${this.paymentTermObj.id}`, {}, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.deletePaymentTermsMasterModal.hide();
        if(!this.pagination?.first && this.pagination?.last && this.pagination?.numberOfElements === 1) {
          this.pageNo = this.pageNo - 1
        }
        this.getPaymentTermsList();
      }
    })
  }

  // Select Deselect 

  selectAll() {
    if (this.flagForSelectAll === true) {
      this.selectedIds = new Array<string>();
    }
    const obj = this.paymentTermList.filter((val, index) => {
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
    this.paymentTermList.filter((val, index) => {
      if (val['isSelected'] === false) {
        flag = false;
        return;
      }
    });
    return flag;
  }

  // sorting 

  onSortTH(key) {

    if (this.utilsService.isEmptyObjectOrNullUndefined(this.paymentTermList)) {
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
    this.getPaymentTermsList();
  }

  // status 

  onChangeStatus(item: PaymentTerms, value, index) {

    this.utilsService.putMethodAPI(true, this.utilsService.serverVariableService.PT_STATUS_CHANGE + `${item.id}/${value}`, {}, '', (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response.data)) {
        this.paymentTermList[index].isActive = value
      } else {
        this.paymentTermList[index].isActive = !value
      }
      if(!this.pagination?.first && this.pagination?.last && this.pagination?.numberOfElements === 1 && this.activeFlag) {
        this.pageNo = this.pageNo - 1
      }
      this.getPaymentTermsList()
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
    this.getPaymentTermsList();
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

    this.utilsService.exportReport(param, this.utilsService.serverVariableService.PT_EXPORT).subscribe((data: any) => {
      saveAs(new Blob([data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), 'Payment Terms Sheet');
    });
  }
}
