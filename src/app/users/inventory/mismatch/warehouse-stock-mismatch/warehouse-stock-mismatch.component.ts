import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-warehouse-stock-mismatch',
  templateUrl: './warehouse-stock-mismatch.component.html',
  styleUrls: ['./warehouse-stock-mismatch.component.css']
})
export class WarehouseStockMismatchComponent implements OnInit {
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
