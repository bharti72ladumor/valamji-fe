import { Component, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { Deserialize, Serialize } from 'cerialize';
import { ContactsBT, EmailBT, LandlineBT, TransportBranchSheet } from 'src/app/models/TransportBranchSheet';
import { statusYesNo } from 'src/app/shared/constants/constant';
import { UtilsService } from 'src/app/shared/services/utils.service';
declare var window: any;

@Component({
  selector: 'app-add-new-branch-transport',
  templateUrl: './add-new-branch-transport.component.html',
  styleUrls: ['./add-new-branch-transport.component.scss']
})
export class AddNewBranchTransportComponent implements OnInit {

  Phone = [
    { id: 1, name: '+91' },
    { id: 2, name: '+96' },
    { id: 3, name: '+93' },
  ];

  Option = [
    { id: 1, name: 'Select' },
    { id: 2, name: 'Select 2' },
    { id: 3, name: 'Select 3' },
  ];

  demo = [
    { id: 1, name: 'Option 1' },
    { id: 2, name: 'Option 2' },
    { id: 3, name: 'Option 3' },
  ];

  Online = [
    { id: 1, name: 'Online 1' },
    { id: 2, name: 'Online 2' },
  ];

  selectedPhone: number = 1;
  selectedOption: number = 1;
  selectedDemo1: number = 1;
  selectedOnline: number = 1;

  branchTransportGroupId: number;
  branchTransportForm: FormGroup;
  branchTransportObj = new TransportBranchSheet();
  bookingdeliveryDropdown = statusYesNo;

  selectedIndex: number;
  deleteContactModal: any;
  deletedArrayIds: any[] = [];

  constructor(public utilsService: UtilsService, private fb: FormBuilder, private route: ActivatedRoute) { }

  ngOnInit(): void {

    this.branchTransportGroup();

    this.branchTransportGroupId = Number(this.route.snapshot.paramMap.get('id'));
    if (this.branchTransportGroupId) {
      this.getBranchTransport();
    }

    this.deleteContactModal = new window.bootstrap.Modal(
      document.getElementById('deleteContactModal')
    );

    document.getElementById('f').focus();
  }

  getBranchTransport() {  
    this.utilsService.getMethodAPI(false, this.utilsService.serverVariableService.BRANCH_TRANSPORT_DATA_BY_ID + `?id=${this.branchTransportGroupId}`, {}, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.branchTransportObj = Deserialize(response, TransportBranchSheet);
        const fa = (this.branchTransportForm.get('contacts') as FormArray);
        this.branchTransportObj.contacts = this.branchTransportObj?.contacts.filter(v => v.name)
        if (this.utilsService.isEmptyObjectOrNullUndefined(this.branchTransportObj?.contacts.filter(v => v.name))) {
          this.addContact()
        } else {
          this.branchTransportObj.contacts.map(v => {
            fa.push(this.fb.group({
              name: [v?.name, Validators.compose([Validators.required, Validators.pattern(this.utilsService.validationService.PATTERN_FOR_ONLY_NUMBERS_NOT_ALLOW)])],
              mobileNo: [v?.mobileNo, Validators.compose([Validators.pattern(this.utilsService.validationService.PATTERN_FOR_PHONE_CODE)])],
            }));
          });
        }
        

        //email
        const emails = (this.branchTransportForm.get('emails') as FormArray);
        this.branchTransportObj.emails = this.branchTransportObj?.emails.filter(v => v.email)
        if (this.utilsService.isEmptyObjectOrNullUndefined(this.branchTransportObj?.emails.filter(v => v.email))) {
          this.addEmail()
        } else {
          this.branchTransportObj.emails?.map(v => {
            if(v.email) {
              emails.push(this.fb.group({
                email: [v?.email, Validators.compose([Validators.required, Validators.pattern(this.utilsService.validationService.PATTERN_FOR_EMAIL)])],
              }));
            }
          })
        }
        //landline
        const landlineNos = (this.branchTransportForm.get('landlineNos') as FormArray);
        this.branchTransportObj.landlineNos = this.branchTransportObj?.landlineNos.filter(v => v.landlineNo)
        if (this.utilsService.isEmptyObjectOrNullUndefined(this.branchTransportObj?.landlineNos.filter(v => v.landlineNo))) {
          this.addLandlineNo()
        }
        else {
          this.branchTransportObj.landlineNos?.map(v => {
            if (v.landlineNo) {
              landlineNos.push(this.fb.group({
                number: [v?.landlineNo, Validators.compose([Validators.pattern(this.utilsService.validationService.ONLY_SPACE_NOT_ALLOW)])],
              }));
            }
          })
        }
      }
    })
  }

  branchTransportGroup() {
    this.branchTransportForm = this.fb.group({
      branchCode: [null, Validators.compose([Validators.required])],
      address: [null, Validators.compose([Validators.required])],
      pinCode: [null, Validators.compose([Validators.required])],
      contacts: this.fb.array([]),
      emails: this.fb.array([]),
      landlineNos: this.fb.array([]),
      booking: [null, Validators.compose([Validators.required])],
      delivery: [null, Validators.compose([Validators.required])],
      location_link: [null],
      eway_req: [false, Validators.required],
      stamp_with_parcel: [false, Validators.required],
      status: [false, Validators.required]
    })
  }

  createContact(): FormGroup {
    return this.fb.group({
      name: [null, Validators.compose([Validators.required, Validators.pattern(this.utilsService.validationService.PATTERN_FOR_ONLY_NUMBERS_NOT_ALLOW)])],
      mobileNo: [null, Validators.compose([Validators.pattern(this.utilsService.validationService.PATTERN_FOR_PHONE_CODE)])],
    });
  }

  createEmail(): FormGroup {
    return this.fb.group({
      email: [null, Validators.compose([Validators.required, Validators.pattern(this.utilsService.validationService.PATTERN_FOR_EMAIL)])],
    });
  }

  createLandlineNo(): FormGroup {
    return this.fb.group({
      number: [null, Validators.compose([ Validators.pattern(this.utilsService.validationService.ONLY_SPACE_NOT_ALLOW)])],
    });
  }

  get contacts() {
    return this.branchTransportForm.get('contacts') as FormArray;
  }

  get emails() {
    return this.branchTransportForm.get('emails') as FormArray;
  }

  get landlineNos() {
    return this.branchTransportForm.get('landlineNos') as FormArray;
  }

  addContact() {
    this.contacts.push(this.createContact());
    this.branchTransportObj.contacts.push(Serialize(new ContactsBT))
  }

  addEmail() {
    this.emails.push(this.createEmail());
    this.branchTransportObj.emails.push(Serialize(new EmailBT))
  }

  addLandlineNo() {
    this.landlineNos.push(this.createLandlineNo());
    this.branchTransportObj.landlineNos.push(Serialize(new LandlineBT))
  }

  removeEmail(index: number) {
    if (this.emails.length > 1) {
      this.deletedArrayIds.push(this.branchTransportObj.emails[index].id)
      this.emails.removeAt(index);
      this.branchTransportObj.emails.splice(index, 1);
    }
  }
  

  removeLandlineNo(index: number) {
    if (this.landlineNos.length > 1) {
      this.deletedArrayIds.push(this.branchTransportObj.landlineNos[index].id)
      this.landlineNos.removeAt(index);
      this.branchTransportObj.landlineNos.splice(index, 1);
    }
  }

  // removeContacts(index: number) {
    // if (this.contacts.length > 1) {
    //   this.contacts.removeAt(index);
    // }
  // }

  openRemoveContacts(index: number) {
    this.selectedIndex = index;
    this.deleteContactModal.show();
  }

  removeContacts() {
    if (this.contacts.length > 1) {
      this.deletedArrayIds.push(this.branchTransportObj.contacts[this.selectedIndex].id)
      this.contacts.removeAt(this.selectedIndex);
      this.branchTransportObj.contacts.splice(this.selectedIndex, 1);
      this.deleteContactModal.hide();
    }
  }


  //save

  onSaveBranchTransport() {

    if (this.branchTransportForm.invalid) {
      this.branchTransportForm.markAllAsTouched();
      return;
    }

    this.branchTransportObj.emails.forEach(v => v.type = 'e')
    this.branchTransportObj.landlineNos.forEach(v => v.type = 'l')
    this.branchTransportObj.contacts.forEach(v => v.type = 'c')
    this.branchTransportObj.deleteId = [...this.deletedArrayIds]

    this.utilsService.postMethodAPI(true, this.utilsService.serverVariableService.BRANCH_TRANSPORT_SAVE_EDIT_DELETE, Serialize(this.branchTransportObj), (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.utilsService.redirectTo('/users/masters/transporter')
      }
    })
  }
}
