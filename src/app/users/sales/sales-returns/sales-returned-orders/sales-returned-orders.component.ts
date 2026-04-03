import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-sales-returned-orders',
  templateUrl: './sales-returned-orders.component.html',
  styleUrls: ['./sales-returned-orders.component.css']
})
export class SalesReturnedOrdersComponent implements OnInit {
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
