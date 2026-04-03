import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Serialize } from 'cerialize';
import { Warehouse } from 'src/app/models/Warehouse';
import { UtilsService } from 'src/app/shared/services/utils.service';

@Component({
  selector: 'app-warehouse-add-edit',
  templateUrl: './warehouse-add-edit.component.html',
  styleUrls: ['./warehouse-add-edit.component.css']
})
export class WarehouseAddEditComponent implements OnInit {

  @Input({ alias: 'warehouseForm', required: true }) warehouseForm: FormGroup;
  @Input({ alias: 'warehouseObj', required: true }) warehouseObj: Warehouse;
  @Input({ alias: 'dropdownsList', required: true }) dropdownsList: any;
  @Input({ alias: 'statusForModal', required: true }) statusForModal: string;
  @Input({ alias: 'addNewWareHouse', required: true }) addNewWareHouse: any;
  @Input({ alias: 'showAddEditModal', required: true }) showAddEditModal: boolean;
  @Input({ alias: 'isDetails', required: true }) isDetails: boolean;

  @Output() getAllWarehouse: EventEmitter<any> = new EventEmitter<any>();

  constructor(public utilsService: UtilsService) { }

  ngOnInit() { }

  onSaveWarehouse() {

    if (this.warehouseForm.invalid) {
      this.warehouseForm.markAllAsTouched();
      return;
    }

    this.warehouseObj.idOfBranch = this.utilsService.defaultBranch.id ? this.utilsService.defaultBranch.id : null

    let param = this.utilsService.trimObjectValues(Serialize(this.warehouseObj));
    this.utilsService.postMethodAPI(true, this.utilsService.serverVariableService.WAREHOUSE_SAVE_EDIT_DELETE, param, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.addNewWareHouse.hide();
        this.getAllWarehouse.emit();
      }
    })
  }


  //Country, CIty, State
  onChangeCountry() {
    this.dropdownsList.city = [];
    this.dropdownsList.state = [];
    this.warehouseObj.stateId = null;
    this.warehouseObj.cityId = null;
    this.getStates();
  }

  getStates() {
    if (!this.warehouseObj.countryId) {
      return;
    }
    this.dropdownsList.state = (this.dropdownsList.dropdown.states || []).filter(a => a.country?.id == this.warehouseObj.countryId);
  }

  onChangeState() {
    this.dropdownsList.city = [];
    this.warehouseObj.cityId = null;
    this.getCities();
  }

  getCities() {
    if (!this.warehouseObj.stateId) {
      return;
    }
    this.dropdownsList.city = (this.dropdownsList.dropdown.cities || []).filter(a => a.stateMaster?.id == this.warehouseObj.stateId);
  }

  //
  onClearManager() {
    this.warehouseObj.userId = null
  }


  //on change main warehouse
  onChangeMainWarehouse() {
    if(this.warehouseObj.isMainWarehouse) {
      this.warehouseObj.isActive = true;
      this.warehouseForm.controls['isActive'].disable();
      this.warehouseForm.controls['isActive'].updateValueAndValidity();
    }
    else {
      this.warehouseForm.controls['isActive'].enable();
      this.warehouseForm.controls['isActive'].updateValueAndValidity();
    }
  }
}
