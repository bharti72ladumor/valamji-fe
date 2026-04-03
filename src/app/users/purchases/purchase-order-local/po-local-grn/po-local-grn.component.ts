import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-po-local-grn',
  templateUrl: './po-local-grn.component.html',
  styleUrls: ['./po-local-grn.component.css']
})
export class PoLocalGrnComponent implements OnInit {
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
