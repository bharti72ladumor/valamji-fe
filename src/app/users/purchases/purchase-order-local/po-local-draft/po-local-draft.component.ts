import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-po-local-draft',
  templateUrl: './po-local-draft.component.html',
  styleUrls: ['./po-local-draft.component.css']
})
export class PoLocalDraftComponent implements OnInit {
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
