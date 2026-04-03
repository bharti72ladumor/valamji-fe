import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-stock-recalculation',
  templateUrl: './stock-recalculation.component.html',
  styleUrls: ['./stock-recalculation.component.css']
})
export class StockRecalculationComponent implements OnInit {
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
