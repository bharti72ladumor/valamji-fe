import { Component, OnInit } from '@angular/core';
import { UtilsService } from 'src/app/shared/services/utils.service';
import { saveAs } from 'file-saver';
import { activeInactiveStatus, CURRENCY_MASTER } from 'src/app/shared/constants/constant';
import { debounceTime, distinctUntilChanged, Subject } from 'rxjs';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Currency } from 'src/app/models/Currency';
import { Deserialize, Serialize } from 'cerialize';
declare var window: any;

@Component({
  selector: 'app-currency',
  templateUrl: './currency.component.html',
  styleUrls: ['./currency.component.scss']
})
export class CurrencyComponent implements OnInit {

  activeInactiveStatus = activeInactiveStatus
  currencyMasterModal: any;
  deleteCurrencyMasterModal: any;

  currencyTH: any[] = []
  selectedIds: any[] = []
  currencyList: Currency[] = [];
  currencyObj = new Currency();
  activeFlag: boolean = true;
  currencyGroup: FormGroup;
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
    this.currencyTH = CURRENCY_MASTER
  }

  ngOnInit() {

    this.searchSubject.pipe(debounceTime(300), distinctUntilChanged()).subscribe((res: string) => {
      this.pageNo = 1;
      // this.pageSize = '100';
      this.searchText = null;
      this.searchText = res;
      this.getCurrencyList();
    });

    this.getCurrencyList();
    this.currencyFormGroup();

    this.currencyMasterModal = new window.bootstrap.Modal(
      document.getElementById('currencyMasterModal')
    );

    this.deleteCurrencyMasterModal = new window.bootstrap.Modal(
      document.getElementById('deleteCurrencyMasterModal')
    );

    document.getElementById('currencyMasterModal').addEventListener('shown.bs.modal', () => {
      document.getElementById('f').focus();
    });
  }

  getCurrencyList() {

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

    this.utilsService.postMethodAPI(false, this.utilsService.serverVariableService.CURRENCY_LISTING, param, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.currencyList = Deserialize(response.content, Currency);
        this.totalData = response.totalElements;
        this.pagination = response;
      } else {
        this.currencyList = [];
      }
    })

  }

  currencyFormGroup() {
    this.currencyGroup = this.fb.group({
      name: ['', Validators.compose([Validators.required, Validators.pattern(this.utilsService.validationService.PATTERN_FOR_ALPHANUMERIC_WITH_SPECIAL_CHAR)])],
      symbol: ['', Validators.compose([Validators.required])],
      rate: [''],
      status: [true, Validators.compose([Validators.required])]
    })
  }

  openAddEditModal(obj: Currency, status: string) {
    this.currencyObj = new Currency();
    this.currencyGroup.reset();
    this.statusForModal = status;

    const fields = ['name', 'symbol', 'status'];

    if (this.statusForModal === 'Add') {
      setTimeout(() => {
        this.currencyObj.isActive = true;
        fields.map((f) => { this.currencyGroup.controls[f].enable() })
      }, 100);
    }

    if (obj) {
      setTimeout(() => {
        this.currencyObj = Serialize(obj);

        if (obj.isDefault) {
          fields.map((f) => { this.currencyGroup.controls[f].disable() })
        } else {
          fields.map((f) => { this.currencyGroup.controls[f].enable() })
        }
        this.currencyGroup.updateValueAndValidity();

      }, 100);
    }
    this.currencyMasterModal.show();
  }

  addPageSizeData(event) {
    this.pageNo = 1;
    this.pageSize = event;
    this.getCurrencyList();
  }

  pageNumber(event) {
    this.pageNo = event
    this.getCurrencyList();
  }

  trackBy(index: number, item: Currency): number {
    return item.id;
  }

  onSaveCurrency() {

    if (this.currencyGroup.invalid) {
      this.currencyGroup.markAllAsTouched();
      return;
    }

    let param = this.utilsService.trimObjectValues(Serialize(this.currencyObj));
    this.utilsService.postMethodAPI(true, this.utilsService.serverVariableService.CURRENCY_SAVE_EDIT_DELETE, param, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.currencyMasterModal.hide();
        this.getCurrencyList();
      }
    })

  }

  openDeleteCurrencyModal(obj: Currency) {
    this.currencyObj = Serialize(obj)
    this.deleteCurrencyMasterModal.show();
  }

  deleteCurrency() {

    this.utilsService.deleteMethodAPI(true, this.utilsService.serverVariableService.CURRENCY_SAVE_EDIT_DELETE + `?id=${this.currencyObj.id}`, {}, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.deleteCurrencyMasterModal.hide();
        if(!this.pagination?.first && this.pagination?.last && this.pagination?.numberOfElements === 1) {
          this.pageNo = this.pageNo - 1
        }
        this.getCurrencyList();
      }
    })
  }

  // Select Deselect 

  selectAll() {
    if (this.flagForSelectAll === true) {
      this.selectedIds = new Array<string>();
    }
    const obj = this.currencyList.filter((val, index) => {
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
    this.currencyList.filter((val, index) => {
      if (val['isSelected'] === false) {
        flag = false;
        return;
      }
    });
    return flag;
  }

  // sorting 

  onSortTH(key) {

    if (this.utilsService.isEmptyObjectOrNullUndefined(this.currencyList)) {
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
    this.getCurrencyList();
  }

  // status 

  onChangeStatus(item: Currency, value, index) {

    this.utilsService.putMethodAPI(true, this.utilsService.serverVariableService.CURRENCY_STATUS_CHANGE + `${item.id}/${value}`, {}, '', (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response.data)) {
        this.currencyList[index].isActive = value
      } else {
        this.currencyList[index].isActive = !value
      }
      if(!this.pagination?.first && this.pagination?.last && this.pagination?.numberOfElements === 1 && this.activeFlag) {
        this.pageNo = this.pageNo - 1
      }
      this.getCurrencyList()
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
    this.getCurrencyList();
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

    this.utilsService.exportReport(param, this.utilsService.serverVariableService.CURRENCY_EXPORT).subscribe((data: any) => {
      saveAs(new Blob([data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), 'Currency Sheet');
    });
  }

}
