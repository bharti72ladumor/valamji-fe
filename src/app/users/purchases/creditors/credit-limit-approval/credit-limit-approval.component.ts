import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-credit-limit-approval',
  templateUrl: './credit-limit-approval.component.html',
  styleUrls: ['./credit-limit-approval.component.css']
})
export class CreditLimitApprovalComponent implements OnInit {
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
