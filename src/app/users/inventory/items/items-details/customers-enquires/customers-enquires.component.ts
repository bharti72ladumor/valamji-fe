import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-customers-enquires',
  templateUrl: './customers-enquires.component.html',
  styleUrls: ['./customers-enquires.component.scss']
})
export class CustomersEnquiresComponent implements OnInit {

  Option = [
    { id: 1, name: 'Select Category' },
    { id: 2, name: 'Select Category 2' },
    { id: 3, name: 'Select Category 3' },
  ];

  ItemGroup = [
    { id: 1, name: 'ItemGroup' },
    { id: 2, name: 'ItemGroup 2' },
    { id: 3, name: 'ItemGroup 3' },
  ];

  Active = [
    { id: 1, name: 'Active' },
    { id: 2, name: 'Active 2' },
    { id: 3, name: 'Active 3' },
  ];

  Export = [
    { id: 1, name: 'Export' },
    { id: 2, name: 'Export 2' },
    { id: 3, name: 'Export 3' },
  ];
  pagination = [
    { id: 1, name: '1' },
    { id: 2, name: '2' },
    { id: 3, name: '3' },
    { id: 3, name: '4' },
    { id: 3, name: '5' },
  ];

  selectedOption: number = 1;
  selectedItemGroup: number = 1;
  selectedActive: number = 1;
  selectedExport: number = 1;
  selectedPagination: number = 1;
  constructor() { }

  ngOnInit(): void {
  }

}
