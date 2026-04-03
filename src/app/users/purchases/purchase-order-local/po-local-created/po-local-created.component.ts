import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-po-local-created',
  templateUrl: './po-local-created.component.html',
  styleUrls: ['./po-local-created.component.css']
})
export class PoLocalCreatedComponent implements OnInit {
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
