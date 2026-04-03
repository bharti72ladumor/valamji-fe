import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-registration-details-purchase-history',
  templateUrl: './registration-details-purchase-history.component.html',
  styleUrls: ['./registration-details-purchase-history.component.css']
})
export class RegistrationDetailsPurchaseHistoryComponent implements OnInit {


  Option = [
    { id: 1, name: 'Export' },
    { id: 2, name: 'Export 2' },
    { id: 3, name: 'Export 3' },
  ];
  Status = [
    { id: 1, name: 'Status' },
    { id: 2, name: 'Status 2' },
    { id: 3, name: 'Status 3' },
  ];
  Search = [
    { id: 1, name: 'Search by Item' },
    { id: 2, name: 'Search by Item 2' },
    { id: 3, name: 'Search by Item 3' },
  ];

  selectedOption: number = 1;
  selectedStatus: number = 1;
  selectedSearch: number = 1;

  constructor() { }

  ngOnInit() {
  }

}
