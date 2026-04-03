import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-new-stock-shifting',
  templateUrl: './new-stock-shifting.component.html',
  styleUrls: ['./new-stock-shifting.component.css']
})
export class NewStockShiftingComponent implements OnInit {


  Option = [
    { id: 1, name: 'Select' },
    { id: 2, name: 'Select 2' },
    { id: 3, name: 'Select 3' },
  ];

  demo = [
    { id: 1, name: 'Option 1' },
    { id: 2, name: 'Option 2' },
    { id: 3, name: 'Option 3' },
  ];

  selectedOption: number = 1;
  selectedDemo1: number = 1;

  constructor() { }

  ngOnInit() {
  }

}
