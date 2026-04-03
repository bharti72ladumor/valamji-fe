import { ChangeDetectionStrategy, Component, EventEmitter, Input, OnInit, output, Output, SimpleChanges, ViewChild } from '@angular/core';
import { DaterangepickerDirective } from 'ngx-daterangepicker-material';
import { POImportItem } from 'src/app/models/POImportItem';
import { POImportList, POImportsSub } from 'src/app/models/POImportList';
import { POImportPagination } from 'src/app/models/request/POImportPagination';
import { UtilsService } from 'src/app/shared/services/utils.service';

@Component({
  selector: 'app-po-import-created',
  templateUrl: './po-import-created.component.html',
  styleUrls: ['./po-import-created.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PoImportCreatedComponent implements OnInit {

  @ViewChild(DaterangepickerDirective) pickerDirective: DaterangepickerDirective;

  @Input({ alias: 'selectedTab', required: true }) selectedTab: string;
  @Input({ alias: 'headerObj', required: true }) headerObj: any;
  @Input({ alias: 'columnArr', required: true }) columnArr: any;
  @Input({ alias: 'allHeaderArr', required: true }) allHeaderArr: any;
  @Input({ alias: 'associatedItems', required: true }) associatedItems: any[];

  @Input({ alias: 'poImportList', required: true }) poImportList: POImportList[];
  @Input({ alias: 'dropdown', required: true }) dropdown: any;
  @Input({ alias: 'paginationRequest', required: true }) paginationRequest: POImportPagination;

  @Output() onCollapse: EventEmitter<any> = new EventEmitter<any>();
  @Output() onCollapseChild: EventEmitter<any> = new EventEmitter<any>();
  @Output() onDelete: EventEmitter<any> = new EventEmitter<any>();
  @Output() getAllPOImports: EventEmitter<any> = new EventEmitter<any>();
  @Output() checkIfAllSelected: EventEmitter<any> = new EventEmitter<any>();
  @Output() saveCol: EventEmitter<any> = new EventEmitter<any>();
  @Output() onSearchPO: EventEmitter<any> = new EventEmitter<any>();
  @Output() openPOtoMoveToDraftModal: EventEmitter<any> = new EventEmitter<any>();
  @Output() openPoToRecieveChina: EventEmitter<any> = new EventEmitter<any>();
  @Output() openItemDeleteModal: EventEmitter<any> = new EventEmitter<any>();
  @Output() openStatusChangeModal: EventEmitter<any> = new EventEmitter<any>();

  @Output() redirectToDetails: EventEmitter<any> = new EventEmitter<any>();
  @Output() onClear: EventEmitter<any> = new EventEmitter<any>();

  poPdfDownload = output<any>();
  Math = Math;

  Option = [
    { id: 1, name: 'Active' },
    { id: 2, name: 'Active 2' },
    { id: 3, name: 'Active 3' },
  ];
  selectedOption: number = 1;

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

  downloadPOPDF(id: number, supplier: string) {
    this.poPdfDownload.emit({id: id, supplier: supplier})
  }

  trackBy(index: number, name: POImportList): number {
    return name.id || index;
  }

  trackByChild(index: number, name: POImportItem): number {
    return name.id || index;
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

  //cust and supplier
  onChangeActive() {
    this.getAllPOImports.emit();
  }

  open(): void {
    if(!this.pickerDirective.picker.isShown) {
      this.pickerDirective.open();
    } else this.pickerDirective.hide()
  }

  // Delete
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

  //search
  onSearch(event) {
    this.paginationRequest.purchaseOrderSearch = (event.target.value ? event.target.value : null);
    this.getAllPOImports.emit();
  }

  onSearchPOItemComments(event: any) {
    this.paginationRequest.searchPurchaseComments = (event.target.value ? event.target.value : null);
    this.getAllPOImports.emit();
  }

  //Draft to PO
  openDraftToPO(item: POImportsSub) {
    this.openPOtoMoveToDraftModal.emit(item)
  }

  //PO -> RC China
  openPoToChina(item: POImportList, subItem: POImportsSub, isEdit: boolean) {
    this.openPoToRecieveChina.emit({item: item, subItem: subItem, isEdit: isEdit})
  }

  // PO Item Delete
  onItemDel(item: POImportItem, subItem: POImportsSub) {
    this.openItemDeleteModal.emit({item: item, subItem: subItem})
  }

  // Status Change
  onStatusOpen(item: POImportItem, poImportObj: POImportList) {
    this.openStatusChangeModal.emit({item: item, poImportObj: poImportObj})
  }

  /// Date range clear
  onClearDate() {
    this.pickerDirective?.clear()
  }
}
