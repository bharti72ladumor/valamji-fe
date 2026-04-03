import { Component, OnInit } from '@angular/core';
import { UtilsService } from 'src/app/shared/services/utils.service';

@Component({
  selector: 'app-sub-code-master',
  templateUrl: './sub-code-master.component.html',
  styleUrls: ['./sub-code-master.component.scss']
})
export class SubCodeMasterComponent implements OnInit {

  demo = [
    { id: 1, name: 'Active' },
    { id: 2, name: 'Another action' },
    { id: 3, name: 'Something else here' },
  ];

  demo2 = [
    { id: 1, name: 'Export' },
    { id: 2, name: 'Another action' },
    { id: 3, name: 'Something' },
  ];
  pagination = [
    { id: 1, name: '1' },
    { id: 2, name: '2' },
    { id: 3, name: '3' },
    { id: 3, name: '4' },
    { id: 3, name: '5' },
  ];

  selectedDemo1: number = 1;
  selectedDemo2: number = 1;
  selectedPagination: number = 1;

  constructor(public utilsService: UtilsService) { }

  ngOnInit(): void {
  }

}
