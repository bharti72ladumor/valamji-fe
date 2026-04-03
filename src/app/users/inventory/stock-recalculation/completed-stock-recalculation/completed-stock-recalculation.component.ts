import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-completed-stock-recalculation',
  templateUrl: './completed-stock-recalculation.component.html',
  styleUrls: ['./completed-stock-recalculation.component.css']
})
export class CompletedStockRecalculationComponent implements OnInit {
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
