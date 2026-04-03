import { Component, OnInit, ViewChild, ElementRef, inject, TemplateRef } from "@angular/core";
import { FormGroup, FormBuilder, Validators, ValidatorFn, AbstractControl, ValidationErrors } from "@angular/forms";
import { ActivatedRoute } from "@angular/router";
import { User } from "@modal/User";
import { NgbModalService } from "@service/ngb-modal.service";
import { UtilsService } from "@service/utils.service";
import { Serialize, Deserialize } from "cerialize";
import { genderList } from "src/app/shared/constants/constant";
import { NgbModalRef } from "@ng-bootstrap/ng-bootstrap";

@Component({
  selector: 'app-add-new-user',
  templateUrl: './add-new-user.component.html',
  styleUrls: ['./add-new-user.component.scss']
})
export class AddNewUserComponent implements OnInit {

  private readonly modalService = inject(NgbModalService)

  Option = [
    { id: 1, name: 'Select' },
    { id: 2, name: 'Select 2' },
    { id: 3, name: 'Select 3' },
  ];
  selectedOption: number = 1;

  @ViewChild('doc') doc: ElementRef;
  @ViewChild('profile') profile: ElementRef;
  flagForInvalidDocSize = false;
  flagForInvalidExtension = false;

  userId: number;
  userForm: FormGroup;
  userObj = new User();

  dropdown: any;
  genderDropdown = genderList
  city: any[] = [];
  state: any[] = [];
  roles: any[] = [];
  warehouse: any[] = [];

  flagForPasswordHideShow: boolean;
  flagForCPasswordHideShow: boolean;

  deptGroup: FormGroup;

  constructor(public utilsService: UtilsService, private fb: FormBuilder, private route: ActivatedRoute) {
    this.flagForPasswordHideShow = true;
    this.flagForCPasswordHideShow = true;
  }

  ngOnInit(): void {

    this.userFormGroup();
    this.userObj.isActive = true;
    this.userId = Number(this.route.snapshot.paramMap.get('id'));
    setTimeout(() => {
      this.getRequiredData();
    }, 50);

    this.deptGroup = this.fb.group({
      name: [null, Validators.compose([Validators.required, Validators.pattern(this.utilsService.validationService.PATTERN_FOR_ALPHABATES_AND_SPACE)])],
    })
  }

