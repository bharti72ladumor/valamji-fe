import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-catalog-list',
  templateUrl: './catalog-list.component.html',
  styleUrls: ['./catalog-list.component.css']
})
export class CatalogListComponent implements OnInit {

  demo = [
    { id: 1, name: 'Type' },
    { id: 2, name: 'Type 2' },
    { id: 3, name: 'Type 3' },
  ];

  demo2 = [
    { id: 1, name: 'Export' },
    { id: 2, name: 'Another action' },
    { id: 3, name: 'Something' },
  ];
  pagination = [
    { id: 1, name: '1' },
    { id: 2, name: '2' },
    { id: 3, name: '3' },
    { id: 3, name: '4' },
    { id: 3, name: '5' },
  ];

  selectedDemo1: number = 1;
  selectedDemo2: number = 1;
  selectedPagination: number = 1;

  constructor() { }

  ngOnInit() {
  }

}
