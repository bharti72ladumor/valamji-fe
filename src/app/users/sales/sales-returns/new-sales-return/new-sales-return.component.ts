import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-new-sales-return',
  templateUrl: './new-sales-return.component.html',
  styleUrls: ['./new-sales-return.component.css']
})
export class NewSalesReturnComponent implements OnInit {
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
