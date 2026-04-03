import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-new-debit-note',
  templateUrl: './new-debit-note.component.html',
  styleUrls: ['./new-debit-note.component.css']
})
export class NewDebitNoteComponent implements OnInit {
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
