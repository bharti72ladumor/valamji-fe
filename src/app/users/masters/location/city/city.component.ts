import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { LocationCountryCityState } from 'src/app/models/Location';
import { PaginationData } from 'src/app/shared/constants/constant';
import { EnumForLocation } from 'src/app/shared/enums/EnumForLocation.enum';
import { UtilsService } from 'src/app/shared/services/utils.service';

@Component({
  selector: 'app-city',
  templateUrl: './city.component.html',
  styleUrls: ['./city.component.scss']
})
export class CityComponent implements OnInit {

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

  enumForTab = EnumForLocation
  enumForSortOrder = this.utilsService.enumForSortOrder;

  listDropdown: any;

  @Input({ alias: 'locationTH', required: true }) locationTH: any;
  @Input({ alias: 'selectedTab', required: true }) selectedTab: any;
  @Input({ alias: 'locationListing', required: true }) locationListing: LocationCountryCityState[];
  @Input({ alias: 'pagination', required: true }) pagination: PaginationData;
  @Input({ alias: 'selectedIds', required: true }) selectedIds: any[];
  @Input({ alias: 'dropdown', required: true }) dropdown: any;
  @Input({ alias: 'paginationLoc', required: true }) paginationLoc: any;

  @Output() getCountryList: EventEmitter<any> = new EventEmitter<any>();
  @Output() selectAll: EventEmitter<any> = new EventEmitter<any>();
  @Output() selectUnselect: EventEmitter<any> = new EventEmitter<any>();
  @Output() sort: EventEmitter<any> = new EventEmitter<any>();
  @Output() onSearch: EventEmitter<any> = new EventEmitter<any>();
  @Output() openAddEditModal: EventEmitter<any> = new EventEmitter<any>();
  @Output() openDeleteModal: EventEmitter<any> = new EventEmitter<any>();
  @Output() exportReport: EventEmitter<any> = new EventEmitter<any>();

  constructor(public utilsService: UtilsService) { }

  ngOnInit() {
    this.getRequiredData()
  }

  addPageSizeData(event) {
    this.pagination.pageNo = 1;
    this.pagination.pageSize = event;
    this.getCountryList.emit();
  }

  pageNumber(event) {
    this.pagination.pageNo = event
    this.getCountryList.emit();
  }

  onSortTH(key) {
    this.sort.emit(key)
  }

  trackBy(index: number, item: LocationCountryCityState): number {
    return item.id;
  }

  onChangeActive() {
    this.pagination.pageNo = 1;
    // this.pagination.pageSize = '100';
    this.getCountryList.emit();
  }

  // status 

  onChangeStatus(item: LocationCountryCityState, value, index) {

    this.utilsService.putMethodAPI(true, this.utilsService.serverVariableService.CITY_STATUS + `${item.id}`, {}, '', (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response.data)) {
        this.locationListing[index].isActive = value
      } else {
        this.locationListing[index].isActive = !value
      }
      if(!this.paginationLoc?.first && this.paginationLoc?.last && this.paginationLoc?.numberOfElements === 1 && this.pagination.activeFlag) {
        this.pagination.pageNo = this.pagination.pageNo - 1
      }
      this.getCountryList.emit()
    }, true);
  }

  selectAllEmit() {
    this.selectAll.emit();
  }

  selectUnselectEmit(id: number, index, value) {
    this.selectUnselect.emit({id: id, index: index, value: value})
  }

  onEdit(obj: LocationCountryCityState, status: string) {
    this.openAddEditModal.emit({ item: obj, status: status })
  }

  onDelete(obj: LocationCountryCityState) {
    this.openDeleteModal.emit({item: obj})
  }

  onChangeCountry(flag: boolean) {
    if(flag) {
      this.getRequiredData();
    }
    this.getCountryList.emit();
  }

  getRequiredData() {

    this.listDropdown = null;
    this.pagination.state = null;

    const param = {
      countryIds: this.pagination.country ? [this.pagination.country] : [],
      stateIds: []
    }

    this.utilsService.postMethodAPI(false, this.utilsService.serverVariableService.COUNTRY_STATE_CITY_DROPDOWN, param, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.listDropdown = response;
        // this.listDropdown.country = this.listDropdown?.country ? this.utilsService.transformDropdownItems(this.listDropdown?.country) : [];
        // this.listDropdown.state = this.listDropdown?.state ? this.utilsService.transformDropdownItems(this.listDropdown?.state) : [];
        // this.listDropdown.city = this.listDropdown?.city ? this.utilsService.transformDropdownItems(this.listDropdown?.city) : [];
        // this.listDropdown.country = this.utilsService.filterIsActive(this.listDropdown?.country, null);
        // this.listDropdown.state = this.utilsService.filterIsActiveLV(this.listDropdown?.state, null);
      }
    })
  }

}
