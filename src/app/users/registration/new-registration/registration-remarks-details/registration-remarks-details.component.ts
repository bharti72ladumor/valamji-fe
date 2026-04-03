import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Registration } from 'src/app/models/Registration';
import { UtilsService } from 'src/app/shared/services/utils.service';

@Component({
  selector: 'app-registration-remarks-details',
  templateUrl: './registration-remarks-details.component.html',
  styleUrls: ['./registration-remarks-details.component.css']
})
export class RegistrationRemarksDetailsComponent implements OnInit {

  @Input({ alias: 'regObj', required: true }) regObj: Registration;
  @Input({ alias: 'regForm', required: true }) regForm: FormGroup;

  constructor(public utilsService: UtilsService) { }
  ngOnInit() {
  }

}
