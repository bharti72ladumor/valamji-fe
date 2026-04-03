import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { RegistrationOtherDetails } from 'src/app/models/RegistrationOtherDetails';
import { RegDropdown } from 'src/app/shared/constants/interface';
import { UtilsService } from 'src/app/shared/services/utils.service';

@Component({
  selector: 'app-registration-other-details',
  templateUrl: './registration-other-details.component.html',
  styleUrls: ['./registration-other-details.component.css']
})
export class RegistrationOtherDetailsComponent implements OnInit {

  @Input({ alias: 'obj', required: true }) obj: RegistrationOtherDetails;
  @Input({ alias: 'regForm', required: true }) regForm: FormGroup;
  @Input({ alias: 'dropdown', required: true }) dropdown: RegDropdown;

  constructor(public utilsService: UtilsService) { }

  ngOnInit() {
  }

  onClearPaymentTerms() {
    this.obj.paymentTermId = null;
  }

}
