import { Component, OnInit, inject } from '@angular/core';
import { SbtService } from '../sbt.service';

@Component({
  selector: 'app-branch-stock',
  templateUrl: './branch-stock.component.html',
  styleUrls: ['./branch-stock.component.css']
})
export class BranchStockComponent implements OnInit {

  sbtService = inject(SbtService);

  constructor() { }

  ngOnInit() {
  }

}
