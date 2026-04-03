import { Component, inject, OnInit } from '@angular/core';
import { StockWarehouseTransferService } from './stock-warehouse-transfer.service';

@Component({
  selector: 'app-stock-warehouse-transfer',
  templateUrl: './stock-warehouse-transfer.component.html',
  styleUrls: ['./stock-warehouse-transfer.component.scss']
})
export class StockWarehouseTransferComponent implements OnInit {

  swtService = inject(StockWarehouseTransferService)

  ngOnInit(): void {
    this.swtService.initPagination()
  }

  ngOnDestroy(): void {
    this.swtService.destroy$.next();
    this.swtService.destroy$.complete();
  }

}
