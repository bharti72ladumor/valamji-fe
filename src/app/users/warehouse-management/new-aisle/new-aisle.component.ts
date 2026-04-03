import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { Deserialize, Serialize } from 'cerialize';
import { Aisle } from 'src/app/models/Aisle';
import { UtilsService } from 'src/app/shared/services/utils.service';

@Component({
  selector: 'app-new-aisle',
  templateUrl: './new-aisle.component.html',
  styleUrls: ['./new-aisle.component.css']
})
export class NewAisleComponent implements OnInit {

  demo = [
    { id: 1, name: 'Option 1' },
    { id: 2, name: 'Option 2' },
    { id: 3, name: 'Option 3' },
  ];

  selectedDemo1: number = 1;

  warehouseId: number;
  aisleId: number;
  aisleObj = new Aisle()
  aisleFormGroup: FormGroup
  dropdown: any;

  constructor(public utilsService: UtilsService, private route: ActivatedRoute, private fb: FormBuilder) { }

  ngOnInit() {
    this.warehouseId = Number(this.route.snapshot.paramMap.get('id'));
    this.aisleObj.wareHouseId = Serialize(this.warehouseId)
    this.aisleObj.isActive = true;
    this.aisleForm();
    this.aisleId = Number(this.route.snapshot.paramMap.get('aisleId'));
    this.getWarehouseDetails();
    if(this.aisleId) {
      this.getAisleById();
    }

    //
    document.getElementById('f').focus();
  }

  aisleForm() {
    this.aisleFormGroup = this.fb.group({
      aisleName: ['', Validators.compose([Validators.required, Validators.pattern(this.utilsService.validationService.PATTERN_FOR_ALPHANUMERIC_WITH_SPECIAL_CHAR)])],
      wareHouseId: [null, Validators.required],
      additionalName: ['', Validators.compose([Validators.pattern(this.utilsService.validationService.PATTERN_FOR_ALPHANUMERIC_WITH_SPECIAL_CHAR)])],
      isActive: [true],
      markAsSales: [false],
    })
  }

  getWarehouseDetails() {

    const param = {
      wareHouseStatus: null
    }

    this.utilsService.postMethodAPI(false, this.utilsService.serverVariableService.WAREHOUSE_DETAILS, param, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.dropdown = response
        this.dropdown.warehouseList = response.warehouseList;
        this.dropdown.warehouseList = this.dropdown?.warehouseList ? this.utilsService.transformDropdownItems(this.dropdown?.warehouseList) : [];
        setTimeout(() => {
          this.dropdown.warehouseList = this.utilsService.filterIsActive((this.dropdown?.warehouseList || []), this.aisleObj.wareHouseId ? this.aisleObj.wareHouseId : null);
        }, 150);
      }
    })
  }

  onSaveAisle() {
    if (this.aisleFormGroup.invalid) {
      this.aisleFormGroup.markAllAsTouched();
      return;
    }

    let param = this.utilsService.trimObjectValues(Serialize(this.aisleObj));
    this.utilsService.postMethodAPI(true, this.utilsService.serverVariableService.AISLE_SAVE_EDIT_DELETE, param, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.utilsService.redirectTo('/users/warehouse-management/warehouse-details/' + this.warehouseId);
      }
    })
  }

  getAisleById() {
    this.utilsService.getMethodAPI(false, this.utilsService.serverVariableService.AISLE_GET_DATA_BY_ID + `?id=${this.aisleId}`, {}, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.aisleObj = response.aisle
        this.aisleObj.wareHouseId = response.wareHouseId;
      }
    })
  }

}
