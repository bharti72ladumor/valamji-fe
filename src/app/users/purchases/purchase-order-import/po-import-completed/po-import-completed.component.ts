import { Component, EventEmitter, inject, Input, OnInit, Output, SimpleChanges, ViewChild } from '@angular/core';
import { POImportItem } from '@modal/POImportItem';
import { POImportList } from '@modal/POImportList';
import { POImportPagination } from '@modal/request/POImportPagination';
import { UtilsService } from '@service/utils.service';
import { DaterangepickerDirective } from 'ngx-daterangepicker-material';

@Component({
  selector: 'app-po-import-completed',
  templateUrl: './po-import-completed.component.html',
  styleUrls: ['./po-import-completed.component.scss']
})
export class PoImportCompletedComponent implements OnInit {

  utilsService = inject(UtilsService);

  @ViewChild(DaterangepickerDirective) pickerDirective: DaterangepickerDirective;

  @Input ({ alias: 'poImportList', required: true }) poImportList: POImportList[];
  @Input ({ alias: 'dropdown', required: true }) dropdown: any;
  @Input ({ alias: 'paginationRequest', required: true }) paginationRequest: POImportPagination;
  @Input ({ alias: 'selectedTab', required: true }) selectedTab: string;
  @Input ({ alias: 'headerObj', required: true }) headerObj: any;
  @Input ({ alias: 'columnArr', required: true }) columnArr: any;
  @Input ({ alias: 'allHeaderArr', required: true }) allHeaderArr: any;

  @Output() onCollapse: EventEmitter<any> = new EventEmitter<any>();
  @Output() onCollapseChild: EventEmitter<any> = new EventEmitter<any>();
  @Output() getAllPOImports: EventEmitter<any> = new EventEmitter<any>();
  @Output() checkIfAllSelected: EventEmitter<any> = new EventEmitter<any>();
  @Output() saveCol: EventEmitter<any> = new EventEmitter<any>();
  @Output() onClear: EventEmitter<any> = new EventEmitter<any>();
  @Output() redirectToDetails: EventEmitter<any> = new EventEmitter<any>();
  @Output() redirectToContainerExpense: EventEmitter<any> = new EventEmitter<any>();

  constructor() { }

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
  onSearch = (event: any) => {
    this.paginationRequest.searchByPoContainer = (event.target.value ? event.target.value : null);
    this.getAllPOImports.emit();
  }

  onSearchMarka = (event: any) => {
    this.paginationRequest.searchText = (event.target.value ? event.target.value : null);
    this.getAllPOImports.emit();
  }

  //collapse
  toggleExpand(index: number): void {
    this.onCollapse.emit(index)
  }

  //Date Ranges
  open(): void {
    if (!this.pickerDirective.picker.isShown) {
      this.pickerDirective.open();
    } else this.pickerDirective.hide()
  }

  /// Date range clear
  onClearDate() {
    this.pickerDirective?.clear()
  }

  onChangeImporter() {
    this.getAllPOImports.emit();
  }

  onChangeActive() {
    this.getAllPOImports.emit();
  }

  redirectToExp = (id: number) => {
    this.redirectToDetails.emit()
    this.redirectToContainerExpense.emit(id);
  }


}
