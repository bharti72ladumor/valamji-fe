import { DatePipe } from '@angular/common';
import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { NgbCalendar, NgbDate } from '@ng-bootstrap/ng-bootstrap';
import { Deserialize, Serialize } from 'cerialize';
import { BankGroup } from 'src/app/models/BankGroup';
import { BankList } from 'src/app/models/BankLink';
import { UtilsService } from 'src/app/shared/services/utils.service';
declare var window: any;

@Component({
  selector: 'app-new-bank-group',
  templateUrl: './new-bank-group.component.html',
  styleUrls: ['./new-bank-group.component.scss']
})
export class NewBankGroupComponent implements OnInit {

  @ViewChild('qrFileInput') qrFileInput: ElementRef;
  @ViewChild('sigFileInput') sigFileInput: ElementRef;

  bankGroupId: number;
  bankDetailsForm: FormGroup;
  bankGroupObj = new BankGroup();

  deleteLinkedBank: any;
  selectedIndex: number;

  fromDate: NgbDate | null = null;
  toDate: NgbDate | null = null;

  constructor(public utilsService: UtilsService, private fb: FormBuilder, private route: ActivatedRoute, private calendar: NgbCalendar) { }

  ngOnInit() {

    document.getElementById('f').focus();

    this.deleteLinkedBank = new window.bootstrap.Modal(
      document.getElementById('deleteLinkedBank')
    );

    this.bankGroupObj.isActive = true;
    this.bankGroupId = Number(this.route.snapshot.paramMap.get('id'));
    
    this.bankDetailsForm = this.fb.group({
      name: ['', Validators.compose([Validators.required])],
      gstNo: ['', Validators.compose([Validators.required, Validators.pattern(this.utilsService.validationService.PATTERN_FOR_ALPHABATES_AND_DIGIT)])],
      openingBalance: [''],
      date: ['', Validators.compose([Validators.required])],
      note: [''],
      status: [true, Validators.compose([Validators.required])],
      accountInfo: this.fb.array([])
    });

    if (this.bankGroupId) {
      this.getBankGroupDetails();
      this.bankDetailsForm.get('date').disable();
      this.bankDetailsForm.get('date').updateValueAndValidity();
    }

  }

  get accountInfo() {
    return (this.bankDetailsForm.get('accountInfo') as FormArray);
  }

