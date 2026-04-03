import { DatePipe } from '@angular/common';
import { Component, OnInit, OnDestroy, ViewChild } from '@angular/core';
import { FormGroup, FormControl, FormBuilder, Validators } from '@angular/forms';
import { EnumForLoadingContainerTab } from '@enums/EnumForLoadingContainerTab.enum';
import { EnumForPOImportStatus } from '@enums/EnumForPOImportStatus.enum';
import { EnumForRCtoLoadedSteps } from '@enums/EnumForRCtoLoadedSteps.enum';
import { EnumForShippingType } from '@enums/EnumForShippingType.enum';
import { POImportCHtoLoaded } from '@modal/PoImportCHtoLoaded';
import { POImportItem } from '@modal/POImportItem';
import { LoadingContainerPagination } from '@modal/request/LoadingContainerPagination';
import { UtilsService } from '@service/utils.service';
import { Serialize, Deserialize } from 'cerialize';
import dayjs from 'dayjs';
import { saveAs } from 'file-saver';
import moment from 'moment';
import { DaterangepickerDirective } from 'ngx-daterangepicker-material';
import { Subscription, debounceTime, distinctUntilChanged } from 'rxjs';
declare var window: any;

@Component({
  selector: 'app-loading-container',
  templateUrl: './loading-container.component.html',
  styleUrls: ['./loading-container.component.scss']
})
export class LoadingContainerComponent implements OnInit, OnDestroy {

  @ViewChild(DaterangepickerDirective, { static: true }) pickerDirective: DaterangepickerDirective;

  demo = [
    { id: 1, name: 'Option 1' },
    { id: 2, name: 'Option 2' },
    { id: 3, name: 'Option 3' },
  ];

  selectedDemo1: number = 1;

  enumForShippingType = EnumForShippingType
  enumForLoadingContainerTabs = EnumForLoadingContainerTab;
  selectedTab: string;

  selectedIds: any[] = [];
  paginationRequest = new LoadingContainerPagination();
  loadingConList: POImportCHtoLoaded[] = [];

  isRCtoLoaded: boolean = false;
  stageStep: string = null;
  enumForRcToLoadedStage = EnumForRCtoLoadedSteps
  importDetailsForm: FormGroup;
  importDropdown: any;
  importCHtoLoadedObj = new POImportCHtoLoaded()
  statusForModal: string = 'Add'

  minDateNGB: any;

  associatedItems: POImportItem[] = []
  totalCount = {
    totalPcsQty: 0,
    totalPoCarton: 0,
    receivedQtyTotal: 0,
    loadedQty: 0,
    overallLoadedQty: 0,
  }

  loadingContainerAddEdit: any;
  deleteContainerModal: any;

  searchControl = new FormControl('');
  filteredItems: POImportItem[] = []

  dropdown: any;
  enumForStatus = EnumForPOImportStatus
  statusDropdown: any[] = []

  deliveryDaySub: Subscription;

  constructor(public utilsService: UtilsService, private fb: FormBuilder) {
    this.selectedTab = this.enumForLoadingContainerTabs.CURRENT

    this.minDateNGB = { 
      year: dayjs().startOf('day').get('year'), 
      month: dayjs().startOf('day').get('month') + 1,
      day: dayjs().startOf('day').get('date') 
    };
  }

