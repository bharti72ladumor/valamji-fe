import { Component, inject, OnInit, ViewChild } from '@angular/core';
import { UtilsService } from '@service/utils.service';
import { DaterangepickerDirective } from 'ngx-daterangepicker-material';
import { StockWarehouseTransferService } from '../stock-warehouse-transfer.service';

@Component({
  selector: 'app-swt-requested-by-us',
  templateUrl: './swt-requested-by-us.component.html',
  styleUrls: ['./swt-requested-by-us.component.scss']
})
export class SwtRequestedByUsComponent implements OnInit {

  @ViewChild(DaterangepickerDirective, { static: true }) pickerDirective: DaterangepickerDirective;

  swtService = inject(StockWarehouseTransferService)
  utilsService = inject(UtilsService)

  ngOnInit(): void {
  }

  open(): void {
    if (!this.pickerDirective.picker.isShown) {
      this.pickerDirective.open();
    } else this.pickerDirective.hide()
  }


}
