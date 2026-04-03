import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormArray, FormGroup, Validators } from '@angular/forms';
import { Registration } from 'src/app/models/Registration';
import { RegistrationGST } from 'src/app/models/RegistrationGST';
import { RegDropdown } from 'src/app/shared/constants/interface';
import { UtilsService } from 'src/app/shared/services/utils.service';

@Component({
  selector: 'app-registration-gst',
  templateUrl: './registration-gst.component.html',
  styleUrls: ['./registration-gst.component.css']
})
export class RegistrationGstComponent implements OnInit {

  @Input({ alias: 'regObj', required: true }) regObj: Registration;
  @Input({ alias: 'regForm', required: true }) regForm: FormGroup;
  @Input({ alias: 'dropdown', required: true }) dropdown: RegDropdown;
  @Input({ alias: 'gstList', required: true }) gstList: RegistrationGST[];
  @Input({ alias: 'regId', required: true }) regId: number;

  @Output() addGST: EventEmitter<any> = new EventEmitter<any>();
  @Output() addGstDetail: EventEmitter<any> = new EventEmitter<any>();
  @Output() openRemoveGSTModal: EventEmitter<any> = new EventEmitter<any>();
  @Output() openRemoveGSTDetailModal: EventEmitter<any> = new EventEmitter<any>();


  demo = [
    { id: 1, name: 'Demo 1 ' },
    { id: 2, name: 'Demo 2 ' },
    { id: 3, name: 'Demo 3 ' },
    { id: 4, name: 'Demo 4 ' },
  ];

  selectedDemo: number = 1;

  constructor(public utilsService: UtilsService) { }

  ngOnInit() {
  }

  getGSTList(i: number) {
    return this.regObj.gstList[i];
  }

  get gst() {
    return (this.regForm.get('gst') as FormArray);
  }

  getGstDetails(gstIndex: number): FormArray {
    const gstGroup = this.gst.at(gstIndex) as FormGroup;
    return gstGroup.get('gstDetails') as FormArray;
  }

  openRemoveModal(index: number) {
    this.openRemoveGSTModal.emit(index)
  }

  openRemoveDetailModal(gstIndex: number, index: number) {
    this.openRemoveGSTDetailModal.emit({ gstIndex: gstIndex, index: index })
  }

  addGSTItem() {
    this.addGST.emit();
  }

  addGSTDetail(index) {
    this.addGstDetail.emit(index)
  }

  // mark as default
  onDefaultChange(pindex: number, currentIndex: number) {
    this.gstList[pindex].gstDetails.forEach((request, index) => {
      request.isDefault = (index === currentIndex);
    });
  }

  // dropdowns country, state, city
  updateStateDropdown(countryId: number, index: number, gstIndex: number) {
    const availableStates = this.dropdown.State.filter(state => state.country.id === countryId);
    const stateControl = this.getGstDetails(gstIndex).at(index).get('stateId');
    stateControl?.setValue(null);
    this.gstList[gstIndex].gstDetails[index].stateId = null;
    this.gstList[gstIndex].gstDetails[index].stateDropdown = availableStates;
  }

  updateCityDropdown(stateId: number, index: number, gstIndex: number) {
    const availableCities = this.dropdown.City.filter(city => city.state.id === stateId);
    const cityControl = this.getGstDetails(gstIndex).at(index).get('cityId');
    cityControl?.setValue(null);
    this.gstList[gstIndex].gstDetails[index].cityId = null;
    this.gstList[gstIndex].gstDetails[index].cityDropdown = availableCities;
  }

  onCountryChange(index: number, gstIndex: number) {
    const selectedCountry = this.getGstDetails(gstIndex).at(index).get('countryId')?.value;
    this.updateStateDropdown(selectedCountry, index, gstIndex);
    this.getGstDetails(gstIndex).at(index).get('stateId').setValue(null)
    this.getGstDetails(gstIndex).at(index).get('cityId').setValue(null)
    this.gstList[gstIndex].gstDetails[index].cityId = null;
    this.gstList[gstIndex].gstDetails[index].stateId = null;
    this.gstList[gstIndex].gstDetails[index].cityDropdown = null;
    this.getGstDetails(gstIndex).updateValueAndValidity();
  }

  onStateChange(index: number, gstIndex: number) {
    const selectedState = this.getGstDetails(gstIndex).at(index).get('stateId')?.value;
    this.updateCityDropdown(selectedState, index, gstIndex);
  }

  //
  onChangeToDisable(gstIndex: number) {
    const gstGroup = this.gst.at(gstIndex) as FormGroup;
    if (!this.gstList[gstIndex].isActive && this.gstList[gstIndex].id) {
      gstGroup.get('reason').addValidators(Validators.required)
      gstGroup.get('reason').markAsTouched();
    }
    if (this.gstList[gstIndex].isActive && this.gstList[gstIndex].id) {
      gstGroup.get('reason').clearValidators()
    }
    gstGroup.get('reason').reset()
    gstGroup.get('reason').updateValueAndValidity()

    ///
    this.gstList[gstIndex].gstDetails = this.gstList[gstIndex].gstDetails.map(a => {a.isActive = this.gstList[gstIndex].isActive; return a;})
  }
}
