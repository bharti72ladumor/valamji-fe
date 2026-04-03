import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormArray, FormGroup } from '@angular/forms';
import { Registration } from 'src/app/models/Registration';
import { RegistrationCP } from 'src/app/models/RegistrationContactPerson';
import { RegDropdown } from 'src/app/shared/constants/interface';
import { UtilsService } from 'src/app/shared/services/utils.service';

@Component({
  selector: 'app-registration-contact-person',
  templateUrl: './registration-contact-person.component.html',
  styleUrls: ['./registration-contact-person.component.css']
})
export class RegistrationContactPersonComponent implements OnInit {

  @Input({ alias: 'regObj', required: true }) regObj: Registration;
  @Input({ alias: 'regForm', required: true }) regForm: FormGroup;
  @Input({ alias: 'dropdown', required: true }) dropdown: RegDropdown;
  @Input({ alias: 'contactPersonList', required: true }) contactPersonList: RegistrationCP[];

  @Output() openRemoveCPModal: EventEmitter<any> = new EventEmitter<any>();
  @Output() addContactPerson: EventEmitter<any> = new EventEmitter<any>();

  constructor(public utilsService: UtilsService) { }

  ngOnInit() {
  }

  get contactPerson() {
    return (this.regForm.get('contactPerson') as FormArray);
  }

  openRemoveModal(index: number) {
    this.openRemoveCPModal.emit(index)
  }
}
