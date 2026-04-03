import { Component, inject, ViewChild } from '@angular/core';
import { MismatchService } from '../mismatch.service';
import { UtilsService } from '@service/utils.service';
import { DaterangepickerDirective } from 'ngx-daterangepicker-material';

@Component({
  selector: 'app-mismatch-list',
  templateUrl: './mismatch-list.component.html',
  styleUrls: ['./mismatch-list.component.css']
})
export class MismatchListComponent {

  @ViewChild(DaterangepickerDirective, { static: true }) pickerDirective: DaterangepickerDirective;

  mismatchService = inject(MismatchService);
  utilsService = inject(UtilsService);

  open(): void {
    if (!this.pickerDirective.picker.isShown) {
      this.pickerDirective.open();
    } else this.pickerDirective.hide()
  }

}
