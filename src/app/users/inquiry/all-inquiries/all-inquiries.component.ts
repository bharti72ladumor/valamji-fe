import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-all-inquiries',
  templateUrl: './all-inquiries.component.html',
  styleUrls: ['./all-inquiries.component.css']
})
export class AllInquiriesComponent implements OnInit {


  isExpanded: boolean = true;
  toggleExpand(): void {
    this.isExpanded = !this.isExpanded;
  }


  demo = [
    { id: 1, name: 'Option 1' },
    { id: 2, name: 'Option 2' },
    { id: 3, name: 'Option 3' },
  ];

  Customer = [
    { id: 1, name: 'Customer 1' },
    { id: 2, name: 'Customer 2' },
    { id: 3, name: 'Customer 3' },
  ];

  selectedDemo1: number = 1;
  selectedCustomer: number = 1;

  constructor() { }

  ngOnInit() {
  }

}
