import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-new-employee-fault',
  templateUrl: './new-employee-fault.component.html',
  styleUrls: ['./new-employee-fault.component.css']
})
export class NewEmployeeFaultComponent implements OnInit {

  
  Option = [
    { id: 1, name: 'Employee' },
    { id: 2, name: 'Employee 2' },
    { id: 3, name: 'Employee 3' },
  ];

  selectedOption: number = 1;


  constructor() { }

  ngOnInit() {
  }

}
