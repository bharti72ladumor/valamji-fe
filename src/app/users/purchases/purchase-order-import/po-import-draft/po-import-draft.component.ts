import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges, ViewChild } from '@angular/core';
import { DaterangepickerDirective } from 'ngx-daterangepicker-material';
import { POImportItem } from 'src/app/models/POImportItem';
import { POImportList, POImportsSub } from 'src/app/models/POImportList';
import { POImportPagination } from 'src/app/models/request/POImportPagination';
import { UtilsService } from 'src/app/shared/services/utils.service';

@Component({
  selector: 'app-po-import-draft',
  templateUrl: './po-import-draft.component.html',
  styleUrls: ['./po-import-draft.component.scss']
})
export class PoImportDraftComponent implements OnInit, OnChanges {

  @ViewChild(DaterangepickerDirective, { static: true }) pickerDirective: DaterangepickerDirective;
  
  @Input({ alias: 'selectedTab', required: true }) selectedTab: string;
  @Input({ alias: 'headerObj', required: true }) headerObj: any;
  @Input({ alias: 'columnArr', required: true }) columnArr: any;
  @Input({ alias: 'allHeaderArr', required: true }) allHeaderArr: any;

  @Input({ alias: 'poImportList', required: true }) poImportList: POImportList[];
  @Input({ alias: 'dropdown', required: true }) dropdown: any;
  @Input({ alias: 'paginationRequest', required: true }) paginationRequest: POImportPagination;

  @Output() saveCol: EventEmitter<any> = new EventEmitter<any>();
  @Output() checkIfAllSelected: EventEmitter<any> = new EventEmitter<any>();
  @Output() onCollapse: EventEmitter<any> = new EventEmitter<any>();
  @Output() onCollapseChild: EventEmitter<any> = new EventEmitter<any>();
  @Output() getAllPOImports: EventEmitter<any> = new EventEmitter<any>();
  @Output() onDelete: EventEmitter<any> = new EventEmitter<any>();
  @Output() redirectToDetails: EventEmitter<any> = new EventEmitter<any>();
  @Output() openItemDeleteModal: EventEmitter<any> = new EventEmitter<any>();

  @Output() onClear: EventEmitter<any> = new EventEmitter<any>();

  Math = Math;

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
    this.onCollapseChild.emit({parent_index: parent_index, i: i})
  }

  open(): void {
    if(!this.pickerDirective.picker.isShown) {
      this.pickerDirective.open();
    } else this.pickerDirective.hide()
  }

  onChangeActive() {
    this.getAllPOImports.emit();
  }

  //open delete
  openDeleteModal(item: POImportsSub) {
    this.onDelete.emit(item);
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
  onSearch(event: any) {
    this.paginationRequest.purchaseOrderSearch = (event.target.value ? event.target.value : null);
    this.getAllPOImports.emit();
  }

  onSearchPOItemComments(event: any) {
    this.paginationRequest.searchPurchaseComments = (event.target.value ? event.target.value : null);
    this.getAllPOImports.emit();
  }

  // PO Item Delete
  onItemDel(item: POImportItem, subItem: POImportsSub) {
    this.openItemDeleteModal.emit({item: item, subItem: subItem})
  }

  /// Date range clear
  onClearDate() {
    this.pickerDirective?.clear()
  }

}
