import { Component, EventEmitter, Input, OnInit, Output, SimpleChanges, ViewChild } from '@angular/core';
import moment from 'moment';
import { DaterangepickerDirective } from 'ngx-daterangepicker-material';
import { POImportItem } from 'src/app/models/POImportItem';
import { POImportList, POImportsSub } from 'src/app/models/POImportList';
import { POImportPagination } from 'src/app/models/request/POImportPagination';
import { UtilsService } from 'src/app/shared/services/utils.service';

@Component({
  selector: 'app-po-import-loaded',
  templateUrl: './po-import-loaded.component.html',
  styleUrls: ['./po-import-loaded.component.scss']
})
export class PoImportLoadedComponent implements OnInit {

  @ViewChild(DaterangepickerDirective) pickerDirective: DaterangepickerDirective;

  Option = [
    { id: 1, name: 'Active' },
    { id: 2, name: 'Active 2' },
    { id: 3, name: 'Active 3' },
  ];

  demo = [
    { id: 1, name: 'Option 1' },
    { id: 2, name: 'Option 2' },
    { id: 3, name: 'Option 3' },
  ];

  selectedOption: number = 1;
  selectedDemo1: number = 1;

  enumForContainerStatus = this.utilsService.poImportStatus

  @Input({ alias: 'selectedTab', required: true }) selectedTab: string;
  @Input({ alias: 'headerObj', required: true }) headerObj: any;
  @Input({ alias: 'columnArr', required: true }) columnArr: any;
  @Input({ alias: 'allHeaderArr', required: true }) allHeaderArr: any;

  @Input({ alias: 'poImportList', required: true }) poImportList: POImportList[];
  @Input({ alias: 'dropdown', required: true }) dropdown: any;
  @Input({ alias: 'paginationRequest', required: true }) paginationRequest: POImportPagination;

  @Output() getAllPOImports: EventEmitter<any> = new EventEmitter<any>();
  @Output() checkIfAllSelected: EventEmitter<any> = new EventEmitter<any>();
  @Output() saveCol: EventEmitter<any> = new EventEmitter<any>();
  @Output() onCollapse: EventEmitter<any> = new EventEmitter<any>();
  @Output() openConfirmToReleased: EventEmitter<any> = new EventEmitter<any>();
  @Output() openLoadedContainerEdit: EventEmitter<any> = new EventEmitter<any>();
  @Output() openItemDeleteModal: EventEmitter<any> = new EventEmitter<any>();
  @Output() openStatusChangeModal: EventEmitter<any> = new EventEmitter<any>();
  @Output() redirectToContainerExpense: EventEmitter<any> = new EventEmitter<any>();

  @Output() redirectToDetails: EventEmitter<any> = new EventEmitter<any>();
  @Output() onClear: EventEmitter<any> = new EventEmitter<any>();

  @Output() downloadPacking: EventEmitter<any> = new EventEmitter<any>();

  constructor(public utilsService: UtilsService) { }

  ngOnInit(): void {
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['selectedTab'] && changes['selectedTab'].currentValue) {
      setTimeout(() => {
        this.pickerDirective?.clear();
        this.pickerDirective?.open(); 
        this.pickerDirective?.clear(); 
        this.pickerDirective?.hide();
      }, 0);
    }
  }

  //track By/ Toggle Expand
  trackBy(index: number, name: POImportList): number {
    return name.id;
  }

  trackByChild(index: number, name: POImportItem): number {
    return name.id;
  }

  //Pagination
  addPageSizeData(event) {
    this.paginationRequest.pageNo = 1;
    this.paginationRequest.pageSize = event;
    this.getAllPOImports.emit();
  }

  pageNumber(event) {
    this.paginationRequest.pageNo = event
    this.getAllPOImports.emit();
  }

  //Date Ranges
  open(): void {
    if (!this.pickerDirective.picker.isShown) {
      this.pickerDirective.open();
    } else this.pickerDirective.hide()
  }

  onChangeImporter() {
    this.getAllPOImports.emit();
  }

  onChangeDate = (type: string) => {
    switch (type) {
      case 'delivery':
        let date = moment(`${this.paginationRequest.temp_expectedDeliveryDate.year}-${this.paginationRequest.temp_expectedDeliveryDate.month}-
          ${this.paginationRequest.temp_expectedDeliveryDate.day}`
          , 'YYYY-MM-DD');
        this.paginationRequest.expectedDeliveryDate = date.format('YYYY-MM-DD');
        this.getAllPOImports.emit()
        break;
      case 'loaded':
        let dateA = moment(`${this.paginationRequest.temp_loadedDate.year}-${this.paginationRequest.temp_loadedDate.month}-
          ${this.paginationRequest.temp_loadedDate.day}`
          , 'YYYY-MM-DD');
        this.paginationRequest.loadedDate = dateA.format('YYYY-MM-DD');
        this.getAllPOImports.emit()
        break;
      default:
        break;
    }
  }

  //collapse
  toggleExpand(index: number): void {
    this.onCollapse.emit(index)
  }

  // LOADED -> RELEASE
  openModalLoadedToRelease(item: POImportList) {
    this.openConfirmToReleased.emit(item)
  }

  // LOADED EDIT CONTAINER
  openLoadedEditCon(item: POImportList) {
    this.openLoadedContainerEdit.emit(item)
  }

  // Search 
  onSearchMarka(event: any) {
    this.paginationRequest.searchText = (event.target.value ? event.target.value : null);
    this.getAllPOImports.emit();
  }

  /// Date range clear
  onClearDate() {
    this.pickerDirective?.clear()
  }

  // PO Item Delete
  onItemDel(item: POImportItem) {
    this.openItemDeleteModal.emit(item)
  }

  onPacking(id: number) {
    this.downloadPacking.emit(id)
  }

  // Status Change
  onStatusOpen(item: POImportItem, poImportObj: POImportList, selectedPOSub: POImportsSub) {
    this.openStatusChangeModal.emit({item: item, poImportObj: poImportObj, selectedPOSub: selectedPOSub})
  }

  redirectToExp = (id: number) => {
    this.redirectToDetails.emit()
    this.redirectToContainerExpense.emit(id);
  }
}