  userFormGroup() {
    this.userForm = this.fb.group({
      userName: [null, Validators.compose([Validators.required, Validators.pattern(this.utilsService.validationService.PATTERN_FOR_ALPHANUMERIC_WITH_SPECIAL_CHAR)])],
      name: [null, Validators.compose([Validators.required, Validators.pattern(this.utilsService.validationService.PATTERN_FOR_ALPHABATES_AND_SPACE)])],
      idOfDepartment: [null, Validators.compose([Validators.required])],
      idOfRole: [null, Validators.compose([Validators.required])],
      gender: [null, Validators.compose([Validators.required])],
      mobileNo: [null, Validators.compose([Validators.required, Validators.pattern(this.utilsService.validationService.PATTERN_FOR_PHONE_NO)])],
      email: [null, Validators.compose([Validators.pattern(this.utilsService.validationService.PATTERN_FOR_EMAIL)])],
      aadharNo: [null, Validators.compose([Validators.pattern(this.utilsService.validationService.PATTERN_FOR_ADHARCARD_NO)])],
      panNo: [null, Validators.compose([Validators.pattern(this.utilsService.validationService.PATTERN_FOR_PANCARD_NO)])],
      startTime: [null, Validators.compose([Validators.required])],
      endTime: [null, Validators.compose([Validators.required])],
      address: [null],
      idOfBranch: [null, Validators.compose([Validators.required])],
      idOfWarehouse: [null],
      idOfCountry: [null, Validators.compose([Validators.required])],
      idOfState: [null, Validators.compose([Validators.required])],
      idOfCity: [null, Validators.compose([Validators.required])],
      zipCode: [null, Validators.compose([Validators.pattern(this.utilsService.validationService.PATTERN_FOR_NUMBER)])],
      isActive: [true, Validators.compose([Validators.required])],
      isShareOnWhatsapp: [false],
      password: ['', Validators.compose([Validators.required, Validators.pattern(this.utilsService.validationService.PATTERN_FOR_PASSWORD)])],
      c_password: ['', Validators.compose([Validators.required])],
      countryExtension: [null, Validators.compose([Validators.required])]
    }, { validators: [this.checkPasswords, this.timeSame] });

    if(!this.userId) {
      this.userObj.temp_startTime = new Date(this.utilsService.convertToDateFromTime("09:00"));
      this.userObj.temp_endTime = new Date(this.utilsService.convertToDateFromTime("18:00"));
    }
  }
  getRequiredData() {

    let API = this.userId ? this.utilsService.serverVariableService.USER_DATA_BY_ID + `?id=${this.userId}` : this.utilsService.serverVariableService.USER_DATA_BY_ID

    this.dropdown = null;
    this.utilsService.postMethodAPI(false, API, null, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.dropdown = response;
        this.dropdown.countryPh = Serialize(this.dropdown.country)
        this.dropdown.roles = this.dropdown?.roles ? this.utilsService.transformDropdownItems(this.dropdown?.roles) : [];
        this.dropdown.departments = this.dropdown?.departments ? this.utilsService.transformDropdownItems(this.dropdown?.departments) : [];
        this.dropdown.country = this.dropdown?.country ? this.utilsService.transformDropdownItems(this.dropdown?.country) : [];
        this.dropdown.state = this.dropdown?.state ? this.utilsService.transformDropdownItems(this.dropdown?.state) : [];
        this.dropdown.city = this.dropdown?.city ? this.utilsService.transformDropdownItems(this.dropdown?.city) : [];
        this.dropdown.branches = this.dropdown?.branches ? this.utilsService.transformDropdownItems(this.dropdown?.branches) : [];
        this.dropdown.wareHouse = this.dropdown?.wareHouse ? this.utilsService.transformDropdownItems(this.dropdown?.wareHouse) : [];
        this.dropdown.Gender = this.dropdown?.Gender ? this.dropdown?.Gender : [];
        this.dropdown.countryPh = this.dropdown?.countryPh ? this.utilsService.transformDropdownItems(this.dropdown?.countryPh) : [];
        if (response.user) {
          this.userObj = Deserialize(response.user, User);
          this.userObj.userDocs = response.userDocs;
          this.userObj.username = Serialize(this.userObj.userName);
          this.userObj.mobile = Serialize(this.userObj.mobileNo);
          this.userObj.temp_startTime = this.userObj.loggedInTime ? new Date(this.utilsService.convertToDateFromTime(Serialize(this.userObj.loggedInTime))) : null;
          this.userObj.temp_endTime = this.userObj.loggedOutTime ? new Date(this.utilsService.convertToDateFromTime(Serialize(this.userObj.loggedOutTime))) : null;
          if (this.userObj.contactExtension) {
            this.userObj.contactCountryExtensionId = Serialize(this.userObj.contactExtension.id)
          }
          // this.userObj.gender = Serialize(this.userObj.gender?.value);

          //
          this.userForm.get('password').clearValidators()
          this.userForm.get('password').updateValueAndValidity()
          this.userForm.get('c_password').clearValidators()
          this.userForm.get('c_password').updateValueAndValidity()
          //
          const availableStates = this.dropdown.state.filter(state => state.country?.id === this.userObj.idOfCountry);
          this.state = availableStates ? this.utilsService.transformDropdownItems(availableStates) : [];

          const availableCities = this.dropdown.city.filter(city => city.state?.id === this.userObj.idOfState);
          this.city = availableCities ? this.utilsService.transformDropdownItems(availableCities) : [];

          const availableRoles = this.dropdown.roles.filter(roles => roles.idOfDepartment === this.userObj.idOfDepartment);
          this.roles = availableRoles ? this.utilsService.transformDropdownItems(availableRoles) : [];

          const availableWarehouse = this.dropdown.wareHouse.filter(ware => this.userObj.idOfBranch.includes(ware.idOfBranch));
          this.warehouse = availableWarehouse ? this.utilsService.transformDropdownItems(availableWarehouse) : [];
        }

        this.dropdown.departments = this.utilsService.filterIsActive(this.dropdown?.departments, this.userObj.idOfDepartment ? this.userObj.idOfDepartment : null);
        this.dropdown.country = this.utilsService.filterIsActive(this.dropdown?.country, this.userObj.idOfCountry ? this.userObj.idOfCountry : null);
        this.dropdown.state = this.utilsService.filterIsActive(this.dropdown?.state, this.userObj.idOfState ? this.userObj.idOfState : null);
        this.dropdown.city = this.utilsService.filterIsActive(this.dropdown?.city, this.userObj.idOfCity ? this.userObj.idOfCity : null);
        this.dropdown.roles = this.utilsService.filterIsActive(this.dropdown?.roles, this.userObj.idOfRole ? this.userObj.idOfRole : null);
        this.dropdown.branches = this.utilsService.filterIsActiveMultiple(this.dropdown?.branches, this.userObj.idOfBranch ? this.userObj.idOfBranch : null);
        this.dropdown.wareHouse = this.utilsService.filterIsActiveMultiple((this.dropdown?.wareHouse || []), this.userObj.idOfWarehouse ? this.userObj.idOfWarehouse : null);
        this.dropdown.countryPh = this.utilsService.filterIsActive((this.dropdown?.countryPh || []), this.userObj.contactCountryExtensionId ? this.userObj.contactCountryExtensionId : null);
        setTimeout(() => {
          if(response.user) {
            this.state = this.utilsService.filterIsActive(this.state, this.userObj.idOfState ? this.userObj.idOfState : null);
            this.city = this.utilsService.filterIsActive(this.city, this.userObj.idOfCity ? this.userObj.idOfCity : null);
            this.roles = this.utilsService.filterIsActive(this.roles, this.userObj.idOfRole ? this.userObj.idOfRole : null);
            this.warehouse = this.utilsService.filterIsActiveMultiple(this.warehouse, this.userObj.idOfWarehouse ? this.userObj.idOfWarehouse : null);
          } else {
            const objIndia = this.dropdown.country?.find(v => v.name.toLowerCase() === ('India').toLowerCase())
            const indiaCode = (this.dropdown?.countryPh || []).find((item) => item.countryExtension === '+91')?.id || null
            this.userObj.idOfCountry = objIndia ? objIndia.id : null;
            this.userObj.contactCountryExtensionId = indiaCode
            this.onChangeCountry()
          }
        }, 100);
      }
    })
  }

  //Save User
  onSaveUser() {

    const formData = new FormData();
    if (this.userForm.invalid) {
      this.userForm.markAllAsTouched();
      return;
    }

    if (this.userObj.profileUrl?.selectedFile) {
      formData.set('profile', this.userObj.profileUrl?.selectedFile);
    }

    this.userObj.userDocs.map(v => {
      if (v.file) {
        formData.append('documents', v.file)
      }
    })

    this.userObj.startTime = this.userObj.temp_startTime ? (this.utilsService.convertTo24HourFormat(this.userObj.temp_startTime)) : null
    this.userObj.endTime = this.userObj.temp_endTime ? (this.utilsService.convertTo24HourFormat(this.userObj.temp_endTime)) : null;

    formData.set('saveUserJson', JSON.stringify(Serialize(this.userObj)));
    this.utilsService.postMethodAPI(true, this.utilsService.serverVariableService.USER_SAVE_EDIT_DELETE, formData, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.utilsService.redirectTo('/users/user-management/users/')
      }
    })
  }

  //country, state, city fn
  onChangeCountry() {
    this.city = [];
    this.state = [];
    this.userObj.idOfState = null;
    this.userObj.idOfCity = null;
    this.getStates();
    
    // console.log(this.dropdown.country);
        
  }

  getStates() {
    if (!this.userObj.idOfCountry) {
      return;
    }
    this.state = (this.dropdown.state || []).filter(a => a.country?.id == this.userObj.idOfCountry);
  }

  onChangeState() {
    this.city = [];
    this.userObj.idOfCity = null;
    this.getCities();
  }

  getCities() {
    if (!this.userObj.idOfState) {
      return;
    }
    this.city = (this.dropdown.city || []).filter(a => a.state?.id == this.userObj.idOfState);
  }

  //

  onChangeDept() {
    this.roles = [];
    this.userObj.idOfRole = null;
    this.getRoles();
  }

  getRoles() {
    if (!this.userObj.idOfDepartment) {
      return;
    }
    this.roles = (this.dropdown.roles || []).filter(a => a.idOfDepartment == this.userObj.idOfDepartment);
  }
  //

  onChangeBranch() {
    this.warehouse = [];
    // this.userObj.idOfWarehouse = [];
    if(this.userObj.idOfWarehouse) {
      this.userObj.idOfWarehouse = this.userObj.idOfWarehouse.filter(wareId => {
        const branchId = this.dropdown.wareHouse.find(s => s.id === wareId)?.idOfBranch;
        return this.userObj.idOfBranch.includes(branchId);
      });
    }
    this.getWarehouse();
  }

  getWarehouse() {
    if (!this.userObj.idOfBranch) {
      return;
    }
    this.warehouse = (this.dropdown.wareHouse || []).filter(ware => this.userObj.idOfBranch.includes(ware.idOfBranch));
  }

  onClearWarehouse() {
    this.userObj.idOfWarehouse = []
  }

  //

  //password validation
  checkPasswords: ValidatorFn = (group: AbstractControl): ValidationErrors | null => {
    let password = group.get('password').value;
    let confirm_password = group.get('c_password').value
    return password === confirm_password ? null : { confirmed_check: true }
  }

  timeSame: ValidatorFn = (group: AbstractControl): ValidationErrors | null => {
    const startTime = group.get('startTime')?.value;
    const endTime = group.get('endTime')?.value;

    const startValid = startTime ? this.utilsService.convertTo24HourFormat(new Date(startTime)) : null;
    const endValid = endTime ? this.utilsService.convertTo24HourFormat(new Date(endTime)) : null;

    if(!startValid || !endValid) return null;

    return startValid !== endValid ? null : { same_time: true };
  }
  
  //Profile

  onSelectProfile(event): void {

    if (event.target.files && event.target.files[0]) {
      this.userObj.profileUrl = null;
      this.userObj.originalProfileUrl = null;
      let fileData = null;
      this.flagForInvalidExtension = false;
      this.flagForInvalidDocSize = false;
      const reader = new FileReader();
      const max_file_size = 5242880;
      reader.readAsDataURL(event.target.files[0]); // read file as data url
      const selectedFile = event.target.files[0];
      if (selectedFile) {
        const ext = selectedFile.name.substr(selectedFile.name.lastIndexOf('.') + 1);
        const ext1 = (ext).toLowerCase();

        if (ext1 === 'jpeg' || ext1 === 'png' || ext1 === 'jpg' || ext1 === 'jfif') {
          if (max_file_size < selectedFile.size) {
            this.flagForInvalidDocSize = true;
            this.utilsService.toasterService.error(this.utilsService.validationService.IMAGE_MAX_FILE_SIZE)
          } else {
            // this.userObj.profileUrl = event.target.files[0].name
            const fileUrl = URL.createObjectURL(event.target.files[0]);
            fileData = {
              fileName: fileUrl,
              selectedFile,
              name: selectedFile.name
            };
            this.userObj.profileUrl = fileData;
            if (this.profile?.nativeElement) {
              this.profile.nativeElement.value = "";
            }
          }
        } else {
          this.flagForInvalidExtension = true;
          this.utilsService.toasterService.error(this.utilsService.validationService.IMAGE_INVALID_EXTENSION)
        }
      }

    }
  }

  removeProfile(file: any) {
    this.profile.nativeElement.value = "";
    this.userObj.profileUrl = null;
    this.userObj.originalProfileUrl = null;
    this.userObj.deleteProfileUrl = true;
    // if (file.id) {
    //   this.userObj.deletedUserDocs.push(file.id)
    // }
  }

  onSelectAttachments(event): void {

    if (event.target.files && event.target.files[0]) {
      let fileData = null;
      const max_file_size = 5242880;
      let selectedFile = Array.from(event.target.files || []);;
      if (selectedFile.length) {
        const obj = selectedFile.map((file: File) => {
          const ext = file.name.substr(file.name.lastIndexOf('.') + 1);
          const ext1 = (ext).toLowerCase();
          if (ext1 === 'csv' || ext1 === 'xlsx' || ext1 === 'xlss' || ext1 === 'pdf' || ext1 === 'jpeg' || ext1 === 'png' || ext1 === 'jpg' || ext1 === 'jfif' || ext1 === 'xls') {
            if (file.size > max_file_size) {
              this.utilsService.toasterService.error(this.utilsService.validationService.DOCUMENT_MAX_FILE_SIZE)
            } else {
              const fileUrl = URL.createObjectURL(file);
              fileData = {
                id: null,
                originalname: fileUrl,
                fileName: file.name,
                file,
                isFlag: false,
              };
              this.userObj?.userDocs.push(fileData);
              if (this.doc?.nativeElement) {
                this.doc.nativeElement.value = "";
              }
            }
          }
          else {
            this.utilsService.toasterService.error(this.utilsService.validationService.DOCUMENT_INVALID_EXTENSION)
          }
        });
      }
    }
  }

  removeAttachment(i: number, file) {
    this.doc.nativeElement.value = "";
    this.userObj.userDocs.splice(i, 1)
    if (file.id) {
      this.userObj.deletedUserDocs.push(file.id)
    }  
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

  //
  onSearchCountryCode(event: any) {
    const searchTerm = event.term;
    let exactMatch = null;
    exactMatch = this.dropdown?.countryPh.find( item => item.countryExtension === searchTerm);
    if (exactMatch) {
      this.userObj.contactCountryExtensionId = exactMatch.id;
    }
  }

  openDeptModal(content: TemplateRef<any>) {
    this.modalService.open(content, { windowClass: 'modal-lg' });
    this.deptGroup.reset();
  }

  onSaveDept(modal: NgbModalRef) {
    if (this.deptGroup.invalid) {
      this.deptGroup.markAllAsTouched();
      return;
    }

    const param = {
      ...this.deptGroup.value,
    }

    this.utilsService.postMethodAPI(true, this.utilsService.serverVariableService.DEPT_SAVE_EDIT_DELETE, param, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.modalService.close(modal)
        this.getRequiredData();
      }
    })
  }
}
