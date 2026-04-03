import { Component, OnInit, inject } from '@angular/core';
import { SbtService } from './sbt.service';

@Component({
  selector: 'app-stock-branch-transfer',
  templateUrl: './stock-branch-transfer.component.html',
  styleUrls: ['./stock-branch-transfer.component.css']
})
export class StockBranchTransferComponent implements OnInit {

  sbtService = inject(SbtService)

  ngOnInit(): void {
    this.sbtService.initPagination()
  }

  ngOnDestroy(): void {
    this.sbtService.destroy$.next();
    this.sbtService.destroy$.complete();
  }

}
