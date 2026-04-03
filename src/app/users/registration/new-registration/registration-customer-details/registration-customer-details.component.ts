import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { FormGroup, Validators } from '@angular/forms';
import { RegistrationCustomerDetails } from 'src/app/models/RegistrationCustomerDetails';
import { RegDropdown } from 'src/app/shared/constants/interface';
import { UtilsService } from 'src/app/shared/services/utils.service';

@Component({
  selector: 'app-registration-customer-details',
  templateUrl: './registration-customer-details.component.html',
  styleUrls: ['./registration-customer-details.component.css']
})
export class RegistrationCustomerDetailsComponent implements OnInit, OnChanges {

  @Input({ alias: 'obj', required: true }) obj: RegistrationCustomerDetails;
  @Input({ alias: 'regForm', required: true }) regForm: FormGroup;
  @Input({ alias: 'dropdown', required: true }) dropdown: RegDropdown;
  @Input({ alias: 'regId', required: true }) regId: number;
  @Input({ alias: 'showDaysReason', required: true }) showDaysReason: boolean;
  @Input({ alias: 'showCreditLimitReason', required: true }) showCreditLimitReason: boolean;

  @Output() onSelectAadharC: EventEmitter<any> = new EventEmitter<any>();
  @Output() onRemoveAadharC: EventEmitter<any> = new EventEmitter<any>();
  @Output() onSelectAttachmentsCus: EventEmitter<any> = new EventEmitter<any>();
  @Output() removeAttachmentCus: EventEmitter<any> = new EventEmitter<any>();

  statusYesNo = [
    { value: 1, label: 'Yes' },
    { value: 0, label: 'No' },
  ];

  constructor(public utilsService: UtilsService) { }

  ngOnInit() {}

  ngOnChanges(changes: SimpleChanges): void {

  }

  onSelectFile($event) {
    this.onSelectAadharC.emit($event)
  }

  removeFile() {
    this.onRemoveAadharC.emit();
  }

  onChangeBlockBlackList(type: boolean | number, key: string) {
    this.obj[key] = null;
    this.regForm.controls[key].reset();
    this.regForm.controls[key].clearValidators();
    if (type) {
      this.regForm.controls[key].setValidators([Validators.compose([Validators.required, Validators.pattern(this.utilsService.validationService.ONLY_SPACE_NOT_ALLOW)])]);
    }
    this.regForm.controls[key].updateValueAndValidity();

    if (this.obj.isBlocklist) {
      this.regForm.get('isActive').setValue(false)
      this.regForm.get('isActive').disable();
    }

    this.regForm.get('isActive').updateValueAndValidity();
  }

  openLink(link, newUpload: any) {
    const filePreview = link ? `${this.utilsService.imgPath}${link}` : null

    if (!this.utilsService.isEmptyObjectOrNullUndefined(newUpload)) {
      window.open(newUpload, "_blank");
      return;
    }

    if (!this.utilsService.isEmptyObjectOrNullUndefined(filePreview)) {
      window.open(filePreview, "_blank");
      return;
    }
  }

  onAddDocs($event) {
    this.onSelectAttachmentsCus.emit($event)
  }

  removeAttachment(i: number, file) {
    this.removeAttachmentCus.emit({i:i, file: file})
  }

  clearAssignUser() {
    this.obj.userId = null;
  }

  onCreditLimitChange() {
    if (this.obj.creditLimit && this.regId) {
      this.regForm.controls['creditReason'].addValidators(Validators.compose([Validators.required]));
    } else {
      this.regForm.controls['creditReason'].clearValidators();
    }
    if (this.obj.creditLimit && this.obj.creditLimit != this.obj.creditLimitT) {
      this.regForm.controls['creditReason'].reset();
    } else {
      this.obj.creditReason = this.obj.creditReasonT;
    }
    this.regForm.controls['creditReason'].updateValueAndValidity();
  }

  onDaysChange() {
    if (this.obj.days && this.regId) {
      this.regForm.controls['daysReason'].addValidators(Validators.compose([Validators.required]));
    } else {
      this.regForm.controls['daysReason'].clearValidators();
    }
    if (this.obj.days && this.obj.days != this.obj.daysT) {
      this.regForm.controls['daysReason'].reset();
    } else {
      this.obj.daysReason = this.obj.daysReasonT;
    }
    this.regForm.controls['daysReason'].updateValueAndValidity();
  }

  onSearch(event: any, type: string) {
    const searchTerm = event.term;
    let exactMatch = null;
    switch (type) {
      case 'r':
        exactMatch = this.dropdown.phoneRef.find(
          item => item.countryExtension === searchTerm
        );
        if (exactMatch) {
          this.obj.countryForPersonId = exactMatch.id;
        }
        break;
      case 'l':
        exactMatch = this.dropdown.phoneLedger.find(
          item => item.countryExtension === searchTerm
        );
        if (exactMatch) {
          this.obj.countryForLedgerId = exactMatch.id;
        }
        break;
      default:
        break;
    }
  }
}
