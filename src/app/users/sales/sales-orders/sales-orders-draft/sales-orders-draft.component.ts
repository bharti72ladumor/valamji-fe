import { Component, inject, OnInit, ViewChild } from '@angular/core';
import { UtilsService } from '@service/utils.service';
import { DaterangepickerDirective } from 'ngx-daterangepicker-material';
import { SalesOrderService } from '../sales-order.service';

@Component({
  selector: 'app-sales-orders-draft',
  templateUrl: './sales-orders-draft.component.html',
  styleUrls: ['./sales-orders-draft.component.scss']
})
export class SalesOrdersDraftComponent implements OnInit {

  @ViewChild(DaterangepickerDirective, { static: true }) pickerDirective: DaterangepickerDirective;

  salesOrderService = inject(SalesOrderService);
  utilsService = inject(UtilsService);
  constructor() { }

  ngOnInit(): void {
  }

  open(): void {
    if(!this.pickerDirective.picker.isShown) {
      this.pickerDirective.open();
    } else this.pickerDirective.hide()
  }
}
