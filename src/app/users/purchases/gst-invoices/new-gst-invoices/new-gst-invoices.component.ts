import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-new-gst-invoices',
  templateUrl: './new-gst-invoices.component.html',
  styleUrls: ['./new-gst-invoices.component.css']
})
export class NewGstInvoicesComponent implements OnInit {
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
