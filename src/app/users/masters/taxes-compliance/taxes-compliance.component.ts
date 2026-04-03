import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Deserialize, Serialize } from 'cerialize';
import { debounceTime, distinctUntilChanged, Subject } from 'rxjs';
import { TaxCompliance } from 'src/app/models/TaxCompliance';
import { activeInactiveStatus, GST_SLAB_MASTER, OTHER_TAX_MASTER, PaginationData } from 'src/app/shared/constants/constant';
import { EnumForTaxCompliance } from 'src/app/shared/enums/EnumForTaxCompliance';
import { UtilsService } from 'src/app/shared/services/utils.service';
import { saveAs } from 'file-saver';
declare var window: any;

@Component({
  selector: 'app-taxes-compliance',
  templateUrl: './taxes-compliance.component.html',
  styleUrls: ['./taxes-compliance.component.scss']
})
export class TaxesComplianceComponent implements OnInit {

  otherTaxModal: any;
  deleteOtherTaxModal: any;

  slabTaxModal: any;
  deleteSlabTaxModal: any;

  enumForTab = EnumForTaxCompliance
  selectedTab: string;
  taxTH: any[] = []
  selectedIds: any[] = []
  taxList: TaxCompliance[] = [];
  taxObj = new TaxCompliance();
  taxGroup: FormGroup;

  pagination: PaginationData = {
    pageNo: 1,
    pageSize: '100',
    sortOrder: null,
    sortColumn: null,
    totalData: 0,
    statusForModal: '',
    searchText: '',
    activeFlag: true,
    activeInactiveStatus: activeInactiveStatus,
    flagForSelectAll: false,
  };

  enumForSortOrder = this.utilsService.enumForSortOrder;
  searchSubject: Subject<string> = new Subject<string>();
  paginationTax: any;


  constructor(public utilsService: UtilsService, private fb: FormBuilder) {
    this.selectedTab = this.enumForTab.OTHER_TAX
    this.taxTH = OTHER_TAX_MASTER
  }

  ngOnInit() {

    this.searchSubject.pipe(debounceTime(300), distinctUntilChanged()).subscribe((res: string) => {
      this.pagination.pageNo = 1;
      // this.pagination.pageSize = '100';
      this.pagination.searchText = null;
      this.pagination.searchText = res;
      this.getTaxList();
    }); 

    this.taxFormGroup();
    this.getTaxList();

    this.otherTaxModal = new window.bootstrap.Modal(
      document.getElementById('otherTaxModal')
    );

    this.deleteOtherTaxModal = new window.bootstrap.Modal(
      document.getElementById('deleteOtherTaxModal')
    );

    this.slabTaxModal = new window.bootstrap.Modal(
      document.getElementById('slabTaxModal')
    );

    this.deleteSlabTaxModal = new window.bootstrap.Modal(
      document.getElementById('deleteSlabTaxModal')
    );

    document.getElementById('otherTaxModal').addEventListener('shown.bs.modal', () => {
      document.getElementById('f').focus();
    });

    document.getElementById('slabTaxModal').addEventListener('shown.bs.modal', () => {
      document.getElementById('f1').focus();
    });
  }

  taxFormGroup() {
    this.taxGroup = this.fb.group({
      name: ['', Validators.compose([Validators.required])],
      rate: ['', Validators.compose([Validators.required, Validators.pattern(this.utilsService.validationService.PATTERN_FOR_DECIMAL_NUMBER)])],
      status: [true, Validators.compose([Validators.required])]
    })
  }

