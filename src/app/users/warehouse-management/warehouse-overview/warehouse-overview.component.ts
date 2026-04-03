import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { User } from 'src/app/models/User';
import { Warehouse } from 'src/app/models/Warehouse';
import { UtilsService } from 'src/app/shared/services/utils.service';

@Component({
  selector: 'app-warehouse-overview',
  templateUrl: './warehouse-overview.component.html',
  styleUrls: ['./warehouse-overview.component.css']
})
export class WarehouseOverviewComponent implements OnInit {

  @Input({ alias: 'warehouseDetails', required: true }) warehouseDetails: Warehouse;
  @Input({ alias: 'managerDetails', required: true }) managerDetails: User;
  @Input({ alias: 'warehouseEmp', required: true }) warehouseEmp: User[];
  @Input({ alias: 'warehouseEmpPage', required: true }) warehouseEmpPage: any;

  @Output() getAllWarehouseDetails: EventEmitter<any> = new EventEmitter<any>();
  @Output() openWarehouseEmpDelete: EventEmitter<any> = new EventEmitter<any>();

  constructor(public utilsService: UtilsService) { }

  ngOnInit() {
  }

  addPageSizeData(event) {
    this.warehouseEmpPage.pageNo = 1;
    this.warehouseEmpPage.pageSize = event;
    this.getAllWarehouseDetails.emit();
  }

  pageNumber(event) {
    this.warehouseEmpPage.pageNo = event
    this.getAllWarehouseDetails.emit();
  }

  openEmpDel(obj: User) {
    this.openWarehouseEmpDelete.emit(obj)
  }

}
