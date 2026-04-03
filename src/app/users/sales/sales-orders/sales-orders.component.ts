import { Component, effect, inject, OnDestroy, OnInit } from '@angular/core';
import { SalesOrderService } from './sales-order.service';

@Component({
  selector: 'app-sales-orders',
  templateUrl: './sales-orders.component.html',
  styleUrls: ['./sales-orders.component.scss'],
})
export class SalesOrdersComponent implements OnInit, OnDestroy {

  salesOrderService = inject(SalesOrderService);

  constructor() {
    effect(() => {
      const isInquiry = this.salesOrderService.selectedTab() === this.salesOrderService.enumForTabs.INQUIRY;
      const array = isInquiry ? this.salesOrderService.inquiryList.get() : this.salesOrderService.draftList.get();
      this.salesOrderService.expandCollapseIdsSave(isInquiry, array);
    });
  }
  
  ngOnInit(): void {
    this.salesOrderService.initPagination()
  }

  ngOnDestroy(): void {
    this.salesOrderService.destroy$.next();
    this.salesOrderService.destroy$.complete();
  }

}