  getTaxList() {

    this.pagination.flagForSelectAll = false;
    this.selectedIds = []

    const param = {
      pageNo: this.pagination.pageNo,
      pageSize: this.pagination.pageSize,
      sortOrder: this.pagination.sortOrder,
      sortColumn: this.pagination.sortColumn,
      searchText: this.pagination.searchText,
      isActive: this.pagination.activeFlag,
      isFlag: this.selectedTab === this.enumForTab.GST_SLAB_MASTER ? true : false 
    }

    if (this.utilsService.isEmptyObjectOrNullUndefined(param.sortColumn)) {
      delete param.sortColumn
    }

    if (this.utilsService.isEmptyObjectOrNullUndefined(param.sortOrder)) {
      delete param.sortOrder
    }

    this.utilsService.postMethodAPI(false, this.utilsService.serverVariableService.TAXES_COMP_LISTING, param, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.taxList = Deserialize(response.content, TaxCompliance);
        this.pagination.totalData = response.totalElements;
        this.paginationTax = response;
      } else {
        this.taxList = [];
        this.pagination.totalData = 0;
      }
    })

  }

  openAddEditModal(obj: TaxCompliance, status: string) {
    this.taxObj = new TaxCompliance();
    this.taxGroup.reset();
    this.pagination.statusForModal = status;

    if (this.pagination.statusForModal === 'Add') {
      setTimeout(() => {
        this.taxObj.isActive = true;
      }, 100);
    }

    if (obj) {
      setTimeout(() => {
        this.taxObj = Serialize(obj);
      }, 100);
    }
    this.selectedTab === this.enumForTab.GST_SLAB_MASTER ? this.slabTaxModal.show() : this.otherTaxModal.show();
  }

  onSaveTax() {

    if (this.taxGroup.invalid) {
      this.taxGroup.markAllAsTouched();
      return;
    }

    this.selectedTab === this.enumForTab.GST_SLAB_MASTER ? this.taxObj.isFlag = true : this.taxObj.isFlag = false;

    let param = this.utilsService.trimObjectValues(Serialize(this.taxObj));
    this.utilsService.postMethodAPI(true, this.utilsService.serverVariableService.TAXES_COMP_SAVE_EDIT_DELETE, param, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.selectedTab === this.enumForTab.GST_SLAB_MASTER ? this.slabTaxModal.hide() : this.otherTaxModal.hide();
        this.getTaxList();
      }
    })

  }

  openDeleteTaxModal(obj: TaxCompliance) {
    this.taxObj = Serialize(obj)
    this.selectedTab === this.enumForTab.GST_SLAB_MASTER ? this.deleteSlabTaxModal.show() : this.deleteOtherTaxModal.show();
  }

  deleteTax() {

    this.utilsService.deleteMethodAPI(true, this.utilsService.serverVariableService.TAXES_COMP_SAVE_EDIT_DELETE + `?taxesComplianceId=${this.taxObj.id}`, {}, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.selectedTab === this.enumForTab.GST_SLAB_MASTER ? this.deleteSlabTaxModal.hide() : this.deleteOtherTaxModal.hide();
        if(!this.paginationTax?.first && this.paginationTax?.last && this.paginationTax?.numberOfElements === 1) {
          this.pagination.pageNo = this.pagination.pageNo - 1
        }
        this.getTaxList();
      }
    })
  }

  // sorting 

  onSortTH(key) {

    if (this.utilsService.isEmptyObjectOrNullUndefined(this.taxList)) {
      return;
    }

    if (key === this.pagination.sortColumn) {
      if (this.pagination.sortOrder === this.enumForSortOrder.A) {
        this.pagination.sortOrder = this.enumForSortOrder.D;
      } else if (this.pagination.sortOrder === this.enumForSortOrder.D) {
        this.pagination.sortOrder = this.enumForSortOrder.A;
      }
    } else {
      this.pagination.sortOrder = this.enumForSortOrder.D;
    }

    this.pagination.sortColumn = key;
    this.getTaxList();
  }

  // status 
  onChangeStatus(item: TaxCompliance, value, index) {

    this.utilsService.putMethodAPI(true, this.utilsService.serverVariableService.TAXES_COMP_STATUS_CHANGE + `${item.id}/${value}`, {}, '', (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response.data)) {
        this.taxList[index].isActive = value
      } else {
        this.taxList[index].isActive = !value
      }
      if(!this.paginationTax?.first && this.paginationTax?.last && this.paginationTax?.numberOfElements === 1 && this.pagination.activeFlag) {
        this.pagination.pageNo = this.pagination.pageNo - 1
      }
      this.getTaxList()
    }, true);
  }

  //Search
  onSearch(event: any) {
    this.searchSubject.next(event.target.value);
  }

  // change Tab

  onChangeTab(value: string) {
    this.selectedIds = [];
    this.pagination.pageNo = 1;
    // this.pagination.pageSize ='100';
    this.pagination.sortColumn = '';
    this.pagination.sortOrder = '';
    this.pagination.searchText = null;
    this.pagination.activeFlag = true;
    this.pagination.flagForSelectAll = false;
    this.taxGroup.reset();
    this.selectedTab = value;
    this.getTaxList();

    if (value === this.enumForTab.GST_SLAB_MASTER) {
      this.taxTH = GST_SLAB_MASTER
    }
    if (value === this.enumForTab.OTHER_TAX) {
      this.taxTH = OTHER_TAX_MASTER
    }
  }

  onRefresh() {
    this.getTaxList();
  }

  exportReport() {

    const param = {
      isFlag: this.selectedTab === this.enumForTab.GST_SLAB_MASTER ? true : false,
      ids: this.selectedIds ? this.selectedIds : [],
      searchText: this.pagination.searchText,
      isActive: this.pagination.activeFlag,
      sortOrder: this.pagination.sortOrder,
      sortColumn: this.pagination.sortColumn,
    }

    this.utilsService.exportReport(param, this.utilsService.serverVariableService.TAX_REPORT).subscribe((data: any) => {
      saveAs(new Blob([data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), 'Tax Sheet');
    });
  }

  
  // Select Deselect 

  selectAll() {
    if (this.pagination.flagForSelectAll === true) {
      this.selectedIds = new Array<string>();
    }
    const obj = this.taxList.filter((val, index) => {
      if (this.pagination.flagForSelectAll === true) {
        val['isSelected'] = true;
        this.selectedIds.push(val.id);
      } else {
        val['isSelected'] = false;
        this.selectedIds.splice(index, 1);
      }
    });
    if (this.pagination.flagForSelectAll === false) {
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
    this.pagination.flagForSelectAll = this.checkIfAllSelected();
  }

  checkIfAllSelected() {
    let flag = true;
    this.taxList.filter((val, index) => {
      if (val['isSelected'] === false) {
        flag = false;
        return;
      }
    });
    return flag;
  }
}
