import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { Serialize } from 'cerialize';
import { Racks } from 'src/app/models/Racks';
import { UtilsService } from 'src/app/shared/services/utils.service';

@Component({
  selector: 'app-new-rack',
  templateUrl: './new-rack.component.html',
  styleUrls: ['./new-rack.component.css']
})
export class NewRackComponent implements OnInit {
  demo = [
    { id: 1, name: 'Option 1' },
    { id: 2, name: 'Option 2' },
    { id: 3, name: 'Option 3' },
  ];

  selectedDemo1: number = 1;

  warehouseId: number;
  aisleId: number;
  rackId: number;
  rackObj = new Racks()
  rackFormGroup: FormGroup
  warehouseDropdown: any[] = [];
  aisleDropdown: any[] = []
  newAisleDropdown: any[] = []

  constructor(public utilsService: UtilsService, private route: ActivatedRoute, private fb: FormBuilder) { }

  ngOnInit() {
    this.warehouseId = Number(this.route.snapshot.paramMap.get('id'));
    this.rackObj.wareHouseId = Serialize(this.warehouseId)
    this.rackObj.isActive = true;
    this.aisleId = Number(this.route.snapshot.paramMap.get('aisleId'));
    this.rackId = Number(this.route.snapshot.paramMap.get('rackId'));

    this.rackForm();
    this.getRequiredData();
    this.rackObj.aislesId = Serialize(this.aisleId)

    document.getElementById('f').focus();
  }

  rackForm() {
    this.rackFormGroup = this.fb.group({
      rackName: ['', Validators.compose([Validators.required, Validators.pattern(this.utilsService.validationService.PATTERN_FOR_ALPHANUMERIC_WITH_SPECIAL_CHAR)])],
      aisleId: [null, Validators.required],
      wareHouseId: [null, Validators.required],
      additionalName: ['', Validators.compose([Validators.pattern(this.utilsService.validationService.PATTERN_FOR_ALPHANUMERIC_WITH_SPECIAL_CHAR)])],
      isActive: [true],
    })
  }

  getRequiredData() {

    let API = this.utilsService.serverVariableService.RACK_REQ_DATA + `?wareHouseId=${this.warehouseId}`
    if (this.rackId) {
      API = this.utilsService.serverVariableService.RACK_REQ_DATA + `?id=${this.rackId}&wareHouseId=${this.warehouseId}`
    }

    this.utilsService.postMethodAPI(false, API, {}, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.warehouseDropdown = response.warehouse;
        this.aisleDropdown = response.aisle;
        if (this.rackId) {
          this.rackObj = Serialize(response.rack);
          this.rackObj.aislesId = Serialize(this.aisleId)
          this.rackObj.wareHouseId = Serialize(this.warehouseId)
        }
      }
    })
  }

  
  onSaveRacks() {
    if (this.rackFormGroup.invalid) {
      this.rackFormGroup.markAllAsTouched();
      return;
    }

    let param = this.utilsService.trimObjectValues(Serialize(this.rackObj));
    this.utilsService.postMethodAPI(true, this.utilsService.serverVariableService.RACKS_SAVE_EDIT_DELETE, param, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.utilsService.redirectTo('/users/warehouse-management/warehouse-details/' + this.warehouseId);
      }
    })
  }

}
