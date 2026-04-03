import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-po-local-grn-list',
  templateUrl: './po-local-grn-list.component.html',
  styleUrls: ['./po-local-grn-list.component.css']
})
export class PoLocalGrnListComponent implements OnInit {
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
