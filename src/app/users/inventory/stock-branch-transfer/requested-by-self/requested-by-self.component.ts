import { Component, EventEmitter, inject, ViewChild } from '@angular/core';
import { SbtService } from '../sbt.service';
import { UtilsService } from '@service/utils.service';
import { DaterangepickerDirective } from 'ngx-daterangepicker-material';

@Component({
  selector: 'app-requested-by-self',
  templateUrl: './requested-by-self.component.html',
  styleUrls: ['./requested-by-self.component.scss']
})
export class RequestedBySelfComponent {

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

  getBranchData = (pIndex: number, index: number, branchId: number) => {
    const otherBranchDetails = this.sbtService.sbtList.get().at(pIndex).items.at(index)?.otherBranchDetails || [];
    const branchData = otherBranchDetails.find(
      x => x['branchId'] === branchId
    );

    return {
      currentStock: branchData?.['currentStock'] || 0,
      branchTransferAlert: branchData?.['branchTransferAlert']
    };
  };
}
