import { Component, OnInit } from '@angular/core';
import { WarehouseService } from '../warehouse.service';
import { Serialize } from 'cerialize';
import { Validators } from '@angular/forms';
declare var window: any;

@Component({
  selector: 'app-warehouse-list',
  templateUrl: './warehouse-list.component.html',
  styleUrls: ['./warehouse-list.component.css']
})
export class WarehouseListComponent extends WarehouseService implements OnInit {

  Option = [
    { id: 1, name: 'Select' },
    { id: 2, name: 'Select 2' },
    { id: 3, name: 'Select 3' },
  ];

  selectedOption: number = 1;

  ngOnInit() {
    
    this.flagForPasswordHideShow = true;
    this.warehouseFormGroup();
    this.getAllWarehouse();
    this.passwordControl = this.fb.control(null, [Validators.required]);

    this.addNewWareHouse = new window.bootstrap.Modal(
      document.getElementById('addNewWareHouse')
    );

    this.markAsPrimaryModal = new window.bootstrap.Modal(
      document.getElementById('markAsPrimaryModal')
    );

    this.deleteWarehouseModal = new window.bootstrap.Modal(
      document.getElementById('deleteWarehouseModal')
    );

    document.getElementById('addNewWareHouse').addEventListener('shown.bs.modal', () => {
      document.getElementById('f').focus();
    });

    document.getElementById('addNewWareHouse').addEventListener('hidden.bs.modal', () => {
      this.showAddEditModal = false;
    });

  }

}
