import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-associated-items',
  templateUrl: './associated-items.component.html',
  styleUrls: ['./associated-items.component.css']
})
export class AssociatedItemsComponent implements OnInit {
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
