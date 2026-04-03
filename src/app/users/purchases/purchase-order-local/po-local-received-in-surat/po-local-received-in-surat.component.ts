import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-po-local-received-in-surat',
  templateUrl: './po-local-received-in-surat.component.html',
  styleUrls: ['./po-local-received-in-surat.component.css']
})
export class PoLocalReceivedInSuratComponent implements OnInit {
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
