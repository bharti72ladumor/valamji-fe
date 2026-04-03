import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-po-local-carton-mapping',
  templateUrl: './po-local-carton-mapping.component.html',
  styleUrls: ['./po-local-carton-mapping.component.css']
})
export class PoLocalCartonMappingComponent implements OnInit {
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
