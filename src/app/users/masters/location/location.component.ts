import { Component, ElementRef, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Deserialize, Serialize } from 'cerialize';
import { debounceTime, distinctUntilChanged, Subject } from 'rxjs';
import { LocationCountryCityState } from 'src/app/models/Location';
import { activeInactiveStatus, CITY_MASTER, COUNTRY_MASTER, PaginationData, STATE_MASTER } from 'src/app/shared/constants/constant';
import { EnumForLocation } from 'src/app/shared/enums/EnumForLocation.enum';
import { UtilsService } from 'src/app/shared/services/utils.service';
import { saveAs } from 'file-saver';
declare var window: any;

@Component({
  selector: 'app-location',
  templateUrl: './location.component.html',
  styleUrls: ['./location.component.scss']
})
export class LocationComponent {

  demo = [
    { id: 1, name: 'Active' },
    { id: 2, name: 'Another action' },
    { id: 3, name: 'Something else here' },
  ];

  demo2 = [
    { id: 1, name: 'Export' },
    { id: 2, name: 'Another action' },
    { id: 3, name: 'Something' },
  ];

  selectedDemo1: number = 1;
  selectedDemo2: number = 1;
  selectedPagination: number = 1;

  @ViewChild('flag') flag: ElementRef;
  filenameForFlag: string;
  flagForInvalidDocSize = false;
  flagForInvalidExtension = false;
  selectedFlag: File;
  fileLocal: any;

  countryMasterModal: any;
  stateMasterModal: any;
  cityMasterModal: any;
  locationDeleteModal: any;

  enumForTab = EnumForLocation;
  selectedTab: string;
  locationTH: any[] = []
  locationListing: LocationCountryCityState[] = [];
  selectedIds: any[] = []

  locationObj = new LocationCountryCityState();
  countryGroup: FormGroup;
  stateGroup: FormGroup;
  cityGroup: FormGroup;

  pagination: PaginationData = {
    pageNo: 1,
    pageSize: '100',
    sortOrder: null,
    sortColumn: null,
    totalData: 0,
    statusForModal: '',
    searchText: null,
    activeFlag: true,
    activeInactiveStatus: activeInactiveStatus,
    flagForSelectAll: false,
    country: null,
    state: null,
  };

  enumForSortOrder = this.utilsService.enumForSortOrder;
  searchSubject: Subject<string> = new Subject<string>();
  dropdown: any;
  paginationLoc: any;

  listDropdown: any;

  constructor(public utilsService: UtilsService, private fb: FormBuilder) {
    this.selectedTab = this.enumForTab.COUNTRY;
    this.locationTH = COUNTRY_MASTER
  }

  ngOnInit() {

    this.countryGroup = this.fb.group({
      name: ['', Validators.compose([Validators.required, Validators.pattern(this.utilsService.validationService.PATTERN_FOR_ALPHABATES_AND_SPACE)])],
      code: ['', Validators.compose([Validators.required, Validators.pattern(this.utilsService.validationService.PATTERN_FOR_ALPHABATES_AND_SPACE)])],
      status: [true, Validators.compose([Validators.required])],
      countryExtension: ['', Validators.compose([Validators.required, Validators.pattern(this.utilsService.validationService.ONLY_PHONE_CODE)])],
      markAsPurchaseCountry: [false]
    })

    this.stateGroup = this.fb.group({
      country: ['', Validators.compose([Validators.required])],
      name: ['', Validators.compose([Validators.required, Validators.pattern(this.utilsService.validationService.PATTERN_FOR_ALPHABATES_AND_SPACE)])],
      code: ['', Validators.compose([Validators.required, Validators.pattern(this.utilsService.validationService.PATTERN_FOR_ALPHABATES_AND_SPACE)])],
      status: [true, Validators.compose([Validators.required])],
      markAsPurchaseState: [true]
    })

    this.cityGroup = this.fb.group({
      country: ['', Validators.compose([Validators.required])],
      state: ['', Validators.compose([Validators.required])],
      shippingDays: ['', Validators.compose([Validators.required, Validators.pattern(this.utilsService.validationService.PATTERN_FOR_NUMBER)])],
      name: ['', Validators.compose([Validators.required, Validators.pattern(this.utilsService.validationService.PATTERN_FOR_ALPHABATES_AND_SPACE)])],
      code: ['', Validators.compose([Validators.required, Validators.pattern(this.utilsService.validationService.PATTERN_FOR_ALPHABATES_AND_SPACE)])],
      status: [true, Validators.compose([Validators.required])],
      markAsPurchaseCity: [true]
    })

    this.searchSubject.pipe(debounceTime(300), distinctUntilChanged()).subscribe((res: string) => {
      this.pagination.pageNo = 1;
      // this.pagination.pageSize = '100';
      this.pagination.searchText = null;
      this.pagination.searchText = res;
      this.getCountryList();
    });

    this.getCountryList();

    this.countryMasterModal = new window.bootstrap.Modal(
      document.getElementById('countryMasterModal')
    );

    this.stateMasterModal = new window.bootstrap.Modal(
      document.getElementById('stateMasterModal')
    );

    this.cityMasterModal = new window.bootstrap.Modal(
      document.getElementById('cityMasterModal')
    );

    this.locationDeleteModal = new window.bootstrap.Modal(
      document.getElementById('locationDeleteModal')
    );

    document.getElementById('countryMasterModal').addEventListener('shown.bs.modal', () => {
      document.getElementById('f').focus();
    });

  }

