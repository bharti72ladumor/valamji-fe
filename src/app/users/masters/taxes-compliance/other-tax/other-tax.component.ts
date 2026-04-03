import { Component, EventEmitter, Input, OnInit, Output, SimpleChanges } from '@angular/core';
import { TaxCompliance } from 'src/app/models/TaxCompliance';
import { PaginationData } from 'src/app/shared/constants/constant';
import { EnumForTaxCompliance } from 'src/app/shared/enums/EnumForTaxCompliance';
import { UtilsService } from 'src/app/shared/services/utils.service';

@Component({
  selector: 'app-other-tax',
  templateUrl: './other-tax.component.html',
  styleUrls: ['./other-tax.component.scss']
})
export class OtherTaxComponent implements OnInit {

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

  enumForTab = EnumForTaxCompliance
  enumForSortOrder = this.utilsService.enumForSortOrder;

  @Input({ alias: 'taxTH', required: true }) taxTH: any;
  @Input({ alias: 'selectedTab', required: true }) selectedTab: any;
  @Input({ alias: 'taxList', required: true }) taxList: TaxCompliance[];
  @Input({ alias: 'pagination', required: true }) pagination: PaginationData;
  @Input({ alias: 'selectedIds', required: true }) selectedIds: any[];
  @Input({ alias: 'paginationTax', required: true }) paginationTax: any;
  @Output() sort: EventEmitter<any> = new EventEmitter<any>();
  @Output() getTaxList: EventEmitter<any> = new EventEmitter<any>();
  @Output() openAddEditModal: EventEmitter<any> = new EventEmitter<any>();
  @Output() openDeleteTaxModal: EventEmitter<any> = new EventEmitter<any>();
  @Output() onSearch: EventEmitter<any> = new EventEmitter<any>();
  @Output() exportReport: EventEmitter<any> = new EventEmitter<any>();

  @Output() selectAll: EventEmitter<any> = new EventEmitter<any>();
  @Output() selectUnselect: EventEmitter<any> = new EventEmitter<any>();

  constructor(public utilsService: UtilsService) { }

  ngOnInit() {
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['taxList'] && changes['taxList'].currentValue) {
      this.pagination.flagForSelectAll = false;
    }
  }

  onSortTH(key) {
    this.sort.emit(key)
  }

  addPageSizeData(event) {
    this.pagination.pageNo = 1;
    this.pagination.pageSize = event;
    this.getTaxList.emit();
  }

  pageNumber(event) {
    this.pagination.pageNo = event
    this.getTaxList.emit();
  }

  onChangeActive() {
    this.pagination.pageNo = 1;
    // this.pagination.pageSize = '100';
    this.getTaxList.emit();
  }

  onEdit(obj: TaxCompliance, status: string) {
    this.openAddEditModal.emit({ item: obj, status: status })
  }

  onDelete(obj: TaxCompliance) {
    this.openDeleteTaxModal.emit({item: obj})
  }

  trackBy(index: number, item: TaxCompliance): number {
    return item.id;
  }

  // status 

  onChangeStatus(item: TaxCompliance, value, index) {

    this.utilsService.putMethodAPI(true, this.utilsService.serverVariableService.TAXES_COMP_STATUS_CHANGE + `${item.id}/${value}`, {}, '', (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response.data)) {
        this.taxList[index].isActive = value
      } else {
        this.taxList[index].isActive = !value
      }
      if(!this.paginationTax?.first && this.paginationTax?.last && this.paginationTax?.numberOfElements === 1 && this.pagination.activeFlag) {
        this.pagination.pageNo = this.pagination.pageNo - 1
      }
      this.getTaxList.emit()
    }, true);
  }

  selectAllEmit() {
    this.selectAll.emit();
  }

  selectUnselectEmit(id: number, index, value) {
    this.selectUnselect.emit({id: id, index: index, value: value})
  }
}
