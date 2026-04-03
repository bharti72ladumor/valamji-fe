import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-gst-invoices',
  templateUrl: './gst-invoices.component.html',
  styleUrls: ['./gst-invoices.component.css']
})
export class GstInvoicesComponent implements OnInit {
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
