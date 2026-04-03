import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-po-local-breach-qty',
  templateUrl: './po-local-breach-qty.component.html',
  styleUrls: ['./po-local-breach-qty.component.css']
})
export class PoLocalBreachQtyComponent implements OnInit {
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
