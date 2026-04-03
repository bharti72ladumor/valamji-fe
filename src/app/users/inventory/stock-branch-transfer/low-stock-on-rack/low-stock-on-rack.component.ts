import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-low-stock-on-rack',
  templateUrl: './low-stock-on-rack.component.html',
  styleUrls: ['./low-stock-on-rack.component.css']
})
export class LowStockOnRackComponent implements OnInit {


  isExpanded: boolean = true;
  toggleExpand(): void {
    this.isExpanded = !this.isExpanded;
  }


  demo = [
    { id: 1, name: 'Option 1' },
    { id: 2, name: 'Option 2' },
    { id: 3, name: 'Option 3' },
  ];

  warehouse = [
    { id: 1, name: 'warehouse 1' },
    { id: 2, name: 'warehouse 2' },
    { id: 3, name: 'warehouse 3' },
  ];

  Item = [
    { id: 1, name: 'Item 1' },
    { id: 2, name: 'Item 2' },
    { id: 3, name: 'Item 3' },
  ];

  selectedItem: number = 1;
  selectedDemo1: number = 1;
  selectedWarehouse: number = 1;

  constructor() { }

  ngOnInit() {
  }

}
