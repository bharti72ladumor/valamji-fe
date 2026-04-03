import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-users',
  templateUrl: './users.component.html',
  styleUrls: ['./users.component.css']
})
export class UsersComponent implements OnInit {

  constructor() { }

  ngOnInit() {
    document.documentElement.setAttribute('data-layout', 'vertical');
    document.documentElement.setAttribute('data-sidebar-size', 'lg');
  }

  ngOnDestroy(): void {
    document.documentElement.removeAttribute('data-layout');
    document.documentElement.removeAttribute('data-sidebar-size');
  }

}
