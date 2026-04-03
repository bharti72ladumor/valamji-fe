import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-new-rack-refill',
  templateUrl: './new-rack-refill.component.html',
  styleUrls: ['./new-rack-refill.component.css']
})
export class NewRackRefillComponent implements OnInit {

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
