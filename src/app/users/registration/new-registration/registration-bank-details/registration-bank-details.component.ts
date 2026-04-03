import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { RegistrationBankDetails } from 'src/app/models/RegistrationBankDetails';
import { RegDropdown } from 'src/app/shared/constants/interface';
import { UtilsService } from 'src/app/shared/services/utils.service';

@Component({
  selector: 'app-registration-bank-details',
  templateUrl: './registration-bank-details.component.html',
  styleUrls: ['./registration-bank-details.component.css']
})
export class RegistrationBankDetailsComponent implements OnInit {

  @Input({ alias: 'obj', required: true }) obj: RegistrationBankDetails;
  @Input({ alias: 'regForm', required: true }) regForm: FormGroup;
  @Input({ alias: 'dropdown', required: true }) dropdown: RegDropdown;

  constructor(public utilsService: UtilsService) { }

  ngOnInit() {
  }

}
