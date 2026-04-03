import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-po-local-in-transit',
  templateUrl: './po-local-in-transit.component.html',
  styleUrls: ['./po-local-in-transit.component.css']
})
export class PoLocalInTransitComponent implements OnInit {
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
