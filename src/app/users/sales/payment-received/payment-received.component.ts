import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-payment-received',
  templateUrl: './payment-received.component.html',
  styleUrls: ['./payment-received.component.css']
})
export class PaymentReceivedComponent implements OnInit {




  toggleExpand(): void {
    this.isExpanded = !this.isExpanded;
  }

  Customer = [
    { id: 1, name: 'Customer Name' },
    { id: 2, name: 'Customer Name 2' },
    { id: 3, name: 'Customer Name 3' },
  ];
  Option = [
    { id: 1, name: 'Option' },
    { id: 2, name: 'Option 2' },
    { id: 3, name: 'Option 3' },
  ];

  Payment = [
    { id: 1, name: 'Payment Type' },
    { id: 2, name: 'Payment Type 2' },
    { id: 3, name: 'Payment Type 3' },
  ];

  Status = [
    { id: 1, name: 'Bill Status' },
    { id: 2, name: 'Bill Status 2' },
    { id: 3, name: 'Bill Status 3' },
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

  selectedCustomer: number = 1;
  selectedOption: number = 1;
  selectedPayment: number = 1;
  selectedStatus: number = 1;
  selectedExport: number = 1;
  selectedPagination: number = 1;

  isExpanded: boolean = true;

  constructor() { }

  ngOnInit() {
  }

}
