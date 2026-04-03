import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Deserialize, Serialize } from 'cerialize';
import { debounceTime, distinctUntilChanged, Subject } from 'rxjs';
import { MarketType } from 'src/app/models/MarketType';
import { activeInactiveStatus, MARKET_TYPE_MASTER } from 'src/app/shared/constants/constant';
import { UtilsService } from 'src/app/shared/services/utils.service';
import { saveAs } from 'file-saver';
declare var window: any;

@Component({
  selector: 'app-market-types',
  templateUrl: './market-types.component.html',
  styleUrls: ['./market-types.component.scss']
})
export class MarketTypesComponent implements OnInit {

  activeInactiveStatus = activeInactiveStatus
  marketMasterModal: any;
  deleteMarketMasterModal: any;

  marketTH: any[] = []
  selectedIds: any[] = []
  marketList: MarketType[] = [];
  marketObj = new MarketType();
  activeFlag: boolean = true;
  marketGroup: FormGroup;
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
    this.marketTH = MARKET_TYPE_MASTER
  }

  ngOnInit() {

      this.searchSubject.pipe(debounceTime(300), distinctUntilChanged()).subscribe((res: string) => {
        this.pageNo = 1;
        // this.pageSize = '100';
        this.searchText = null;
        this.searchText = res;
        this.getMarketList();
      }); 
  
      this.getMarketList();
      this.marketTypeFormGroup();
  
      this.marketMasterModal = new window.bootstrap.Modal(
        document.getElementById('marketMasterModal')
      );
  
      this.deleteMarketMasterModal = new window.bootstrap.Modal(
        document.getElementById('deleteMarketMasterModal')
      );

      document.getElementById('marketMasterModal').addEventListener('shown.bs.modal', () => {
        document.getElementById('f').focus();
      });

  }

  getMarketList() {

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

    this.utilsService.postMethodAPI(false, this.utilsService.serverVariableService.MARKET_LISTING, param, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.marketList = Deserialize(response.content, MarketType);
        this.totalData = response.totalElements;
        this.pagination = response;
      } else {
        this.marketList = [];
      }
    })

  }

  marketTypeFormGroup() {
    this.marketGroup = this.fb.group({
      name: [null, Validators.compose([Validators.required, Validators.pattern(this.utilsService.validationService.PATTERN_FOR_ALPHANUMERIC_WITH_SPECIAL_CHAR)])],
      status: [true, Validators.compose([Validators.required])]
    })
  }

  openAddEditModal(obj: MarketType, status: string) {
    this.marketObj = new MarketType();
    this.marketGroup.reset();
    this.statusForModal = status;

    if (this.statusForModal === 'Add') {
      setTimeout(() => {
        this.marketObj.isActive = true;
      }, 100);
    }

    if (obj) {
      setTimeout(() => {
        this.marketObj = Serialize(obj);
      }, 100);
    }
    this.marketMasterModal.show();
  }

  addPageSizeData(event) {
    this.pageNo = 1;
    this.pageSize = event;
    this.getMarketList();
  }

  pageNumber(event) {
    this.pageNo = event
    this.getMarketList();
  }

  trackBy(index: number, item: MarketType): number {
    return item.id;
  }

  onSaveMarketType() {

    if (this.marketGroup.invalid) {
      this.marketGroup.markAllAsTouched();
      return;
    }

    let param = this.utilsService.trimObjectValues(Serialize(this.marketObj));
    this.utilsService.postMethodAPI(true, this.utilsService.serverVariableService.MARKET_SAVE_EDIT_DELETE, param, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.marketMasterModal.hide();
        this.getMarketList();
      }
    })

  }

  openDeleteMarketTypeModal(obj: MarketType) {
    this.marketObj = Serialize(obj)
    this.deleteMarketMasterModal.show();
  }

  deleteMarketType() {

    this.utilsService.deleteMethodAPI(true, this.utilsService.serverVariableService.MARKET_SAVE_EDIT_DELETE + `?id=${this.marketObj.id}`, {}, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.deleteMarketMasterModal.hide();
        if(!this.pagination?.first && this.pagination?.last && this.pagination?.numberOfElements === 1) {
          this.pageNo = this.pageNo - 1
        }
        this.getMarketList();
      }
    })
  }

  // Select Deselect 

  selectAll() {
    if (this.flagForSelectAll === true) {
      this.selectedIds = new Array<string>();
    }
    const obj = this.marketList.filter((val, index) => {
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
    this.marketList.filter((val, index) => {
      if (val['isSelected'] === false) {
        flag = false;
        return;
      }
    });
    return flag;
  }

  // sorting 

  onSortTH(key) {

    if (this.utilsService.isEmptyObjectOrNullUndefined(this.marketList)) {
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
    this.getMarketList();
  }

  // status 

  onChangeStatus(item: MarketType, value, index) {

    this.utilsService.putMethodAPI(true, this.utilsService.serverVariableService.MARKET_STATUS_CHANGE + `${item.id}/${value}`, {}, '', (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response.data)) {
        this.marketList[index].isActive = value
      } else {
        this.marketList[index].isActive = !value
      }
      if(!this.pagination?.first && this.pagination?.last && this.pagination?.numberOfElements === 1 && this.activeFlag) {
        this.pageNo = this.pageNo - 1
      }
      this.getMarketList()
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
    this.getMarketList();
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

    this.utilsService.exportReport(param, this.utilsService.serverVariableService.MARKET_EXPORT).subscribe((data: any) => {
      saveAs(new Blob([data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), 'Market Type Sheet');
    });
  }
}