  getCountryList() {

    let API = null;
    this.pagination.totalData = 0;
    this.pagination.flagForSelectAll = false;
    this.selectedIds = []

    switch (this.selectedTab) {
      case this.enumForTab.COUNTRY:
        API = this.utilsService.serverVariableService.COUNTRY_LISTING
        break;
      case this.enumForTab.STATE:
        API = this.utilsService.serverVariableService.STATE_LISTING
        break;
      case this.enumForTab.CITY:
        API = this.utilsService.serverVariableService.CITY_LISTING
        break;

      default:
        break;
    }

    const param = {
      pageNo: this.pagination.pageNo,
      pageSize: this.pagination.pageSize,
      // sortOrder: this.pagination.sortOrder,
      // sortColumn: this.pagination.sortColumn,
      name: this.pagination.searchText,
      isActive: this.pagination.activeFlag,
      idOfCountry: this.pagination.country ? this.pagination.country : null,
      idOfState: this.pagination.state ? this.pagination.state : null
    }

    if (this.pagination.sortColumn) {
      param['sortColumn'] = this.pagination.sortColumn;
    }
    if (this.pagination.sortOrder) {
      param['sortOrder'] = this.pagination.sortOrder
    }

    this.utilsService.postMethodAPI(false, API, param, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.locationListing = Deserialize(response.content, LocationCountryCityState);
        this.pagination.totalData = response.totalElements;
        this.paginationLoc = response;
      } else {
        this.locationListing = [];
      }
    })
  }

  // sorting 

  onSortTH(key) {

    if (this.utilsService.isEmptyObjectOrNullUndefined(this.locationListing)) {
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
    this.getCountryList();
  }

  // Select Deselect 

  selectAll() {
    if (this.pagination.flagForSelectAll === true) {
      this.selectedIds = new Array<string>();
    }
    const obj = this.locationListing.filter((val, index) => {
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
    this.locationListing.filter((val, index) => {
      if (val['isSelected'] === false) {
        flag = false;
        return;
      }
    });
    return flag;
  }

  // change Tab

  onChangeTab(value: string) {
    this.selectedIds = [];
    this.pagination.pageNo = 1;
    // this.pagination.pageSize = '100';
    this.pagination.sortColumn = null;
    this.pagination.sortOrder = null;
    this.pagination.searchText = null;
    this.pagination.activeFlag = true;
    this.pagination.flagForSelectAll = false;
    this.pagination.country = null;
    this.pagination.state = null;
    this.selectedTab = value;

    if (value === this.enumForTab.COUNTRY) {
      this.locationTH = COUNTRY_MASTER;
      this.countryGroup.reset();
    }
    if (value === this.enumForTab.STATE) {
      this.getRequiredData();
      this.locationTH = STATE_MASTER
      this.stateGroup.reset();
    }
    if (value === this.enumForTab.CITY) {
      this.getRequiredData();
      this.locationTH = CITY_MASTER
      this.cityGroup.reset();
    }
    this.getCountryList();
  }

  //Search
  onSearch(event: any) {
    this.searchSubject.next(event.target.value);
  }

  // getData

  openAddEditModal(obj: LocationCountryCityState, status: string) {
    if (this.flag?.nativeElement) {
      this.flag.nativeElement.value = "";
    }
    this.flagForInvalidExtension = false;
    this.flagForInvalidDocSize = false;
    this.filenameForFlag = '';
    this.selectedFlag = null;
    this.fileLocal = null;
    this.locationObj = new LocationCountryCityState();
    //
    switch (this.selectedTab) {
      case this.enumForTab.COUNTRY:
        this.countryGroup.reset();
        break;
      case this.enumForTab.STATE:
        this.stateGroup.reset();
        break;
      case this.enumForTab.CITY:
        this.cityGroup.reset();
        break;
      default:
        break;
    }
    //
    this.pagination.statusForModal = status;

    if (this.pagination.statusForModal === 'Add') {
      setTimeout(() => {
        this.locationObj.isActive = true;
        if(this.dropdown?.state) {
          this.dropdown.state = this.utilsService.filterIsActive((this.dropdown?.state || []), null);
        }
      }, 100);
    }

    if (obj) {
      setTimeout(() => {
        this.locationObj = Serialize(obj);
        if (this.selectedTab !== this.enumForTab.COUNTRY) {
          if (this.locationObj.country) {
            this.locationObj.idOfCountry = Serialize(this.locationObj.country.id)
          }
          this.getRequiredData();
          setTimeout(() => {
            if (this.locationObj.state) {
              this.locationObj.idOfState = Serialize(this.locationObj.state.id)
            }
          }, 100);
        }
        if (this.selectedTab === this.enumForTab.COUNTRY) {
          this.getDataById();
        }
      }, 100);
    }

    switch (this.selectedTab) {
      case this.enumForTab.COUNTRY:
        this.countryMasterModal.show();
        break;
      case this.enumForTab.STATE:
        this.stateMasterModal.show();
        break;
      case this.enumForTab.CITY:
        this.cityMasterModal.show();
        break;
      default:
        break;
    }

    this.flagForInvalidExtension = false;
    this.flagForInvalidDocSize = false;
    this.filenameForFlag = '';
    this.selectedFlag = null;

  }

  getDataById() {

    this.utilsService.getMethodAPI(false, this.utilsService.serverVariableService.COUNTRY_BY_ID + `?id=${this.locationObj.id}`, null, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.locationObj = Deserialize(response, LocationCountryCityState);
        this.locationObj.markAsPurchaseCountry = response.isMarkAsPurchaseCountry
      }
    })
  }

  onSelectProfile(event): void {

    if (event.target.files && event.target.files[0]) {
      this.flagForInvalidExtension = false;
      this.flagForInvalidDocSize = false;
      this.fileLocal = null;
      const reader = new FileReader();
      const max_file_size = 5242880;
      reader.readAsDataURL(event.target.files[0]); // read file as data url
      const selectedFile = event.target.files[0];
      if (selectedFile) {
        const ext = selectedFile.name.substr(selectedFile.name.lastIndexOf('.') + 1);
        const ext1 = (ext).toLowerCase();

        if (['jpeg', 'png', 'jpg', 'jfif', 'webp', 'avif'].includes(ext1)) {
          const fileUrl = URL.createObjectURL(event.target.files[0]);
          if (max_file_size < selectedFile.size) {
            this.flagForInvalidDocSize = true;
            this.filenameForFlag = '';
            this.utilsService.toasterService.error(this.utilsService.validationService.IMAGE_MAX_FILE_SIZE)
            this.selectedFlag = undefined;
          } else {
            this.filenameForFlag = event.target.files[0].name;
            this.locationObj.flagUrl = event.target.files[0].name
            this.selectedFlag = event.target.files[0];
            this.fileLocal = fileUrl
          }
        } else {
          this.flagForInvalidExtension = true;
          this.filenameForFlag = '';
          this.selectedFlag = undefined;
          this.utilsService.toasterService.error(this.utilsService.validationService.IMAGE_INVALID_EXTENSION)
        }
      }

    }
  }

  onSave() {

    let group = this.countryGroup as FormGroup;
    let modalB = this.countryMasterModal as any;
    let objKey = 'countryInfo' as string;
    let api = this.utilsService.serverVariableService.SAVE_COUNTRY as string;

    const formData = new FormData();

    if (group.invalid) {
      group.markAllAsTouched();
      return;
    }

    if (this.selectedFlag && this.selectedTab === this.enumForTab.COUNTRY) {
      formData.set('flag', this.selectedFlag);
    }

    if (!this.locationObj.flagUrl && this.selectedTab === this.enumForTab.COUNTRY) {
      this.utilsService.toasterService.error('Country Flag is required!', '', {
        positionClass: 'toast-top-right',
        closeButton: true,
        timeOut: 10000
      });
      return;
    }

    let param = {}
    param = {
      id: this.locationObj.id ? this.locationObj.id : null,
      name: this.locationObj.name,
      code: this.locationObj.code,
      isActive: this.locationObj.isActive,
      countryExtension: this.locationObj.countryExtension,
      // idOfCountry: this.selectedTab === this.enumForTab.STATE ? this.locationObj.idOfCountry : null,
      isMarkAsPurchaseCountry: this.selectedTab === this.enumForTab.COUNTRY ? this.locationObj.markAsPurchaseCountry : null,
    }

    if (this.selectedTab === this.enumForTab.STATE) {
      param = {
        id: this.locationObj.id ? this.locationObj.id : null,
        name: this.locationObj.name,
        code: this.locationObj.code,
        isActive: this.locationObj.isActive,
        idOfCountry: this.selectedTab === this.enumForTab.STATE ? this.locationObj.idOfCountry : null,
        markAsPurchaseState: this.selectedTab === this.enumForTab.STATE ? this.locationObj.markAsPurchaseState : null,
      }
    }


    formData.set(objKey, JSON.stringify(Serialize(param)));

    this.utilsService.postMethodAPI(true, api, formData, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        modalB.hide();
        this.getCountryList();
      }
    })
  }

  onSaveStateCity() {

    let group = null;
    let modalB = null;
    let api = null;

    switch (this.selectedTab) {
      case this.enumForTab.STATE:
        group = this.stateGroup as FormGroup;
        modalB = this.stateMasterModal as any;
        api = this.utilsService.serverVariableService.SAVE_STATE as string;
        break;
      case this.enumForTab.CITY:
        group = this.cityGroup as FormGroup;
        modalB = this.cityMasterModal as any;
        api = this.utilsService.serverVariableService.SAVE_CITY_STATE as string;
        break;
      default:
        break;
    }

    if (group.invalid) {
      group.markAllAsTouched();
      return;
    }

    const param = {
      id: this.locationObj.id ? this.locationObj.id : null,
      name: this.locationObj.name ? this.locationObj.name : null,
      code: this.locationObj.code ? this.locationObj.code : null,
      idOfCountry: this.locationObj.idOfCountry ? this.locationObj.idOfCountry : null,
      idOfState: this.locationObj.idOfState ? this.locationObj.idOfState : null,
      isActive: this.locationObj.isActive,
      markAsPurchaseState: this.locationObj.markAsPurchaseState ? this.locationObj.markAsPurchaseState : null,
      markAsPurchaseCity: this.locationObj.markAsPurchaseCity ? this.locationObj.markAsPurchaseCity : null,
      shippingDays: this.locationObj.shippingDays
    }

    this.utilsService.postMethodAPI(true, api, param, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        modalB.hide();
        this.getCountryList();
      }
    })

  }

  openDeleteModal(obj: LocationCountryCityState) {
    this.locationObj = Serialize(obj)
    this.locationDeleteModal.show();
  }

  deleteLocation() {

    let API = null;
    switch (this.selectedTab) {
      case this.enumForTab.COUNTRY:
        API = this.utilsService.serverVariableService.SAVE_COUNTRY
        break;
      case this.enumForTab.STATE:
        API = this.utilsService.serverVariableService.SAVE_STATE
        break;
      case this.enumForTab.CITY:
        API = this.utilsService.serverVariableService.SAVE_CITY_STATE
        break;
      default:
        break;
    }

    this.utilsService.deleteMethodAPI(true, API + `?id=${this.locationObj.id}`, {}, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        if (!this.paginationLoc?.first && this.paginationLoc?.last && this.paginationLoc?.numberOfElements === 1) {
          this.pagination.pageNo = this.pagination.pageNo - 1
        }
        this.getCountryList();
        this.locationDeleteModal.hide();

        //
        if (this.selectedTab === this.enumForTab.COUNTRY) {
          if (this.flag.nativeElement) {
            this.flag.nativeElement.value = "";
          }
          this.flagForInvalidExtension = false;
          this.flagForInvalidDocSize = false;
          this.filenameForFlag = '';
          this.selectedFlag = null;
        }
      }
    })
  }

  // dropdown

  getRequiredData() {

    this.listDropdown = null;
    this.dropdown = null;
    this.locationObj.idOfState = null;

    const param = {
      countryIds: this.locationObj.idOfCountry ? [this.locationObj.idOfCountry] : [],
      stateIds: []
    }

    this.utilsService.postMethodAPI(false, this.utilsService.serverVariableService.COUNTRY_STATE_CITY_DROPDOWN, param, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.dropdown = response;
        this.listDropdown = response.country;
        this.dropdown.country = this.dropdown?.country ? this.utilsService.transformDropdownItems(this.dropdown?.country) : [];
        this.dropdown.state = this.dropdown?.state ? this.utilsService.transformDropdownItems(this.dropdown?.state) : [];
        this.dropdown.city = this.dropdown?.city ? this.utilsService.transformDropdownItems(this.dropdown?.city) : [];
        //
        this.dropdown.country = this.utilsService.filterIsActive(this.dropdown?.country, this.locationObj.idOfCountry ? this.locationObj.idOfCountry : null);
        this.dropdown.state = this.utilsService.filterIsActiveLV((this.dropdown?.state || []), this.locationObj.idOfState ? this.locationObj.idOfState : null);
      }
    })
  }

  exportReport() {

    const param = {
      ids: this.selectedIds ? this.selectedIds : [],
      searchText: this.pagination.searchText,
      isActive: this.pagination.activeFlag,
      idOfCountry: this.pagination.country ? this.pagination.country : null,
      idOfState: this.pagination.state ? this.pagination.state : null,
      // sortOrder: this.pagination.sortOrder,
      // sortColumn: this.pagination.sortColumn,
    }

    if (this.pagination.sortOrder) {
      param['sortOrder'] = this.pagination.sortOrder;
    }
    if (this.pagination.sortColumn) {
      param['sortColumn'] = this.pagination.sortColumn;
    }

    let API = null;
    let sheetName = null;
    switch (this.selectedTab) {
      case this.enumForTab.COUNTRY:
        API = this.utilsService.serverVariableService.REPORT_EXPORT
        sheetName = 'Country'
        break;
      case this.enumForTab.STATE:
        API = this.utilsService.serverVariableService.S_REPORT_EXPORT
        sheetName = 'State'
        break;
      case this.enumForTab.CITY:
        API = this.utilsService.serverVariableService.CITY_REPORT_EXPORT
        sheetName = 'City'
        break;
      default:
        break;
    }

    this.utilsService.exportReport(param, API).subscribe((data: any) => {
      saveAs(new Blob([data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), `${sheetName} Sheet`);
    });
  }

  openLink(link) {
    const filePreview = `${this.utilsService.imgPath}${link}`
    if (filePreview) {
      if (link) {
        window.open(filePreview, "_blank");
      }
    }
  }
}
