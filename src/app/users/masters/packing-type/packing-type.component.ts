import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Deserialize, Serialize } from 'cerialize';
import { debounceTime, distinctUntilChanged, Subject } from 'rxjs';
import { PackingType } from 'src/app/models/PackingType';
import { activeInactiveStatus, PACKING_MASTER } from 'src/app/shared/constants/constant';
import { UtilsService } from 'src/app/shared/services/utils.service';
import { saveAs } from 'file-saver';
declare var window: any;

@Component({
  selector: 'app-packing-type',
  templateUrl: './packing-type.component.html',
  styleUrls: ['./packing-type.component.scss']
})
export class PackingTypeComponent implements OnInit {

  activeInactiveStatus = activeInactiveStatus
  packingMasterModal: any;
  deletePackingMasterModal: any;

  packingTH: any[] = []
  selectedIds: any[] = []
  packingList: PackingType[] = [];
  packingObj = new PackingType();
  activeFlag: boolean = true;
  packingGroup: FormGroup;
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
    this.packingTH = PACKING_MASTER
  }

  ngOnInit() {

    this.searchSubject.pipe(debounceTime(300), distinctUntilChanged()).subscribe((res: string) => {
      this.pageNo = 1;
      // this.pageSize = '100';
      this.searchText = null;
      this.searchText = res;
      this.getPackingList();
    });

    this.getPackingList();
    this.packingFormGroup();

    this.packingMasterModal = new window.bootstrap.Modal(
      document.getElementById('packingMasterModal')
    );

    this.deletePackingMasterModal = new window.bootstrap.Modal(
      document.getElementById('deletePackingMasterModal')
    );

    document.getElementById('packingMasterModal').addEventListener('shown.bs.modal', () => {
      document.getElementById('f').focus();
    });
  }

  getPackingList() {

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

    this.utilsService.postMethodAPI(false, this.utilsService.serverVariableService.PACKING_LIST, param, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.packingList = Deserialize(response.content, PackingType);
        this.totalData = response.totalElements;
        this.pagination = response;
      } else {
        this.packingList = [];
      }
    })

  }

  packingFormGroup() {
    this.packingGroup = this.fb.group({
      name: ['', Validators.compose([Validators.required, Validators.pattern(this.utilsService.validationService.PATTERN_FOR_ALPHANUMERIC_WITH_SPECIAL_CHAR)])],
      status: [true, Validators.compose([Validators.required])]
    })
  }

  openAddEditModal(obj: PackingType, status: string) {
    this.packingObj = new PackingType();
    this.packingGroup.reset();
    this.statusForModal = status;

    if (this.statusForModal === 'Add') {
      setTimeout(() => {
        this.packingObj.isActive = true;
      }, 100);
    }

    if (obj) {
      setTimeout(() => {
        this.packingObj = Serialize(obj);
      }, 100);
    }
    this.packingMasterModal.show();
  }

  addPageSizeData(event) {
    this.pageNo = 1;
    this.pageSize = event;
    this.getPackingList();
  }

  pageNumber(event) {
    this.pageNo = event
    this.getPackingList();
  }

  trackBy(index: number, item: PackingType): number {
    return item.id;
  }

  onSavePackingType() {

    if (this.packingGroup.invalid) {
      this.packingGroup.markAllAsTouched();
      return;
    }

    let param = this.utilsService.trimObjectValues(Serialize(this.packingObj));
    this.utilsService.postMethodAPI(true, this.utilsService.serverVariableService.PACKING_SAVE_EDIT_DELETE, param, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.packingMasterModal.hide();
        this.getPackingList();
      }
    })

  }

  openDeletePacketModal(obj: PackingType) {
    this.packingObj = Serialize(obj)
    this.deletePackingMasterModal.show();
  }

  deletePacketType() {

    this.utilsService.deleteMethodAPI(true, this.utilsService.serverVariableService.PACKING_SAVE_EDIT_DELETE + `?id=${this.packingObj.id}`, {}, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.deletePackingMasterModal.hide();
        if(!this.pagination?.first && this.pagination?.last && this.pagination?.numberOfElements === 1) {
          this.pageNo = this.pageNo - 1
      }
        this.getPackingList();
      }
    })
  }

  // Select Deselect 

  selectAll() {
    if (this.flagForSelectAll === true) {
      this.selectedIds = new Array<string>();
    }
    const obj = this.packingList.filter((val, index) => {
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
    this.packingList.filter((val, index) => {
      if (val['isSelected'] === false) {
        flag = false;
        return;
      }
    });
    return flag;
  }

  // sorting 

  onSortTH(key) {

    if (this.utilsService.isEmptyObjectOrNullUndefined(this.packingList)) {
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
    this.getPackingList();
  }

  // status 

  onChangeStatus(item: PackingType, value, index) {

    this.utilsService.putMethodAPI(true, this.utilsService.serverVariableService.PACKING_STATUS_CHANGE + `${item.id}/${value}`, {}, '', (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response.data)) {
        this.packingList[index].isActive = value
      } else {
        this.packingList[index].isActive = !value
      }
      if(!this.pagination?.first && this.pagination?.last && this.pagination?.numberOfElements === 1 && this.activeFlag) {
        this.pageNo = this.pageNo - 1
      }
      this.getPackingList()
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
    this.getPackingList();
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

    this.utilsService.exportReport(param, this.utilsService.serverVariableService.PACKING_EXPORT).subscribe((data: any) => {
      saveAs(new Blob([data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), 'Packing Type Sheet');
    });
  }


}
