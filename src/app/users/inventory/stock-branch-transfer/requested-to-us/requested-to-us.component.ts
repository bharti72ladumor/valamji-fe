import { Component, inject, ViewChild } from '@angular/core';
import { UtilsService } from '@service/utils.service';
import { DaterangepickerDirective } from 'ngx-daterangepicker-material';
import { SbtService } from '../sbt.service';

@Component({
  selector: 'app-requested-to-us',
  templateUrl: './requested-to-us.component.html',
  styleUrls: ['./requested-to-us.component.css']
})
export class RequestedToUsComponent {

  @ViewChild(DaterangepickerDirective, { static: true }) pickerDirective: DaterangepickerDirective;

  sbtService = inject(SbtService)
  utilsService = inject(UtilsService)

  open(): void {
    if (!this.pickerDirective.picker.isShown) {
      this.pickerDirective.open();
    } else this.pickerDirective.hide()
  }

  getWarehouseList(markaDataConverted: any): any[] {
    if (!markaDataConverted || !Array.isArray(markaDataConverted)) {
      return [];
    }
    return markaDataConverted.map((w: any) => ({
      label: w.warehouseName,
      value: w.warehouseId
    }));
  }
}
