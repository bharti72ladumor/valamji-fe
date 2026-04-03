import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-add-new-damage-lost-item',
  templateUrl: './add-new-damage-lost-item.component.html',
  styleUrls: ['./add-new-damage-lost-item.component.css']
})
export class AddNewDamageLostItemComponent implements OnInit {
  Option = [
    { id: 1, name: 'Select' },
    { id: 2, name: 'Select 2' },
    { id: 3, name: 'Select 3' },
  ];

  demo = [
    { id: 1, name: 'Option 1' },
    { id: 2, name: 'Option 2' },
    { id: 3, name: 'Option 3' },
  ];

  selectedOption: number = 1;
  selectedDemo1: number = 1;

  constructor() { }

  ngOnInit() {
  }

}
