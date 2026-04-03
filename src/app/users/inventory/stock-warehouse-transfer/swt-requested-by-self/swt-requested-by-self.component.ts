import { Component, inject, OnInit, ViewChild } from '@angular/core';
import { StockWarehouseTransferService } from '../stock-warehouse-transfer.service';
import { UtilsService } from '@service/utils.service';
import { DaterangepickerDirective } from 'ngx-daterangepicker-material';

@Component({
  selector: 'app-swt-requested-by-self',
  templateUrl: './swt-requested-by-self.component.html',
  styleUrls: ['./swt-requested-by-self.component.scss']
})
export class SwtRequestedBySelfComponent implements OnInit {

  @ViewChild(DaterangepickerDirective, { static: true }) pickerDirective: DaterangepickerDirective;

  swtService = inject(StockWarehouseTransferService)
  utilsService = inject(UtilsService)

  ngOnInit(): void {
  }

  open(): void {
    if(!this.pickerDirective.picker.isShown) {
      this.pickerDirective.open();
    } else this.pickerDirective.hide()
  }

}
