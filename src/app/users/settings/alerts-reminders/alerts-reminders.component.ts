import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-alerts-reminders',
  templateUrl: './alerts-reminders.component.html',
  styleUrls: ['./alerts-reminders.component.css']
})
export class AlertsRemindersComponent implements OnInit {
  
  demo = [
    { id: 1, name: 'Option 1' },
    { id: 2, name: 'Option 2' },
    { id: 3, name: 'Option 3' },
  ];

  selectedDemo1: number = 1;
  selectedDemo2: number = 1;

  constructor() { }

  ngOnInit() {
  }

}
