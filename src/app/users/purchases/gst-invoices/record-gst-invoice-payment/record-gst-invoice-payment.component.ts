import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-record-gst-invoice-payment',
  templateUrl: './record-gst-invoice-payment.component.html',
  styleUrls: ['./record-gst-invoice-payment.component.css']
})
export class RecordGstInvoicePaymentComponent implements OnInit {
  demo = [
    { id: 1, name: 'Option 1' },
    { id: 2, name: 'Option 2' },
    { id: 3, name: 'Option 3' },
  ];

  selectedDemo1: number = 1;
  constructor() { }

  ngOnInit() {
  }

}
