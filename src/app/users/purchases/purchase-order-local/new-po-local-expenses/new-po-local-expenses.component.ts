import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-new-po-local-expenses',
  templateUrl: './new-po-local-expenses.component.html',
  styleUrls: ['./new-po-local-expenses.component.css']
})
export class NewPoLocalExpensesComponent implements OnInit {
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
