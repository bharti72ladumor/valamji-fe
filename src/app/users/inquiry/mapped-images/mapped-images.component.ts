import { Component, effect, inject, OnInit, ViewChild } from '@angular/core';
import { InquiryService } from '../inquiry.service';
import { DaterangepickerDirective } from 'ngx-daterangepicker-material';

@Component({
  selector: 'app-mapped-images',
  templateUrl: './mapped-images.component.html',
  styleUrls: ['./mapped-images.component.css']
})
export class MappedImagesComponent implements OnInit {

  @ViewChild(DaterangepickerDirective) pickerDirective: DaterangepickerDirective;
  inquiryService = inject(InquiryService);

  constructor() {
    effect(() => {
      this.inquiryService.expandCollapse()
    });
  }

  ngOnInit() {

  }

  // Date picker functions
  open = () => {
    if (!this.pickerDirective.picker.isShown) {
      this.pickerDirective.open();
    }
  }

}
