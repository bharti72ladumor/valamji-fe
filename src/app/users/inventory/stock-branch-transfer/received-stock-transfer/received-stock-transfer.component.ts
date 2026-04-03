import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-received-stock-transfer',
  templateUrl: './received-stock-transfer.component.html',
  styleUrls: ['./received-stock-transfer.component.css']
})
export class ReceivedStockTransferComponent implements OnInit {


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

  demo2 = [
    { id: 1, name: 'Export' },
    { id: 2, name: 'Another action' },
    { id: 3, name: 'Something' },
  ];

  selectedOption: number = 1;
  selectedDemo1: number = 1;
  selectedDemo2: number = 1;


  constructor() { }

  ngOnInit() {
  }

}