  ngOnInit(): void {

    this.deliveryDaySub = new Subscription();

    this.paginationRequest.searchByPoContainerSubject.pipe(debounceTime(300), distinctUntilChanged()).subscribe((res: string) => {
      this.paginationRequest.pageNo = 1;
      this.paginationRequest.searchByPoContainer = null;
      this.paginationRequest.searchByPoContainer = res;
      this.getAllLoadingConList();
    });

    this.searchControl.valueChanges.pipe(debounceTime(50), distinctUntilChanged()).subscribe(searchTerm => {
      this.filterItems(searchTerm);
      let totalPoCarton = 0;
      let totalPcsQty = 0;
      this.filteredItems = this.filteredItems.map(item => {
        // receive or rc carton set
        item.calcReceiveKey = Serialize(item.rcCarton ?? item.receivedQty);
        item.calcLoadedQty = Serialize(item.getSumLoadedQty ?? item.loadedQty);
        item.totalPcsQty = parseFloat((item.calcReceiveKey * item.pricePerCarton).toFixed(6));
        totalPoCarton += item.calcReceiveKey;
        totalPcsQty += item.totalPcsQty;
        return item;
      });
      this.totalCount.totalPcsQty = totalPcsQty
      this.totalCount.totalPoCarton = totalPoCarton
      this.onChangeLoadQty()
    });

    // this.paginationRequest.dateRange = {
    //   start: moment().startOf('month'),
    //   end: moment().endOf('month')
    // };
    this.getAllLoadingConList()
    this.importDetailsFormGroup()

    this.loadingContainerAddEdit = new window.bootstrap.Modal(
      document.getElementById('loadingContainerAddEdit')
    );

    this.deleteContainerModal = new window.bootstrap.Modal(
      document.getElementById('deleteContainerModal')
    );

    document.getElementById('loadingContainerAddEdit').addEventListener('hidden.bs.modal', () => {
      this.isRCtoLoaded = false;
    });

    this.getDropdownData();

    this.deliveryDaySub = this.importDetailsForm.get('date').valueChanges.subscribe(value => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(value)) {
        const date = new Date(value.year, value.month - 1, value.day);
        const today = moment().startOf('day');
        const diff = moment(date).diff(today, 'days');

        if (diff !== this.importDetailsForm.get('exp_days').value) {
          this.importDetailsForm.get('exp_days').setValue(diff);
        }
      }
    });

    this.importDetailsForm.get('exp_days').valueChanges.subscribe(value => {
      const today = moment().startOf('day');
      const newDate = today.add(value, 'days');

      const date = {
        year: newDate.year(),
        month: newDate.month() + 1,
        day: newDate.date()
      };

      this.importDetailsForm.get('date').setValue(date);
      this.importDetailsForm.get('date').updateValueAndValidity();
    });

  }
  
  ngOnDestroy(): void {
    this.deliveryDaySub.unsubscribe()
  }

  getAllLoadingConList = () => {

    this.utilsService.postMethodAPI(false, this.utilsService.serverVariableService.LOADING_CONTAINER_PAGE, Serialize(this.paginationRequest), (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.loadingConList = Deserialize(response.content, POImportCHtoLoaded);
        this.paginationRequest.totalData = response.totalElements;
        this.paginationRequest.pagination = response;
      } else {
        this.loadingConList = [];
      }
    })
  }
  
  getDropdownData = () => {
    let API = this.utilsService.serverVariableService.PO_REC_CHINA_LOADED_REQ_DATA
    this.utilsService.getMethodAPI(false, API, null, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.dropdown = response;
        if (this.dropdown?.status) {
          this.statusDropdown = (this.dropdown.status || []).filter(item => item.value === this.utilsService.poImportStatus.RELEASED || item.value === this.utilsService.poImportStatus.LOADED);
        }
      }
    })
  }

  onChangeStatus = () => {
    this.getAllLoadingConList();
  }

  trackBy = (index: number, item: POImportCHtoLoaded): number => {
    return item.id;
  }

  //Pagination
  addPageSizeData = (event) => {
    this.paginationRequest.pageNo = 1;
    this.paginationRequest.pageSize = event;
    this.getAllLoadingConList();
  }

  pageNumber = (event) => {
    this.paginationRequest.pageNo = event
    this.getAllLoadingConList();
  }

  openAddEditModal = (item: POImportCHtoLoaded, status: string) => {

    this.totalCount = {
      loadedQty: 0,
      receivedQtyTotal: 0,
      totalPcsQty: 0,
      totalPoCarton: 0,
      overallLoadedQty: 0,
    }

    this.associatedItems = []
    this.filteredItems = []
    this.importCHtoLoadedObj = new POImportCHtoLoaded();
    this.importDetailsForm.reset();
    this.isRCtoLoaded = true;
    this.statusForModal = status;
    
    // setTimeout(() => {
    //   this.importDetailsForm.get('exp_days').disable();
    //   this.importDetailsForm.get('exp_days').updateValueAndValidity();
    // }, 150);

    if (this.statusForModal === 'Add') {
      this.stageStep = this.enumForRcToLoadedStage.SHIPMENT_DETAILS;
    }

    if (item) {
      this.stageStep = this.enumForRcToLoadedStage.SELECT_CARTONS;
      setTimeout(() => {
        this.importCHtoLoadedObj = Serialize(item);
      }, 100);
    }
    this.getRequiredData(this.statusForModal === 'Add');
    setTimeout(() => {
      this.loadingContainerAddEdit.show();
    }, 150);
  }

  //Dropdowns
  getRequiredData = (isAdd = false) => {

    let API = this.utilsService.serverVariableService.PO_LOADING_CONTAINER_EDIT_ADD_NEW + `?isFlag=${this.statusForModal == 'Add' ? true : false}`;

    this.utilsService.getMethodAPI(false, API, null, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.importDropdown = response;
        if (this.importDropdown?.container) {
          this.importDropdown.container = (this.importDropdown.container || []).map(item => {
            return {
              ...item,
              disabled: [this.enumForStatus.RELEASED, this.enumForStatus.LOADED, this.enumForStatus.WAY_TO_SURAT, this.enumForStatus.GRN, this.enumForStatus.COMPLETED].includes(item?.status?.value)
            };
          })
        }
        setTimeout(() => {
          this.associatedItems = (response.poImportItems);
          this.importDetailsForm.get('exp_days').setValue(response?.shippingDay || 0, { emitEvent: true });
          let totalPoCarton = 0;
          let totalPcsQty = 0;

          this.associatedItems = this.associatedItems.map(item => {
            // receive or rc carton set
            item.calcReceiveKey = Serialize(item.rcCarton ?? item.receivedQty);
            item.calcLoadedQty = Serialize(item.getSumLoadedQty ?? item.loadedQty);
            //
            item.totalPcsQty = parseFloat((item.calcReceiveKey * item.pricePerCarton).toFixed(6));
            totalPoCarton += item.calcReceiveKey;
            totalPcsQty += item.totalPcsQty;
            item.loadedQtyField = Serialize((item.calcReceiveKey || 0) - (item.calcLoadedQty || 0));
            return item;
          });
          this.totalCount.totalPcsQty = totalPcsQty
          this.totalCount.totalPoCarton = totalPoCarton
          ///
          this.filteredItems = [...this.associatedItems]
          this.onChangeLoadQty()
        }, 100);

        if(isAdd) {
          this.importDetailsForm.get('shipmentType').setValue(this.enumForShippingType.CBM);
          this.changeShipmentType();
        }
      }
    })
  }

  isValidLoadedReq(item: POImportItem): boolean {
    const hasOnlyZero = item.loadedQtyField === 0
    if (hasOnlyZero) {
      return true;
    } else {
      const sumLoaded = item.calcLoadedQty ?? item.getSumLoadedQty ?? 0;
      const loadedQty = Number(item.loadedQtyField || 0);
      return item.calcReceiveKey < (sumLoaded + loadedQty);
    }
  }

  importDetailsFormGroup = () => {
    this.importDetailsForm = this.fb.group({
      importer: [null, Validators.compose([Validators.required])],
      containerId: [null, Validators.compose([Validators.required])],
      date: [null, Validators.compose([Validators.required])],
      exp_days: [null],
      shipmentType: [null, Validators.compose([Validators.required])],
      cbmPrice: [null, Validators.compose([Validators.required])],
      trackingLink: [null],
      note: [null]
    })
  }

  onChangeLoadQty = () => {
    this.totalCount.overallLoadedQty = this.associatedItems.reduce((total, item) => {
      return total + (Number(item.loadedQtyField) || 0);
    }, 0);

    this.totalCount.loadedQty = this.filteredItems.reduce((total, item) => {
      return total + (Number(item.loadedQtyField) || 0);
    }, 0);
  }

  onNextStep = (value: string) => {
    if (value == this.enumForRcToLoadedStage.SELECT_CARTONS) {
      if (this.importDetailsForm.invalid) {
        this.importDetailsForm.markAllAsTouched();
        return;
      }
    }
    this.stageStep = value;
  }

  onSave = () => {

    const hasOnlyZero = this.associatedItems.some(a => a.loadedQtyField === 0)
    if (hasOnlyZero) {
      return;
    }

    const hasError = () => { return this.associatedItems.some(item => this.isValidLoadedReq(item)) }
    if (hasError()) {
      return;
    }

    let param = Serialize(this.importCHtoLoadedObj) as POImportCHtoLoaded
    param.status = Serialize(this.importCHtoLoadedObj?.status?.value)
    param.poLoadedItem = this.associatedItems.map(a => {
      const obj = {
        loadedQty: a.loadedQtyField ? a.loadedQtyField : null,
        poImportItemIds: a.id,
        // receivedChId: a.receivedChId
      }
      return obj;
    }).filter(v => v.loadedQty !== null)

    if(this.statusForModal === 'Add') {
      param.containerId = null
      param.containerName = null
      param.status = this.enumForStatus.LOADED
      if (this.importCHtoLoadedObj.selectedContainer) {
        if (this.importCHtoLoadedObj.selectedContainer?.id) {
          param.containerId = Serialize(this.importCHtoLoadedObj.selectedContainer?.id)
        } else {
          param.containerName = Serialize(this.importCHtoLoadedObj.selectedContainer)
        }
      }
    }

    if(this.statusForModal == 'Edit') {
      delete param.shippingTypes
    }

    if (this.importCHtoLoadedObj.t_expectedDeliveryDate) {
      let date = new Date(this.importCHtoLoadedObj.t_expectedDeliveryDate.year, this.importCHtoLoadedObj.t_expectedDeliveryDate.month - 1, this.importCHtoLoadedObj.t_expectedDeliveryDate.day)
      param.expectedDeliveryDate = new DatePipe('en-US').transform(date, 'yyyy-MM-dd')
    }

    this.utilsService.postMethodAPI(true, this.utilsService.serverVariableService.PO_REC_CHINA_LOADED_SAVE, Serialize(param), (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.getAllLoadingConList();
        this.loadingContainerAddEdit.hide();
      }
    })

  }

  onChangeTab = (value: string) => {
    this.selectedTab = value;
    this.loadingConList = [];

    if (this.selectedTab == this.enumForLoadingContainerTabs.CURRENT) {
      this.paginationRequest.isFlag = true;
      if (this.dropdown?.status) {
        this.statusDropdown = (this.dropdown.status || []).filter(item => item.value === this.utilsService.poImportStatus.RELEASED || item.value === this.utilsService.poImportStatus.LOADED);
      }
    }

    if (this.selectedTab == this.enumForLoadingContainerTabs.HISTORY) {
      this.paginationRequest.isFlag = false;
      if (this.dropdown?.status) {
        this.statusDropdown = (this.dropdown.status || []).filter(item => item.value === this.utilsService.poImportStatus.WAY_TO_SURAT || item.value === this.utilsService.poImportStatus.REC_SURAT || item.value === this.utilsService.poImportStatus.GRN || item.value === this.utilsService.poImportStatus.COMPLETED);
      }
    }

    this.getAllLoadingConList();
  }

  /// Filters

  //Date Ranges
  open = (): void => {
    if (!this.pickerDirective.picker.isShown) {
      this.pickerDirective.open();
    } else this.pickerDirective.hide()
  }

  onChangeDateRange() {
    if (this.paginationRequest.dateRange?.start && this.paginationRequest.dateRange?.end) {
      this.paginationRequest.fromDate = dayjs(this.paginationRequest.dateRange.start).format('YYYY-MM-DD');
      this.paginationRequest.toDate = dayjs(this.paginationRequest.dateRange.end).format('YYYY-MM-DD');
      this.getAllLoadingConList();
    }
  }

  //Date picker
  onChangeDate = (type: string) => {
    switch (type) {
      case 'delivery':
        let date = moment(`${this.paginationRequest.temp_expectedDeliveryDate.year}-${this.paginationRequest.temp_expectedDeliveryDate.month}-
          ${this.paginationRequest.temp_expectedDeliveryDate.day}`
          , 'YYYY-MM-DD');
        this.paginationRequest.expectedDeliveryDate = date.format('YYYY-MM-DD');
        this.getAllLoadingConList();
        break;
      case 'loaded':
        let dateA = moment(`${this.paginationRequest.temp_loadedDate.year}-${this.paginationRequest.temp_loadedDate.month}-
          ${this.paginationRequest.temp_loadedDate.day}`
          , 'YYYY-MM-DD');
        this.paginationRequest.loadedDate = dateA.format('YYYY-MM-DD');
        this.getAllLoadingConList();
        break;
      default:
        break;
    }
  }

  //Search
  onSearch = (event: any) => {
    this.paginationRequest.searchByPoContainerSubject.next(event.target.value ? event.target.value : null);
  }

  //Clear
  onClear = () => {
    this.paginationRequest.fromDate = null;
    this.paginationRequest.toDate = null;
    this.paginationRequest.dateRange = null;
    this.paginationRequest.searchByPoContainer = null;
    this.paginationRequest.temp_expectedDeliveryDate = null;
    this.paginationRequest.expectedDeliveryDate = null;
    this.paginationRequest.temp_loadedDate = null;
    this.paginationRequest.loadedDate = null;
    this.paginationRequest.status = null;
    this.getAllLoadingConList()
  }

  //EXPORT 

  // Select Deselect 
  selectAll() {
    if (this.paginationRequest.flagForSelectAll === true) {
      this.selectedIds = new Array<string>();
    }
    const obj = this.loadingConList.filter((val, index) => {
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
    this.loadingConList.filter((val, index) => {
      if (val['isSelected'] === false) {
        flag = false;
        return;
      }
    });
    return flag;
  }

  // export 
  exportReport = () => {

    const param = {
      ids: this.selectedIds ? this.selectedIds : [],
      isFlag: this.paginationRequest.isFlag,
      status: this.paginationRequest.status,
      fromDate: this.paginationRequest.fromDate,
      toDate: this.paginationRequest.toDate,
      expectedDeliveryDate: this.paginationRequest.expectedDeliveryDate,
      searchByPoContainer: this.paginationRequest.searchByPoContainer
    }

    this.utilsService.exportReport(param, this.utilsService.serverVariableService.LOADING_EXPORT).subscribe((data: any) => {
      saveAs(new Blob([data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), 'Loading Container Sheet');
    });
  }

  //Search Marka
  filterItems = (searchTerm: string): void => {
    if (!searchTerm) {
      this.filteredItems = [];
    }
    if (!searchTerm) {
      this.filteredItems = [...this.associatedItems];
    }

    if(searchTerm) {
      searchTerm = searchTerm.toLowerCase().trim();
    }

    this.filteredItems = this.associatedItems.filter(item =>
      item.marka.toLowerCase().includes(searchTerm)
    );
  }

  // Delete Container History

  openDeleteConModal = (obj: POImportCHtoLoaded) => {
    this.importCHtoLoadedObj = Serialize(obj);
    this.deleteContainerModal.show();
  }

  ///

  disableIfNoItemOrEmpty = (): boolean => {
    if (!this.associatedItems || this.associatedItems.length === 0) {
      return true;
    }
    const isEmpty = this.totalCount?.loadedQty > 0
    return !isEmpty;
  }

  get shippingType(): string {
    const value = this.importDetailsForm.get('shipmentType').value
    return value ? value : null;
  }

  changeShipmentType = () => {
    this.importDetailsForm.get('cbmPrice').addValidators(Validators.compose([Validators.required]));
    // if (this.shippingType === this.enumForShippingType.DONE) {
    //   this.importDetailsForm.get('cbmPrice').clearValidators();
    // }
    this.importDetailsForm.get('cbmPrice').reset()
    this.importDetailsForm.get('cbmPrice').updateValueAndValidity()
  }
}
