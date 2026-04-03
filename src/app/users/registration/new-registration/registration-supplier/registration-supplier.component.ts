import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Registration } from 'src/app/models/Registration';
import { RegistrationSupplierDetails } from 'src/app/models/RegistrationSupplierDetails';
import { RegDropdown } from 'src/app/shared/constants/interface';
import { UtilsService } from 'src/app/shared/services/utils.service';

@Component({
  selector: 'app-registration-supplier',
  templateUrl: './registration-supplier.component.html',
  styleUrls: ['./registration-supplier.component.css']
})
export class RegistrationSupplierComponent implements OnInit {

  @Input({ alias: 'obj', required: true }) obj: RegistrationSupplierDetails;
  @Input({ alias: 'regForm', required: true }) regForm: FormGroup;
  @Input({ alias: 'dropdown', required: true }) dropdown: RegDropdown;

  @Output() onSelectAadharS: EventEmitter<any> = new EventEmitter<any>();
  @Output() onRemoveAadharS: EventEmitter<any> = new EventEmitter<any>();

  constructor(public utilsService: UtilsService) { }

  ngOnInit() {
  }

  onSelectFile($event) {
    this.onSelectAadharS.emit($event)
  }

  removeAttachment(i: number, file) {
    this.onRemoveAadharS.emit({i:i, file: file})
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

}
