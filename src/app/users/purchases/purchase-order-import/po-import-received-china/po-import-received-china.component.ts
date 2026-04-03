import { Component, EventEmitter, Input, OnInit, Output, SimpleChanges, ViewChild } from '@angular/core';
import { DaterangepickerDirective } from 'ngx-daterangepicker-material';
import { POImportItem } from 'src/app/models/POImportItem';
import { POImportList, POImportsSub } from 'src/app/models/POImportList';
import { POImportPagination } from 'src/app/models/request/POImportPagination';
import { UtilsService } from 'src/app/shared/services/utils.service';

@Component({
  selector: 'app-po-import-received-china',
  templateUrl: './po-import-received-china.component.html',
  styleUrls: ['./po-import-received-china.component.scss']
})
export class PoImportReceivedChinaComponent implements OnInit {

  @ViewChild(DaterangepickerDirective) pickerDirective: DaterangepickerDirective;

  @Input({ alias: 'selectedTab', required: true }) selectedTab: string;
  @Input({ alias: 'headerObj', required: true }) headerObj: any;
  @Input({ alias: 'columnArr', required: true }) columnArr: any;
  @Input({ alias: 'allHeaderArr', required: true }) allHeaderArr: any;

  @Input({ alias: 'poImportList', required: true }) poImportList: POImportList[];
  @Input({ alias: 'dropdown', required: true }) dropdown: any;
  @Input({ alias: 'paginationRequest', required: true }) paginationRequest: POImportPagination;

  @Output() onCollapse: EventEmitter<any> = new EventEmitter<any>();
  @Output() onCollapseChild: EventEmitter<any> = new EventEmitter<any>();
  @Output() getAllPOImports: EventEmitter<any> = new EventEmitter<any>();
  @Output() checkIfAllSelected: EventEmitter<any> = new EventEmitter<any>();
  @Output() saveCol: EventEmitter<any> = new EventEmitter<any>();
  @Output() onDelete: EventEmitter<any> = new EventEmitter<any>();
  @Output() openPoToRecieveChina: EventEmitter<any> = new EventEmitter<any>();
  @Output() openRecToLoaded: EventEmitter<any> = new EventEmitter<any>();
  @Output() openStatusChangeModal: EventEmitter<any> = new EventEmitter<any>();
  @Output() openItemDeleteModal: EventEmitter<any> = new EventEmitter<any>();
  @Output() downloadPacking: EventEmitter<any> = new EventEmitter<any>();

  @Output() redirectToDetails: EventEmitter<any> = new EventEmitter<any>();
  @Output() onClear: EventEmitter<any> = new EventEmitter<any>();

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

  trackBySubItem(index: number, name: POImportsSub): number {
    return name.id;
  }

  toggleExpand(index: number): void {
    this.onCollapse.emit(index)
  }

  toggleExpandChild(parent_index: number, i: number): void {
    this.onCollapseChild.emit({ parent_index: parent_index, i: i })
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

  //Search
  onSearchPOItemComments(event: any) {
    this.paginationRequest.searchPurchaseComments = (event.target.value ? event.target.value : null);
    this.getAllPOImports.emit();
  }

  onSearch(event: any) {
    this.paginationRequest.purchaseOrderSearch = (event.target.value ? event.target.value : null);
    this.getAllPOImports.emit();
  }

  // Delete
  openDeleteModal(item: POImportsSub) {
    this.onDelete.emit(item);
  }

  //cust and supplier
  onChangeActive() {
    this.getAllPOImports.emit();
  }

  //Date Ranges
  open(): void {
    if (!this.pickerDirective.picker.isShown) {
      this.pickerDirective.open();
    }
  }

  //PO -> RC China (Edit)
  openPoToChina(item: POImportList, subItem: POImportsSub, isEdit: boolean, child?: POImportItem) {
    this.openPoToRecieveChina.emit({item: item, subItem: subItem, isEdit: isEdit, child: child})
  }

  //RC -> Loaded (new)
  openRcToLoaded(item: POImportList, subItem: POImportsSub, isEdit: boolean) {
    this.openRecToLoaded.emit({ item: item, subItem: subItem, isEdit: isEdit })
  }

  // Status Change
  onStatusOpen(item: POImportItem, poImportObj: POImportList, selectedPOSub: POImportsSub) {
    this.openStatusChangeModal.emit({item: item, poImportObj: poImportObj, selectedPOSub: selectedPOSub})
  }

  /// Date range clear
  onClearDate() {
    this.pickerDirective?.clear()
  }

  // PO Item Delete
  onItemDel(item: POImportItem, subItem: POImportsSub) {
    this.openItemDeleteModal.emit({item: item, subItem: subItem})
  }

  onPacking(id: number) {
    this.downloadPacking.emit(id)
  }
}
