import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { InquiryService } from './inquiry.service';

@Component({
  selector: 'app-inquiry',
  templateUrl: './inquiry.component.html',
  styleUrls: ['./inquiry.component.css']
})
export class InquiryComponent implements OnInit, OnDestroy {

  inquiryService = inject(InquiryService);

  constructor() {
    this.inquiryService.initForm();
  }

  ngOnInit(): void {
    this.inquiryService.initPagination();
    this.inquiryService.onChangeTab(this.inquiryService.enumForTab.IMAGE_INQUIRES);
  }

  ngOnDestroy(): void {
    this.inquiryService.destroy$.next();
    this.inquiryService.destroy$.complete();
  }

}
