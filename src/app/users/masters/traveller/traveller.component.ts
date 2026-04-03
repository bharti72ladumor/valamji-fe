import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Deserialize, Serialize } from 'cerialize';
import { debounceTime, distinctUntilChanged, Subject } from 'rxjs';
import { Traveller } from 'src/app/models/Traveller';
import { activeInactiveStatus, TRAVELLER_MASTER } from 'src/app/shared/constants/constant';
import { UtilsService } from 'src/app/shared/services/utils.service';
import { saveAs } from 'file-saver';
declare var window: any;

@Component({
  selector: 'app-traveller',
  templateUrl: './traveller.component.html',
  styleUrls: ['./traveller.component.scss']
})
export class TravellerComponent implements OnInit {

  activeInactiveStatus = activeInactiveStatus;
  travellerMasterModal: any;
  deleteTravellerrMasterModal: any;

  dropdown: any;

  travellerTH: any[] = []
  selectedIds: any[] = []
  travellerList: Traveller[] = [];
  travellerObj = new Traveller();
  activeFlag: boolean = true;
  travellerGroup: FormGroup;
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
    this.travellerTH = TRAVELLER_MASTER
  }

  ngOnInit() {

    this.searchSubject.pipe(debounceTime(300), distinctUntilChanged()).subscribe((res: string) => {
      this.pageNo = 1;
      // this.pageSize = '100';
      this.searchText = null;
      this.searchText = res;
      this.getTravellerList();
    });

    this.getTravellerList();
    this.travellerFormGroup();

    this.travellerMasterModal = new window.bootstrap.Modal(
      document.getElementById('travellerMasterModal')
    );

    this.deleteTravellerrMasterModal = new window.bootstrap.Modal(
      document.getElementById('deleteTravellerrMasterModal')
    );

    document.getElementById('travellerMasterModal').addEventListener('shown.bs.modal', () => {
      document.getElementById('f').focus();
    });

  }

  getTravellerList() {

    this.flagForSelectAll = false;
    this.selectedIds = []
    this.totalData = 0;

    const param = {
      pageNo: this.pageNo,
      pageSize: this.pageSize,
      sortOrder: this.sortOrder,
      sortColumn: this.sortColumn,
      searchText: this.searchText,
      isActive: this.activeFlag
    }

    this.utilsService.postMethodAPI(false, this.utilsService.serverVariableService.TRAVELLER_LISTING, param, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.travellerList = Deserialize(response.content, Traveller);
        this.totalData = response.totalElements;
        this.pagination = response;
      } else {
        this.travellerList = [];
      }
    })

  }

  travellerFormGroup() {
    this.travellerGroup = this.fb.group({
      name: ['', Validators.compose([Validators.required, Validators.pattern(this.utilsService.validationService.PATTERN_FOR_ALPHANUMERIC_WITH_SPECIAL_CHAR)])],
      c_name: ['', Validators.compose([Validators.required, Validators.pattern(this.utilsService.validationService.PATTERN_FOR_ALPHANUMERIC_WITH_SPECIAL_CHAR)])],
      mobile: ['', Validators.compose([Validators.required, Validators.pattern(this.utilsService.validationService.PATTERN_FOR_PHONE_NO)])],
      short_code: ['', Validators.compose([Validators.required])],
      country: ['', Validators.compose([Validators.required])],
      state: ['', Validators.compose([Validators.required])],
      city: ['', Validators.compose([Validators.required])],
      status: [true, Validators.compose([Validators.required])],
      isEwayBill: [false],
      isStamp: [false],
      countryExtension: [null, Validators.compose([Validators.required])]
    })
  }

  addPageSizeData(event) {
    this.pageNo = 1;
    this.pageSize = event;
    this.getTravellerList();
  }

  pageNumber(event) {
    this.pageNo = event
    this.getTravellerList();
  }

  trackBy(index: number, item: Traveller): number {
    return item.id;
  }

  openAddEditModal(obj: Traveller, status: string) {
    this.travellerObj = new Traveller();
    this.travellerGroup.reset();
    this.statusForModal = status;

    if (this.statusForModal === 'Add') {
      setTimeout(() => {
        this.travellerObj.isActive = true;
        this.getRequiredData(true);
      }, 100);
    }

    if (obj) {
      setTimeout(() => {
        this.travellerObj = Serialize(obj);
        this.getTravellerByID(obj);
      }, 100);
    }
    this.travellerMasterModal.show();
  }

  getTravellerByID(obj: Traveller) {
    this.utilsService.getMethodAPI(false, this.utilsService.serverVariableService.TRAVELLER_DATA_BY_ID + `?travellerId=${obj.id}`, null, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.travellerObj = Deserialize(response, Traveller);
        if (obj.contactExtension) {
          this.travellerObj.contactCountryExtensionId = Serialize(obj.contactExtension.id)
        }
        this.getRequiredData();
      }
    })
  }

  onSaveTraveller() {

    if (this.travellerGroup.invalid) {
      this.travellerGroup.markAllAsTouched();
      return;
    }

    let param = this.utilsService.trimObjectValues(Serialize(this.travellerObj));
    this.utilsService.postMethodAPI(true, this.utilsService.serverVariableService.TRAVELLER_SAVE_EDIT_DELETE, param, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.travellerMasterModal.hide();
        this.getTravellerList();
      }
    })

  }

  openDeleteTravellerModal(obj: Traveller) {
    this.travellerObj = Serialize(obj)
    this.deleteTravellerrMasterModal.show();
  }

  deleteTraveller() {

    this.utilsService.deleteMethodAPI(true, this.utilsService.serverVariableService.TRAVELLER_SAVE_EDIT_DELETE + `?id=${this.travellerObj.id}`, {}, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.deleteTravellerrMasterModal.hide();
        if(!this.pagination?.first && this.pagination?.last && this.pagination?.numberOfElements === 1) {
          this.pageNo = this.pageNo - 1
        }
        this.getTravellerList();
      }
    })
  }

  // Select Deselect 

  selectAll() {
    if (this.flagForSelectAll === true) {
      this.selectedIds = new Array<string>();
    }
    const obj = this.travellerList.filter((val, index) => {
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
    this.travellerList.filter((val, index) => {
      if (val['isSelected'] === false) {
        flag = false;
        return;
      }
    });
    return flag;
  }

  // sorting 

  onSortTH(key) {

    if (this.utilsService.isEmptyObjectOrNullUndefined(this.travellerList)) {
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
    this.getTravellerList();
  }

  // status 

  onChangeStatus(item: Traveller, value, index) {

    this.utilsService.putMethodAPI(true, this.utilsService.serverVariableService.TRAVELLER_STATUS_CHANGE + `${item.id}/${value}`, {}, '', (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response.data)) {
        this.travellerList[index].isActive = value
      } else {
        this.travellerList[index].isActive = !value
      }
      if(!this.pagination?.first && this.pagination?.last && this.pagination?.numberOfElements === 1 && this.activeFlag) {
        this.pageNo = this.pageNo - 1
      }
      this.getTravellerList()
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
    this.getTravellerList();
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

    this.utilsService.exportReport(param, this.utilsService.serverVariableService.TRAVELLER_EXPORT).subscribe((data: any) => {
      saveAs(new Blob([data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), 'Traveller Sheet');
    });
  }

  // dropdown

  // onChangeCountryState(flag: boolean) {
  //   if (flag) {
  //     this.travellerObj.stateIds = null;
  //     this.travellerObj.cityIds = null;
  //     this.getRequiredData()
  //   }
  //   if(!flag) {
  //     this.travellerObj.cityIds = null;
  //     this.getRequiredData()
  //   }
  // }

  onChangeCountryState(flag: boolean) {
    if (flag) {
      if (this.travellerObj.stateIds) {
        this.travellerObj.stateIds = this.travellerObj.stateIds.filter(stateId => {
          const countryId = this.dropdown.state.find(s => s.value === stateId)?.other;
          return this.travellerObj.countryIds.includes(countryId);
        });
      }
      if (this.travellerObj.cityIds) {
        this.travellerObj.cityIds = this.travellerObj.cityIds.filter(cityId => {
          const stateId = this.dropdown.city.find(c => c.value === cityId)?.other;
          return this.travellerObj.stateIds.includes(stateId);
        });
      }
      this.getRequiredData();
    } else {
      if (this.travellerObj.cityIds) {
        this.travellerObj.cityIds = this.travellerObj.cityIds.filter(cityId => {
          const stateId = this.dropdown.city.find(c => c.value === cityId)?.other;
          return this.travellerObj.stateIds.includes(stateId);
        });
      }
      this.getRequiredData();
    }
  }

  getRequiredData(initLoad: boolean = false) {

    this.dropdown = null;
    const param = {
      countryIds: this.travellerObj.countryIds ? this.travellerObj.countryIds : [],
      stateIds: this.travellerObj.stateIds ? this.travellerObj.stateIds : [],
    }

    this.utilsService.postMethodAPI(false, this.utilsService.serverVariableService.COUNTRY_STATE_CITY_DROPDOWN, param, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.dropdown = response;
        this.dropdown.countryPh = Serialize(this.dropdown.country)
        this.dropdown.country = this.dropdown?.country ? this.utilsService.transformDropdownItems(this.dropdown?.country) : [];
        this.dropdown.countryPh = this.dropdown?.countryPh ? this.utilsService.transformDropdownItems(this.dropdown?.countryPh) : [];
        this.dropdown.state = this.dropdown?.state ? this.utilsService.transformDropdownItems(this.dropdown?.state) : [];
        this.dropdown.city = this.dropdown?.city ? this.utilsService.transformDropdownItems(this.dropdown?.city) : [];
        
        //
        this.dropdown.country = this.utilsService.filterIsActiveMultiple(this.dropdown?.country, this.travellerObj.countryIds ? this.travellerObj.countryIds : null);
        this.dropdown.state = this.utilsService.filterIsActiveMultipleLV((this.dropdown?.state || []), this.travellerObj.stateIds ? this.travellerObj.stateIds : null);
        this.dropdown.city = this.utilsService.filterIsActiveMultipleLV((this.dropdown?.city || []), this.travellerObj.cityIds ? this.travellerObj.cityIds : null);
        this.dropdown.countryPh = this.utilsService.filterIsActive((this.dropdown?.countryPh || []), this.travellerObj.contactCountryExtensionId ? this.travellerObj.contactCountryExtensionId : null);
        // 

        if(this.statusForModal === 'Add' && initLoad) {
          const objIndia = this.dropdown.country?.find((v) => v.name.toLowerCase() === 'india') || null;
          const indiaCode = (this.dropdown?.countryPh || []).find((item) => item.countryExtension === '+91')?.id || null
          this.travellerObj.contactCountryExtensionId = indiaCode
          if (objIndia) {
            this.travellerObj.countryIds = [objIndia.id];
            this.onChangeCountryState(true);
          }
        }
      }
    })
  }

  onClear(item: string) {
    if (item === 'country') {
      this.travellerObj.countryIds = []
    }
    if (item === 'state') {
      this.travellerObj.stateIds = []
    }
    if (item === 'city') {
      this.travellerObj.cityIds = []
    }
  }

  onSearchCountryCode(event: any) {
    const searchTerm = event.term;
    let exactMatch = null;
    exactMatch = this.dropdown?.countryPh.find( item => item.countryExtension === searchTerm);
    if (exactMatch) {
      this.travellerObj.contactCountryExtensionId = exactMatch.id;
    }
  }
}
