import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-payment-made',
  templateUrl: './payment-made.component.html',
  styleUrls: ['./payment-made.component.css']
})
export class PaymentMadeComponent implements OnInit {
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
