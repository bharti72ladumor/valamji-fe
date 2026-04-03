import { Component, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Deserialize, Serialize } from 'cerialize';
import { debounceTime, distinctUntilChanged, Subject } from 'rxjs';
import { Level, LocationData } from 'src/app/models/Level';
import { activeInactiveStatus, LEVEL_MASTER } from 'src/app/shared/constants/constant';
import { UtilsService } from 'src/app/shared/services/utils.service';
import { saveAs } from 'file-saver';
import { CdkDragDrop, moveItemInArray } from '@angular/cdk/drag-drop';
declare var window: any;

@Component({
  selector: 'app-level',
  templateUrl: './level.component.html',
  styleUrls: ['./level.component.scss']
})
export class LevelComponent implements OnInit {

  activeInactiveStatus = activeInactiveStatus
  levelMasterModal: any;
  deleteLevelMasterModal: any;

  levelTH: any[] = []
  selectedIds: any[] = []
  levelList: Level[] = [];
  levelObj = new Level();
  activeFlag: boolean = true;
  levelGroup: FormGroup;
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

  dropdown: any;
  pagination: any;
  deletedObjects: number[] = [];
  assignIds: any[] = []
  dropdownAssign: any[] = []

  isExpandedIDs: any[] = []
  flagForAllExpand: boolean = false;

  constructor(public utilsService: UtilsService, private fb: FormBuilder) {
    this.levelTH = LEVEL_MASTER;
  }

  ngOnInit() {

    this.searchSubject.pipe(debounceTime(300), distinctUntilChanged()).subscribe((res: string) => {
      this.pageNo = 1;
      // this.pageSize = '100';
      this.searchText = null;
      this.searchText = res;
      this.getLevelList();
    });

    this.getLevelList();
    this.levelFormGroup();
    this.getAssignList();

    this.levelMasterModal = new window.bootstrap.Modal(
      document.getElementById('levelMasterModal')
    );

    this.deleteLevelMasterModal = new window.bootstrap.Modal(
      document.getElementById('deleteLevelMasterModal')
    );

    document.getElementById('levelMasterModal').addEventListener('shown.bs.modal', () => {
      document.getElementById('f').focus();
    });
  }

