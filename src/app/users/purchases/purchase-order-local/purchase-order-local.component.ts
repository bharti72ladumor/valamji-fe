import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-purchase-order-local',
  templateUrl: './purchase-order-local.component.html',
  styleUrls: ['./purchase-order-local.component.css']
})
export class PurchaseOrderLocalComponent implements OnInit {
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
