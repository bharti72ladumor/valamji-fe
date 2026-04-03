import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Deserialize, Serialize } from 'cerialize';
import { ExpanseType } from 'src/app/models/ExpanseType';
import { MasterPagination } from 'src/app/models/request/MasterPagination';
import { activeInactiveStatus, EXPENSE_TYPE_MASTER } from 'src/app/shared/constants/constant';
import { UtilsService } from 'src/app/shared/services/utils.service';
import { saveAs } from 'file-saver';
import { debounceTime, distinctUntilChanged } from 'rxjs';
declare var window: any;

@Component({
  selector: 'app-expense-type',
  templateUrl: './expense-type.component.html',
  styleUrls: ['./expense-type.component.scss']
})
export class ExpenseTypeComponent implements OnInit {

  activeInactiveStatus = activeInactiveStatus
  expenseTypeModal: any;
  deleteExpenseModal: any;

  enumForSortOrder = this.utilsService.enumForSortOrder;
  expanseTypeTH: any[] = []
  selectedIds: any[] = [];
  paginationRequest = new MasterPagination();
  expanseTypeList: ExpanseType[] = [];
  expanseTypeObj = new ExpanseType();
  expenseGroup: FormGroup
  statusForModal: string;

  constructor(public utilsService: UtilsService, private fb: FormBuilder) {
    this.expanseTypeTH = EXPENSE_TYPE_MASTER
  }

  ngOnInit(): void {

    this.paginationRequest.searchSubject.pipe(debounceTime(300), distinctUntilChanged()).subscribe((res: string) => {
      this.paginationRequest.pageNo = 1;
      // this.paginationRequest.pageSize = '100';
      this.paginationRequest.searchText = null;
      this.paginationRequest.searchText = res;
      this.getAllExpenseType();
    });

    this.packingFormGroup();
    this.getAllExpenseType();

    this.deleteExpenseModal = new window.bootstrap.Modal(
      document.getElementById('deleteExpenseModal')
    );

    this.expenseTypeModal = new window.bootstrap.Modal(
      document.getElementById('expenseTypeModal')
    );

    document.getElementById('expenseTypeModal').addEventListener('shown.bs.modal', () => {
      document.getElementById('f').focus();
    });
  }

  getAllExpenseType() {
    this.paginationRequest.flagForSelectAll = false;
    this.selectedIds = []
    this.utilsService.postMethodAPI(false, this.utilsService.serverVariableService.EXP_LISTING, Serialize(this.paginationRequest), (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.expanseTypeList = Deserialize(response.content, ExpanseType);
        this.paginationRequest.totalData = response.totalElements;
        this.paginationRequest.pagination = response;
      } else {
        this.expanseTypeList = [];
      }
    })
  }

  packingFormGroup() {
    this.expenseGroup = this.fb.group({
      name: ['', Validators.compose([Validators.required, Validators.pattern(this.utilsService.validationService.PATTERN_FOR_ALPHANUMERIC_WITH_SPECIAL_CHAR)])],
      status: [true, Validators.compose([Validators.required])]
    })
  }

  openAddEditModal(obj: ExpanseType, status: string) {
    this.expanseTypeObj = new ExpanseType();
    this.expenseGroup.reset();
    this.statusForModal = status;

    if (this.statusForModal === 'Add') {
      setTimeout(() => {
        this.expanseTypeObj.isActive = true;
      }, 100);
    }

    if (obj) {
      setTimeout(() => {
        this.expanseTypeObj = Serialize(obj);
      }, 100);
    }
    this.expenseTypeModal.show();
  }

  addPageSizeData(event) {
    this.paginationRequest.pageNo = 1;
    this.paginationRequest.pageSize = event;
    this.getAllExpenseType();
  }

  pageNumber(event) {
    this.paginationRequest.pageNo = event
    this.getAllExpenseType();
  }

  trackBy(index: number, item: ExpanseType): number {
    return item.id;
  }

  // Select Deselect 
  selectAll() {
    if (this.paginationRequest.flagForSelectAll === true) {
      this.selectedIds = new Array<string>();
    }
    const obj = this.expanseTypeList.filter((val, index) => {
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
    this.expanseTypeList.filter((val, index) => {
      if (val['isSelected'] === false) {
        flag = false;
        return;
      }
    });
    return flag;
  }

  // sorting 
  onSortTH(key) {

    if (this.utilsService.isEmptyObjectOrNullUndefined(this.expanseTypeList)) {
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
    this.getAllExpenseType();
  }

  // status 
  onChangeStatus(item: ExpanseType, value, index) {

    this.utilsService.putMethodAPI(true, this.utilsService.serverVariableService.EXP_STATUS_CHANGE + `${item.id}/${value}`, {}, '', (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response.data)) {
        this.expanseTypeList[index].isActive = value
      } else {
        this.expanseTypeList[index].isActive = !value
      }
      if(!this.paginationRequest.pagination?.first && this.paginationRequest.pagination?.last && this.paginationRequest.pagination?.numberOfElements === 1 && this.paginationRequest.isActive) {
        this.paginationRequest.pageNo = this.paginationRequest.pageNo - 1
      }
      this.getAllExpenseType()
    }, true);
  }

  //Search
  onSearch(event: any) {
    this.paginationRequest.searchSubject.next(event.target.value);
  }

  // active/inactive
  onChangeActive() {
    this.paginationRequest.pageNo = 1;
    // this.paginationRequest.pageSize = '100';
    this.getAllExpenseType();
  }

  // export 
  exportReport() {

    const param = {
      ids: this.selectedIds ? this.selectedIds : [],
      searchText: this.paginationRequest.searchText,
      isActive: this.paginationRequest.isActive,
      sortOrder: this.paginationRequest.sortOrder,
      sortColumn: this.paginationRequest.sortColumn,
    }

    this.utilsService.exportReport(param, this.utilsService.serverVariableService.EXP_EXPORT).subscribe((data: any) => {
      saveAs(new Blob([data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), 'Expense Type Sheet');
    });
  }

  //delete 
  openDeleteETModal(obj: ExpanseType) {
    this.expanseTypeObj = Serialize(obj)
    this.deleteExpenseModal.show();
  }

  deleteET() {

    this.utilsService.deleteMethodAPI(true, this.utilsService.serverVariableService.EXP_SAVE_EDIT_DELETE + `?expenseTypeId=${this.expanseTypeObj.id}`, {}, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.deleteExpenseModal.hide();
        if (!this.paginationRequest.pagination?.first && this.paginationRequest.pagination?.last && this.paginationRequest.pagination?.numberOfElements === 1) {
          this.paginationRequest.pageNo = this.paginationRequest.pageNo - 1
        }
        this.getAllExpenseType();
      }
    })
  }

  onSaveET() {

    if (this.expenseGroup.invalid) {
      this.expenseGroup.markAllAsTouched();
      return;
    }

    let param = this.utilsService.trimObjectValues(Serialize(this.expanseTypeObj));
    this.utilsService.postMethodAPI(true, this.utilsService.serverVariableService.EXP_SAVE_EDIT_DELETE, param, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.expenseTypeModal.hide();
        this.getAllExpenseType();
      }
    })

  }

}