  getLevelList() {

    this.flagForAllExpand = false;
    this.flagForSelectAll = false;
    this.totalData = 0;
    this.selectedIds = []

    const param = {
      // pageNo: this.pageNo,
      // pageSize: this.pageSize,
      sortOrder: this.sortOrder,
      sortColumn: this.sortColumn,
      name: this.searchText,
      isActive: this.activeFlag,
      ids: this.assignIds
    }

    this.utilsService.postMethodAPI(false, this.utilsService.serverVariableService.LEVEL_LISTING, param, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.levelList = Deserialize(response.content, Level);
        if (!this.utilsService.isNullUndefinedOrBlank(this.isExpandedIDs)) {
          this.levelList?.forEach(obj => {
            obj.isExpand = this.isExpandedIDs.includes(obj.id);
          });
          this.flagForAllExpand = this.levelList.length !== 0 ? this.levelList?.every(v => v.isExpand) : false
        }
        this.totalData = response.totalElements;
        this.pagination = response;
      } else {
        this.levelList = [];
      }
    })

  }

  levelFormGroup() {
    this.levelGroup = this.fb.group({
      name: ['', Validators.compose([Validators.required, Validators.pattern(this.utilsService.validationService.PATTERN_FOR_ALPHANUMERIC_WITH_SPECIAL_CHAR)])],
      short_code: ['', Validators.required],
      perm: this.fb.array([]),
      status: [false, Validators.required],
    });
  }

  createPermGroup() {
    return this.fb.group({
      person: [null, Validators.compose([Validators.required])],
      country: [null, Validators.compose([Validators.required])],
      state: [null],
      city: [null],
    });
  }

  get perm(): FormArray {
    return this.levelGroup.get('perm') as FormArray;
  }

  addPerm() {
    const accountArray = this.levelGroup.get('perm') as FormArray;
    accountArray.push(this.createPermGroup());
    const obj = new LocationData()
    this.levelObj.cities.push(Serialize(obj))
  }

  removePerm(index: number, item: LocationData) {
    if (this.perm.length > 1) {
      this.perm.removeAt(index);
      this.levelObj.cities.splice(index, 1);
      if (item.id) {
        this.deletedObjects.push(item.id)
      }
    }
  }

  openAddEditModal(obj: Level, status: string) {
    this.deletedObjects = []
    this.levelObj = new Level();
    this.levelGroup.reset();
    this.perm.clear();
    this.statusForModal = status;

    if (this.statusForModal === 'Add') {
      setTimeout(() => {
        this.levelObj.isActive = true;
        this.getRequiredData(null)
        this.addPerm();
      }, 100);
    }

    if (obj) {
      setTimeout(() => {
        this.levelObj = Serialize(obj);
        this.getRequiredData(obj)
      }, 100);
    }
    this.levelMasterModal.show();
    
  }

  // dropdown country, state, city and changes
  updateStateDropdown(countryId: number, index: number) {
    const availableStates = this.dropdown.state.filter(state => state.country.id === countryId);
    const stateControl = this.perm.at(index).get('state');
    stateControl?.setValue(null);
    this.levelObj.cities[index].idOfState = null;
    this.levelObj.cities[index].stateList = availableStates;
  }

  updateCityDropdown(stateId: number, index: number) {
    const availableCities = this.dropdown.city.filter(city => city.state.id === stateId);
    const cityControl = this.perm.at(index).get('city');
    cityControl?.setValue(null);
    this.levelObj.cities[index].idOfCity = null;
    this.levelObj.cities[index].cityList = availableCities;
  }

  onCountryChange(index: number) {
    const selectedCountry = this.perm.at(index).get('country')?.value;
    this.updateStateDropdown(selectedCountry, index);
    this.perm.at(index).get('state').setValue(null)
    this.perm.at(index).get('city').setValue(null)
    this.levelObj.cities[index].idOfCity = null;
    this.levelObj.cities[index].idOfState = null;
    this.levelObj.cities[index].cityList = null;
    this.perm.updateValueAndValidity();
  }

  onStateChange(index: number) {
    const selectedState = this.perm.at(index).get('state')?.value;
    this.updateCityDropdown(selectedState, index);
  }

  getRequiredData(obj: Level) {

    this.dropdown = null;
    let API = obj ? this.utilsService.serverVariableService.LEVEL_DATA_BY_ID + `?id=${obj.id}` : this.utilsService.serverVariableService.LEVEL_DATA_BY_ID;

    this.utilsService.getMethodAPI(false, API, null, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.dropdown = response;
        this.dropdown.country = this.dropdown?.country ? this.utilsService.transformDropdownItems(this.dropdown?.country) : [];
        this.dropdown.state = this.dropdown?.state ? this.utilsService.transformDropdownItems(this.dropdown?.state) : [];
        this.dropdown.city = this.dropdown?.city ? this.utilsService.transformDropdownItems(this.dropdown?.city) : [];
        this.dropdown.users = this.dropdown?.users ? this.utilsService.transformDropdownItems(this.dropdown?.users) : [];

        if (!obj) {
          this.dropdown.country = this.utilsService.filterIsActive(this.dropdown?.country, null);
          this.dropdown.users = this.utilsService.filterIsActiveMultipleLV(this.dropdown?.users, null);
        }

        if (response.level) {
          this.levelObj = Deserialize(response.level, Level);
          const fa = (this.levelGroup.get('perm') as FormArray);
          this.levelObj.cities = Deserialize(response.level.cities, LocationData)
          this.levelObj.cities.map((v, i) => {
            fa.push(this.fb.group({
              country: [v.idOfCountry, Validators.compose([Validators.required])],
              person: [v.userIds, Validators.compose([Validators.required])],
              state: [v.idOfState],
              city: [v.idOfCity],
            }));
            const availableStates = this.dropdown.state.filter(state => state.country.id === v.idOfCountry);
            this.levelObj.cities[i].stateList = availableStates;
            this.levelObj.cities[i].stateList = this.utilsService.filterIsActive(this.levelObj?.cities[i].stateList, v?.idOfState ? v?.idOfState : null);
            const availableCities = this.dropdown.city.filter(state => state.state.id === v.idOfState);
            this.levelObj.cities[i].cityList = availableCities;
            this.levelObj.cities[i].cityList = this.utilsService.filterIsActive(this.levelObj?.cities[i].cityList, v?.idOfCity ? v?.idOfCity : null);

            //
            this.dropdown.country = this.utilsService.filterIsActive(this.dropdown?.country, v.idOfCountry ? v.idOfCountry : null);
            // this.dropdown.users = this.utilsService.filterIsActiveMultipleLV(this.dropdown?.users, v?.userIds ? v?.userIds : null);
          })
        }
      }
    })
  }

  addPageSizeData(event) {
    this.pageNo = 1;
    this.pageSize = event;
    this.getLevelList();
  }

  pageNumber(event) {
    this.pageNo = event
    this.getLevelList();
  }

  trackBy(index: number, item: Level): number {
    return item.id;
  }

  // Select Deselect 

  selectAll() {
    if (this.flagForSelectAll === true) {
      this.selectedIds = new Array<string>();
    }
    const obj = this.levelList.filter((val, index) => {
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
    this.levelList.filter((val, index) => {
      if (val['isSelected'] === false) {
        flag = false;
        return;
      }
    });
    return flag;
  }

  // sorting 

  onSortTH(key) {

    if (this.utilsService.isEmptyObjectOrNullUndefined(this.levelList)) {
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
    this.getLevelList();
  }

  // status 
  onChangeStatus(item: Level, value, index) {

    this.utilsService.putMethodAPI(true, this.utilsService.serverVariableService.LEVEL_STATUS_CHANGE + `${item.id}`, {}, '', (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response.data)) {
        this.levelList[index].isActive = value
      } else {
        this.levelList[index].isActive = !value
      }
      this.getLevelList()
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
    this.getLevelList();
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

    this.utilsService.exportReport(param, this.utilsService.serverVariableService.LEVEL_EXPORT).subscribe((data: any) => {
      saveAs(new Blob([data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), 'Level Sheet');
    });
  }

  openDeleteLevelModal(obj: Level) {
    this.levelObj = Serialize(obj)
    this.deleteLevelMasterModal.show();
  }

  deleteLevel() {

    this.utilsService.deleteMethodAPI(true, this.utilsService.serverVariableService.LEVEL_SAVE_EDIT_DELETE + `?id=${this.levelObj.id}`, {}, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.deleteLevelMasterModal.hide();
        if (!this.pagination?.first && this.pagination?.last && this.pagination?.numberOfElements === 1) {
          this.pageNo = this.pageNo - 1
        }
        this.getLevelList();
      }
    })
  }

  // ON SAVE

  onSaveLevel() {

    if (this.levelGroup.invalid) {
      this.levelGroup.markAllAsTouched();
      return;
    }

    let param = this.utilsService.trimObjectValues(Serialize(this.levelObj));
    //
    const convertToNewFormat = (data: any): any => {
      const newCities = data.cities.map((city: LocationData) => ({
        id: city.id ? city.id : null,
        idOfCountry: city.idOfCountry,
        idOfState: city.idOfState,
        idOfCity: city.idOfCity,
        userIds: city.userIds,
      }));

      return {
        id: data.id ? data.id : null,
        shortCode: data.shortCode,
        levelName: data.levelName,
        cities: newCities,
        deletedObjects: this.deletedObjects,
        isActive: data.isActive
      };
    };

    const newData = convertToNewFormat(param);
    this.utilsService.postMethodAPI(true, this.utilsService.serverVariableService.LEVEL_SAVE_EDIT_DELETE, newData, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.levelMasterModal.hide();
        this.getLevelList();
      }
    })

  }

  getAssignList() {
    this.dropdownAssign = null;

    this.utilsService.getMethodAPI(false, this.utilsService.serverVariableService.LEVEL_DATA_BY_ID, null, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.dropdownAssign = response.users;
        // this.dropdownAssign = this.dropdownAssign ? this.utilsService.transformDropdownItems(this.dropdownAssign) : [];
        // this.dropdownAssign = this.utilsService.filterIsActive(this.dropdownAssign, null);
      }
    })
  }

  getLevelCities(i) {
    return this.levelObj.cities[i];
  }

  onClearUser(levelCities) {
    levelCities.userIds = [];
  }

  // Expand collapse
  onCollapse(index: number) {
    this.levelList[index].isExpand = !this.levelList[index].isExpand;

    if (this.checkIfAllExpand() === true) {
      this.flagForAllExpand = true;
    } else {
      this.flagForAllExpand = false;
    }

    //collapse
    this.levelList.forEach(p => {
      if (p.isExpand) {
        if (!this.isExpandedIDs.includes(p.id)) {
          this.isExpandedIDs.push(p.id);
        }
      } else {
        const index = this.isExpandedIDs?.indexOf(p.id);
        if (index !== -1) {
          this.isExpandedIDs.splice(index, 1);
        }
      }
    });
  }

  checkIfAllExpand() {
    let flag = true;
    this.levelList.filter((val, index) => {
      if (val['isExpand'] === false) {
        flag = false;
        return;
      }
    });
    return flag;
  }

  onExpandAll() {
    if (this.flagForAllExpand) {
      this.flagForAllExpand = false;
      this.levelList.filter((val) => { val['isExpand'] = false; })
    } else {
      this.flagForAllExpand = true;
      this.levelList.filter((val) => { val['isExpand'] = true; })
    }

    //collapse
    this.levelList.forEach(p => {
      if (p.isExpand) {
        if (!this.isExpandedIDs.includes(p.id)) {
          this.isExpandedIDs.push(p.id);
        }
      } else {
        const index = this.isExpandedIDs.indexOf(p.id);
        if (index !== -1) {
          this.isExpandedIDs.splice(index, 1);
        }
      }
    });

  }

  // level dropdrop

  drop(event: CdkDragDrop<any>) {

    this.levelList[event.previousContainer.data.index] = event.container.data.item;
    this.levelList[event.container.data.index] = event.previousContainer.data.item;
    moveItemInArray(this.levelList, event.previousIndex, event.currentIndex);

    let seqArr = this.levelList.map((v, i) => ({
      id: v.id,
      sortOrder: i + 1
    }));
    const param = {
      levelMaster: seqArr
    }

    this.utilsService.postMethodAPI(false, this.utilsService.serverVariableService.LEVEL_SORT_ORDER, param, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.getLevelList();
      }
    })
  }
}
