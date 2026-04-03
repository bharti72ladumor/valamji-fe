import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-new-purchase-order-local',
  templateUrl: './new-purchase-order-local.component.html',
  styleUrls: ['./new-purchase-order-local.component.css']
})
export class NewPurchaseOrderLocalComponent implements OnInit {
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
