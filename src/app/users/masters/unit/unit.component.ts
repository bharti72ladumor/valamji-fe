import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Deserialize, Serialize } from 'cerialize';
import { debounceTime, distinctUntilChanged, Subject } from 'rxjs';
import { Unit } from 'src/app/models/Unit';
import { activeInactiveStatus, UNIT_MASTER } from 'src/app/shared/constants/constant';
import { UtilsService } from 'src/app/shared/services/utils.service';
import { saveAs } from 'file-saver';
declare var window: any;

@Component({
  selector: 'app-unit',
  templateUrl: './unit.component.html',
  styleUrls: ['./unit.component.scss']
})
export class UnitComponent implements OnInit {

  activeInactiveStatus = activeInactiveStatus
  unitMasterModal: any;
  deleteUnitMasterModal: any;

  unitTH: any[] = []
  selectedIds: any[] = []
  unitList: Unit[] = [];
  unitObj = new Unit();
  activeFlag: boolean = true;
  unitGroup: FormGroup;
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
  allCategories : any[] = [];


  constructor(public utilsService: UtilsService, private fb: FormBuilder) { 
    this.unitTH = UNIT_MASTER
  }

  ngOnInit() {

    this.searchSubject.pipe(debounceTime(300), distinctUntilChanged()).subscribe((res: string) => {
      this.pageNo = 1;
      // this.pageSize = '100';
      this.searchText = null;
      this.searchText = res;
      this.getUnitList();
    }); 

    this.getUnitList();
    this.unitFormGroup();
    this.getAllUnitCategory();

    this.unitMasterModal = new window.bootstrap.Modal(
      document.getElementById('unitMasterModal')
    );

    this.deleteUnitMasterModal = new window.bootstrap.Modal(
      document.getElementById('deleteUnitMasterModal')
    );

    document.getElementById('unitMasterModal').addEventListener('shown.bs.modal', () => {
      document.getElementById('f').focus();
    });
  }
  
  getAllUnitCategory() {
    this.utilsService.getMethodAPI(false, this.utilsService.serverVariableService.UNIT_ALL_CATEGORY, null, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.allCategories = response;
      }
    });
  }

  getUnitList() {

    this.selectedIds = []
    this.flagForSelectAll = false;
    this.totalData = 0;

    const param = {
      pageNo: this.pageNo,
      pageSize: this.pageSize,
      sortOrder: this.sortOrder,
      sortColumn: this.sortColumn,
      searchText: this.searchText,
      isActive: this.activeFlag
    }

    this.utilsService.postMethodAPI(false, this.utilsService.serverVariableService.UNIT_LISTING, param, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.unitList = Deserialize(response.content, Unit);
        this.totalData = response.totalElements;
        this.pagination = response;
      } else {
        this.unitList = [];
      }
    })

  }

  unitFormGroup() {
    this.unitGroup = this.fb.group({
      name: ['', Validators.compose([Validators.required, Validators.pattern(this.utilsService.validationService.PATTERN_FOR_ALPHANUMERIC_WITH_SPECIAL_CHAR)])],
      short_code: ['', Validators.compose([Validators.required])],
      status: [true, Validators.compose([Validators.required])],
      category : [true, Validators.compose([Validators.required])],
      conversionToMeter : [true, Validators.compose([Validators.required])]
    })
  }

  openAddEditModal(obj: Unit, status: string) {
    this.unitObj = new Unit();
    this.unitGroup.reset();
    this.statusForModal = status;

    this.unitGroup.controls['category'].enable();
    this.unitGroup.controls['conversionToMeter'].enable();
    this.unitGroup.controls['short_code'].enable();
    this.unitGroup.controls['status'].enable();

    if (this.statusForModal === 'Add') {
      setTimeout(() => {
        this.unitObj.isActive = true;
      }, 100);
    }

    if (obj) {
      setTimeout(() => {
        this.unitObj = Serialize(obj);
        if (this.unitObj.unitMasterCategory) {
          this.unitObj.baseUnit = this.unitObj.unitMasterCategory.baseUnit;
          this.unitObj.unitMasterCategory = this.unitObj.unitMasterCategory.value;
        } else {
          this.unitObj.baseUnit = "";
        }

        if(this.unitObj.isDefault) {
          this.unitGroup.controls['category'].disable();
          this.unitGroup.controls['conversionToMeter'].disable();
          this.unitGroup.controls['short_code'].disable();
          this.unitGroup.controls['status'].disable();
        }

      }, 100);
    }

    setTimeout(() => {
      this.unitGroup.updateValueAndValidity();
    }, 150);

    this.unitMasterModal.show();
  }

  addPageSizeData(event) {
    this.pageNo = 1;
    this.pageSize = event;
    this.getUnitList();
  }

  pageNumber(event) {
    this.pageNo = event
    this.getUnitList();
  }

  trackBy(index: number, item: Unit): number {
    return item.id;
  }

  onSaveUnit() {

    if (this.unitGroup.invalid) {
      this.unitGroup.markAllAsTouched();
      return;
    }

    let param = this.utilsService.trimObjectValues(Serialize(this.unitObj));
    this.utilsService.postMethodAPI(true, this.utilsService.serverVariableService.UNIT_SAVE_EDIT_DELETE, param, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.unitMasterModal.hide();
        this.getUnitList();
      }
    })

  }

  openDeleteUnitModal(obj: Unit) {
    this.unitObj = Serialize(obj)
    this.deleteUnitMasterModal.show();
  }

  deleteUnit() {

    this.utilsService.deleteMethodAPI(true, this.utilsService.serverVariableService.UNIT_SAVE_EDIT_DELETE + `?unitId=${this.unitObj.id}`, {}, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.deleteUnitMasterModal.hide();
        if(!this.pagination?.first && this.pagination?.last && this.pagination?.numberOfElements === 1) {
          this.pageNo = this.pageNo - 1
        }
        this.getUnitList();
      }
    })
  }

  // Select Deselect 

  selectAll() {
    if (this.flagForSelectAll === true) {
      this.selectedIds = new Array<string>();
    }
    const obj = this.unitList.filter((val, index) => {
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
    this.unitList.filter((val, index) => {
      if (val['isSelected'] === false) {
        flag = false;
        return;
      }
    });
    return flag;
  }

  // sorting 

  onSortTH(key) {

    if (this.utilsService.isEmptyObjectOrNullUndefined(this.unitList)) {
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
    this.getUnitList();
  }

  // status 

  onChangeStatus(item: Unit, value, index) {

    this.utilsService.putMethodAPI(true, this.utilsService.serverVariableService.UNIT_STATUS_CHANGE + `${item.id}/${value}`, {}, '', (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response.data)) {
        this.unitList[index].isActive = value
      } else {
        this.unitList[index].isActive = !value
      }
      if(!this.pagination?.first && this.pagination?.last && this.pagination?.numberOfElements === 1 && this.activeFlag) {
        this.pageNo = this.pageNo - 1
      }
      this.getUnitList()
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
    this.getUnitList();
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

    this.utilsService.exportReport(param, this.utilsService.serverVariableService.UNIT_EXPORT).subscribe((data: any) => {
      saveAs(new Blob([data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), 'Unit Sheet');
    });
  }


  onChangeCategory() {
    this.unitObj.baseUnit = "";
    if (this.unitObj.unitMasterCategory) {
      this.unitObj.baseUnit = this.allCategories.find(a => a.value == this.unitObj.unitMasterCategory)?.baseUnit;
    }
  }
}
