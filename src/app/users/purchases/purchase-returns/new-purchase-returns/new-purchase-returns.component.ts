import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-new-purchase-returns',
  templateUrl: './new-purchase-returns.component.html',
  styleUrls: ['./new-purchase-returns.component.css']
})
export class NewPurchaseReturnsComponent implements OnInit {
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
