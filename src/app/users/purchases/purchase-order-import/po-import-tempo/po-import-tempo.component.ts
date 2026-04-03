import { Component, EventEmitter, Input, OnInit, Output, SimpleChanges, ViewChild } from '@angular/core';
import { DaterangepickerDirective } from 'ngx-daterangepicker-material';
import { POImportList } from 'src/app/models/POImportList';
import { POImportPagination } from 'src/app/models/request/POImportPagination';
import { EnumForTempoStatus } from 'src/app/shared/enums/EnumForTempoStatus.enum';
import { UtilsService } from 'src/app/shared/services/utils.service';

@Component({
  selector: 'app-po-import-tempo',
  templateUrl: './po-import-tempo.component.html',
  styleUrls: ['./po-import-tempo.component.scss']
})
export class PoImportTempoComponent implements OnInit {

  @ViewChild(DaterangepickerDirective) pickerDirective: DaterangepickerDirective;

  @Input({ alias: 'poImportList', required: true }) poImportList: POImportList[];
  @Input({ alias: 'selectedTab', required: true }) selectedTab: string;
  @Input({ alias: 'dropdown', required: true }) dropdown: any;
  @Input({ alias: 'paginationRequest', required: true }) paginationRequest: POImportPagination;

  @Output() getAllPOImports: EventEmitter<any> = new EventEmitter<any>();
  @Output() openTempoModal: EventEmitter<any> = new EventEmitter<any>();
  @Output() openTempoToCompleted: EventEmitter<any> = new EventEmitter<any>();
  @Output() openDeleteTempoModal: EventEmitter<any> = new EventEmitter<any>();
  @Output() redirectToDetails: EventEmitter<any> = new EventEmitter<any>();
  @Output() warningGRNStart: EventEmitter<any> = new EventEmitter<any>();
  @Output() redirectToTempoExpense: EventEmitter<any> = new EventEmitter<any>();

  @Output() onClear: EventEmitter<any> = new EventEmitter<any>();

  enumForTempoStatus = EnumForTempoStatus;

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
  
  // Open Add/Edit Tempo Modal
  openAddEditTempoModal = (obj: POImportList, status: string) => {
    this.openTempoModal.emit({obj: obj, status: status})
  }

  // Search 
  onSearch(event: any) {
    this.paginationRequest.searchText = (event.target.value ? event.target.value : null);
    this.getAllPOImports.emit();
  }

  //Date Ranges
  open(): void {
    if (!this.pickerDirective.picker.isShown) {
      this.pickerDirective.open();
    } else this.pickerDirective.hide()
  }

  //Tempo To Completed
  tempoToCompleteOpen(obj: POImportList) {
    this.openTempoToCompleted.emit(obj)
  }

  tempoDel(obj: POImportList) {
    this.openDeleteTempoModal.emit(obj)
  }

  // On Change Status
  onChangeStatus() {
    this.getAllPOImports.emit()
  }

  /// Date range clear
  onClearDate() {
    this.pickerDirective?.clear()
  }

  hasVisibleDropdownItems(item: POImportList): boolean {
    const status = item?.status?.value;
    const page = this.utilsService.enumForPage;

    return (
      (status !== this.enumForTempoStatus.COMPLETED && this.utilsService.checkPageAccess([page.ADD_TEMPO_EXP]) && item.isShowExpanse) ||
      (status === this.enumForTempoStatus.GRN_COMPLETED && this.utilsService.checkPageAccess([page.MARK_AS_COMPLETED_TEMPO])) ||
      (status === this.enumForTempoStatus.WAY_TO_SURAT && this.utilsService.checkPageAccess([page.DELETE_TEMPO]))
    );
  }

  onStartGRN = (obj: POImportList) => {
    this.warningGRNStart.emit(obj)
  }

  redirectToExp = (id: number) => {
    this.redirectToDetails.emit()
    this.redirectToTempoExpense.emit(id);
  }
}
