import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-creditors-list',
  templateUrl: './creditors-list.component.html',
  styleUrls: ['./creditors-list.component.css']
})
export class CreditorsListComponent implements OnInit {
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