  getBankGroupDetails() {
    this.utilsService.getMethodAPI(false, this.utilsService.serverVariableService.BANKGROUP_DATA_BY_ID + `?bankGroupId=${this.bankGroupId}`, {}, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.bankGroupObj = Deserialize(response, BankGroup);
        this.bankGroupObj.bankLinkRequests = this.bankGroupObj.bankLinkRequests.map(a => Deserialize(a, BankList))

        let date = new Date(this.bankGroupObj.date)
        this.bankGroupObj.temp_date = {
          year: date.getFullYear(),
          month: date.getMonth() + 1,
          day: date.getDate()
        }

        const fa = (this.bankDetailsForm.get('accountInfo') as FormArray);
        this.bankGroupObj.bankLinkRequests.map(v => {
          fa.push(this.fb.group({
            bankName: [v.bankLinkName, Validators.compose([Validators.required, Validators.pattern(this.utilsService.validationService.PATTERN_FOR_ALPHABATES_NUMBER_AND_SPACE)])],
            accountHolderName: [v.accountHolderName, Validators.compose([Validators.required, Validators.pattern(this.utilsService.validationService.PATTERN_FOR_ALPHANUMERIC_WITH_SPECIAL_CHAR)])],
            accountNo: [v.accountNo, Validators.compose([Validators.required])],
            ifscCode: [v.ifscCode, Validators.compose([Validators.required])],
            qrImage: [v.qrImage],
            signatureImage: [v.signatureImage],
            termsAndConditions: [v.termAndCondition],
            status: [v.isActive],
            markAsPrimary: [v.isPrimary]
          }));
        })
      }
    })
  }

  linkedBankGroup(): FormGroup {
    return this.fb.group({
      bankName: ['', Validators.compose([Validators.required, Validators.pattern(this.utilsService.validationService.PATTERN_FOR_ALPHABATES_NUMBER_AND_SPACE)])],
      accountHolderName: ['', Validators.compose([Validators.required, Validators.pattern(this.utilsService.validationService.PATTERN_FOR_ALPHANUMERIC_WITH_SPECIAL_CHAR)])],
      accountNo: ['', Validators.compose([Validators.required])],
      ifscCode: ['', Validators.compose([Validators.required])],
      qrImage: [null],
      signatureImage: [null],
      termsAndConditions: [''],
      status: [false],
      markAsPrimary: [false]
    });
  }

  addAccount() {
    const accountArray = this.bankDetailsForm.get('accountInfo') as FormArray;
    accountArray.push(this.linkedBankGroup());
    const obj = new BankList()
    this.bankGroupObj.bankLinkRequests.push(Serialize(obj))
  }

  openRemoveModal(index: number) {
    this.selectedIndex = index;
    this.deleteLinkedBank.show();
  }

  removeAccount() {
    const accountArray = this.bankDetailsForm.get('accountInfo') as FormArray;
    accountArray.removeAt(this.selectedIndex);
    this.bankGroupObj.bankLinkRequests.splice(this.selectedIndex, 1);
    this.deleteLinkedBank.hide();
  }

  openLink(link) {
    const filePreview = `${this.utilsService.imgPath}${link}`
    if (filePreview) {
      if (link) {
        window.open(filePreview, "_blank");
      }
    }
  }

  // on Save

  onSaveLinkedBankGroup() {

    const formData = new FormData();
    if (this.bankDetailsForm.invalid) {
      this.bankDetailsForm.markAllAsTouched();
      return;
    }

    const getFileName = (url) => url?.split('/').pop();

    const noQR = this.bankGroupObj.bankLinkRequests.some(v => !v.qrImage)
    const noSIG = this.bankGroupObj.bankLinkRequests.some(v => !v.signatureImage)
    const noMarkAsPrimary = this.bankGroupObj.bankLinkRequests.every(v => !v.isPrimary)

    if (this.bankGroupObj.bankLinkRequests.length === 0) {
      this.utilsService.toasterService.error('Minimum one bank is required to save bank group.', '', {
        positionClass: 'toast-top-right',
        closeButton: true,
        timeOut: 10000
      });
      return;
    }

    if (noMarkAsPrimary) {
      this.utilsService.toasterService.error('Atleast One Bank should be Marked As Primary', '', {
        positionClass: 'toast-top-right',
        closeButton: true,
        timeOut: 10000
      });
      return;
    }

    if (noSIG) {
      this.utilsService.toasterService.error('Missing Signature File for linked Banks', '', {
        positionClass: 'toast-top-right',
        closeButton: true,
        timeOut: 10000
      });
      return;
    }

    if (noQR) {
      this.utilsService.toasterService.error('Missing Payment QR for linked Banks', '', {
        positionClass: 'toast-top-right',
        closeButton: true,
        timeOut: 10000
      });
      return;
    }

    let fileRes = {}
    this.bankGroupObj.bankLinkRequests.map(v => {
      if (v.qrFile) {
        fileRes[v.accountNo] = v.qrFile.name;
        formData.set('fileQr', JSON.stringify(fileRes));
        formData.append('qrCode', v.qrFile);
        // v.qrImage = null;
      }
      else {
        fileRes[v.accountNo] = getFileName(v.qrImageOrg);
        formData.set('fileQr', JSON.stringify(fileRes));
      }
    })

    let sigFile = {}
    this.bankGroupObj.bankLinkRequests.map(v => {
      if (v.sigFile) {
        sigFile[v.accountNo] = v.sigFile.name;
        formData.set('fileSignature', JSON.stringify(sigFile));
        formData.append('signature', v.sigFile);
        // v.signatureImage = null;
      }
      else {
        sigFile[v.accountNo] = getFileName(v.signatureImageOrg);
        formData.set('fileSignature', JSON.stringify(sigFile));
      }
    })

    let date = new Date(this.bankGroupObj.temp_date.year, this.bankGroupObj.temp_date.month - 1, this.bankGroupObj.temp_date.day)
    this.bankGroupObj.date = new DatePipe('en-US').transform(date, 'yyyy-MM-dd HH:mm:ss')

    formData.set('bankGroupInfo', JSON.stringify(Serialize(this.bankGroupObj)));

    this.utilsService.postMethodAPI(true, this.utilsService.serverVariableService.BANKGROUP_SAVE_EDIT_DELETE, formData, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.utilsService.redirectTo('/users/masters/bank-group/')
      }
    })
  }

  // File upload 

  onFileChange(event: any, index: number, type: string): void {
    const file = event.target.files[0];

    if (file) {
      const reader = new FileReader();
      const max_file_size = 5242880;
      reader.readAsDataURL(event.target.files[0]);
      const ext = file.name.substr(file.name.lastIndexOf('.') + 1);
      const ext1 = (ext).toLowerCase();

      if (ext1 === 'jpeg' || ext1 === 'png' || ext1 === 'jpg' || ext1 === 'jfif') {
        if (max_file_size < file.size) {
          this.utilsService.toasterService.error(this.utilsService.validationService.IMAGE_MAX_FILE_SIZE)
        } else {
          if (type === 'qrImage') {
            this.bankGroupObj.bankLinkRequests[index].qrFile = file;
            this.bankGroupObj.bankLinkRequests[index].qrImage = URL.createObjectURL(file);
          } else if (type === 'signatureImage') {
            this.bankGroupObj.bankLinkRequests[index].sigFile = file;
            this.bankGroupObj.bankLinkRequests[index].signatureImage = URL.createObjectURL(file);
          }
        }
      }
      else {
        this.utilsService.toasterService.error(this.utilsService.validationService.IMAGE_INVALID_EXTENSION)
      }
    }
    if (type === 'qrImage') {
      this.qrFileInput.nativeElement.value = '';
    } else if (type === 'signatureImage') {
      this.sigFileInput.nativeElement.value = '';
    }
  }

  // Mark as primary
  onPrimaryChange(currentIndex: number) {
    this.bankGroupObj.bankLinkRequests.forEach((request, index) => {
      request.isPrimary = (index === currentIndex);
    });
  }
  

  ///
  onDateSelection(date: NgbDate | any) {
    if (!this.fromDate && !this.toDate) {
      this.fromDate = date;
    } else if (this.fromDate && !this.toDate && date.after(this.fromDate)) {
      this.toDate = date;
    } else {
      this.toDate = null;
      this.fromDate = date;
    }
  }

  isInRange(date: NgbDate): boolean {
    return (
      this.fromDate &&
      this.toDate &&
      date.after(this.fromDate) &&
      date.before(this.toDate)
    );
  }

  isFilled(date: NgbDate): boolean {
    return (
      (this.fromDate && date.equals(this.fromDate)) ||
      (this.toDate && date.equals(this.toDate))
    );
  }

  formatDateRange(): string {
    if (this.fromDate && this.toDate) {
      return `${this.fromDate.year}-${this.fromDate.month}-${this.fromDate.day} to ${this.toDate.year}-${this.toDate.month}-${this.toDate.day}`;
    } else if (this.fromDate) {
      return `${this.fromDate.year}-${this.fromDate.month}-${this.fromDate.day}`;
    }
    return '';
  }
}
