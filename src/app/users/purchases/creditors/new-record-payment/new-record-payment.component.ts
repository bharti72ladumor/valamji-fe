import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-new-record-payment',
  templateUrl: './new-record-payment.component.html',
  styleUrls: ['./new-record-payment.component.css']
})
export class NewRecordPaymentComponent implements OnInit {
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
