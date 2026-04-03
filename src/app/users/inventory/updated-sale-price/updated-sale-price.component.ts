import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-updated-sale-price',
  templateUrl: './updated-sale-price.component.html',
  styleUrls: ['./updated-sale-price.component.css']
})
export class UpdatedSalePriceComponent implements OnInit {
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
