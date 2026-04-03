import { Component, EventEmitter, inject, Input, OnInit, Output } from '@angular/core';
import { Location } from '@angular/common';
import { Item } from 'src/app/models/Item';
import { StockDetails, StockDetailsList } from 'src/app/models/StockDetails';
import { UtilsService } from 'src/app/shared/services/utils.service';
import { saveAs } from 'file-saver';

@Component({
  selector: 'app-item-details-stock-details',
  templateUrl: './item-details-stock-details.component.html',
  styleUrls: ['./item-details-stock-details.component.scss']
})
export class ItemDetailsStockDetailsComponent implements OnInit {

  @Input({ alias: 'itemObjDetail', required: true }) itemObjDetail: Item;
  @Input({ alias: 'selectedTab', required: true }) selectedTab: string;
  @Input({ alias: 'itemId', required: true }) itemId: number;
  @Input({ alias: 'selectedItemIndex', required: true }) selectedItemIndex: number;
  @Input({ alias: 'isExpandedIDs', required: true }) isExpandedIDs: any[];
  @Input({ alias: 'searchText', required: true }) searchText: string;

  @Output() getItemDetails: EventEmitter<any> = new EventEmitter<any>();
  @Output() openStockDetailEditModal: EventEmitter<any> = new EventEmitter<any>();
  @Output() onSearchMarka: EventEmitter<any> = new EventEmitter<any>();

  utilsService = inject(UtilsService)

  constructor(private location: Location) { }

  ngOnInit(): void {
  }

  trackBy(index: number, name: StockDetails): number {
    return name.id;
  }

  trackByChild(index: number, name: StockDetailsList): number {
    return index;
  }

  openStockImageModal = (item: StockDetailsList) => {
    this.openStockDetailEditModal.emit(item);
  }

  // Expand collapse
  onCollapse(index: number) {
    this.itemObjDetail.stockDetails[index].isExpand = !this.itemObjDetail.stockDetails[index].isExpand;
  }

  getGrnGroupLink(grnGroupLinkId: number): string {
    const origin = window.location.origin;
    const baseHref = document.querySelector('base')?.getAttribute('href') || '/';
  
    // Ensure base does not end with a slash
    const base = baseHref.endsWith('/') ? baseHref.slice(0, -1) : baseHref;
  
    return `${origin}${base}/#/marka-image/${grnGroupLinkId}`;
  }  

  onCopy(grnGroupLinkId: number) {
    if(grnGroupLinkId){
      this.utilsService.toasterService.success('Copied To Clipboard', '', { positionClass: 'toast-top-right', closeButton: true, timeOut: 2000 });
    }
  }

  onSearch(event: any) {
    this.onSearchMarka.emit(event);
  }

  exportReport() {
    const param = {
      id: this.itemId ? this.itemId : null,
      searchByMarka: this.searchText ? this.searchText : null,
    }
    this.utilsService.exportReport(param, this.utilsService.serverVariableService.STOCK_DETAILS_EXPORT).subscribe((data: any) => {
      saveAs(new Blob([data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), 'Item Stock Details Sheet');
    });
  }

}
