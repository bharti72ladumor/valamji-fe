import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormArray, FormGroup } from '@angular/forms';
import { Registration } from 'src/app/models/Registration';
import { RegistrationSA } from 'src/app/models/RegistrationShippingAdd';
import { RegDropdown } from 'src/app/shared/constants/interface';
import { UtilsService } from 'src/app/shared/services/utils.service';

@Component({
  selector: 'app-registration-shipping-address',
  templateUrl: './registration-shipping-address.component.html',
  styleUrls: ['./registration-shipping-address.component.css']
})
export class RegistrationShippingAddressComponent implements OnInit {

  demo = [
    { id: 1, name: 'Demo 1 ' },
    { id: 2, name: 'Demo 2 ' },
    { id: 3, name: 'Demo 3 ' },
    { id: 4, name: 'Demo 4 ' },
  ];

  selectedDemo: number = 1;

  @Input({ alias: 'regObj', required: true }) regObj: Registration;
  @Input({ alias: 'regForm', required: true }) regForm: FormGroup;
  @Input({ alias: 'dropdown', required: true }) dropdown: RegDropdown;
  @Input({ alias: 'shippingAddressRequestList', required: true }) shippingAddressRequestList: RegistrationSA[];

  @Output() openRemoveSAModal: EventEmitter<any> = new EventEmitter<any>();
  @Output() addShippingAddress: EventEmitter<any> = new EventEmitter<any>();

  constructor(public utilsService: UtilsService) { }

  ngOnInit() {
  }

  get shippingAddress() {
    return (this.regForm.get('shippingAddress') as FormArray);
  }

  openRemoveModal(index: number) {
    this.openRemoveSAModal.emit(index)
  }

  // Mark as primary
  onPrimaryChange(currentIndex: number) {
    this.shippingAddressRequestList.forEach((request, index) => {
      request.isDefault = (index === currentIndex);
    });
  }

  ///
  updateStateDropdown(countryId: number, index: number) {
    const availableStates = this.dropdown.State.filter(state => state.country.id === countryId);
    const stateControl = this.shippingAddress.at(index).get('stateId');
    stateControl?.setValue(null);
    this.shippingAddressRequestList[index].stateId = null;
    this.shippingAddressRequestList[index].stateList = availableStates;
  }

  updateCityDropdown(stateId: number, index: number) {
    const availableCities = this.dropdown.City.filter(city => city.state.id === stateId);
    const cityControl = this.shippingAddress.at(index).get('cityId');
    cityControl?.setValue(null);
    this.shippingAddressRequestList[index].cityId = null;
    this.shippingAddressRequestList[index].cityList = availableCities;
  }

  onCountryChange(index: number) {
    const selectedCountry = this.shippingAddress.at(index).get('countryId')?.value;
    this.updateStateDropdown(selectedCountry, index);
    this.shippingAddress.at(index).get('stateId').setValue(null)
    this.shippingAddress.at(index).get('cityId').setValue(null)
    this.shippingAddressRequestList[index].cityId = null;
    this.shippingAddressRequestList[index].stateId = null;
    this.shippingAddressRequestList[index].cityList = null;
    this.shippingAddress.updateValueAndValidity();
  }

  onStateChange(index: number) {
    const selectedState = this.shippingAddress.at(index).get('stateId')?.value;
    this.updateCityDropdown(selectedState, index);
  }

}
