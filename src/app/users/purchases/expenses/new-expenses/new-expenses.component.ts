import { Component, OnDestroy, OnInit, ViewChild, inject } from "@angular/core";
import { FormGroup, FormBuilder, Validators, FormArray } from "@angular/forms";
import { ActivatedRoute } from "@angular/router";
import { EnumForExpenseFinal } from "@enums/EnumForExpenseFinal.enum";
import { EnumForExpenseStatus } from "@enums/EnumForExpenseStatus";
import { EnumForShippingType } from "@enums/EnumForShippingType.enum";
import { ContainerExpense, ContainerExpenseList } from "@modal/ContainerExpense";
import { POImportItem } from "@modal/POImportItem";
import { UtilsService } from "@service/utils.service";
import { Serialize, Deserialize } from "cerialize";
import dayjs from "dayjs";
import moment from "moment";
import { DaterangepickerDirective } from "ngx-daterangepicker-material";
import { Subject, takeUntil, tap } from "rxjs";
declare var window: any;

const EXPENSE_TYPE_SHIPPING_COST = { shippingCost: 'Shipping Cost' } as const;
const GST_AMOUNT = { defaultCode: 'GST_AMOUNT' } as const;

type Dropdown = {
  containers: any[];
  currency: any[];
  expenseCarringTypes: any[];
  importer: any[];
  OurShippingTypes: any[];
  CHAShippingTypes: any[];
  expenseTypes: any[];
}

@Component({
  selector: 'app-new-expenses',
  templateUrl: './new-expenses.component.html',
  styleUrls: ['./new-expenses.component.css']
})
export class NewExpensesComponent implements OnInit, OnDestroy {
  demo = [
    { id: 1, name: 'Option 1' },
    { id: 2, name: 'Option 2' },
    { id: 3, name: 'Option 3' },
  ];

  selectedDemo1: number = 1;

  @ViewChild(DaterangepickerDirective, { static: true }) pickerDirectiveModal: DaterangepickerDirective;
  utilsService = inject(UtilsService);

  enumForExpenseFinal = EnumForExpenseFinal
  enumForExpenseStatus = EnumForExpenseStatus;
  dropdown: Dropdown = {
    containers: [],
    currency: [],
    expenseCarringTypes: [],
    importer: [],
    OurShippingTypes: [],
    CHAShippingTypes: [],
    expenseTypes: []
  }

  deleteContainerExpense: any;
  containerMaxDate: any;

  expenseId: number;
  containerId: number;
  selectedExpIndex: number;
  expenseGroup: FormGroup;
  containerExpenseObj = new ContainerExpense();

  fromContainerRedirect: boolean = false;
  isOldRecordFound: boolean = false;

  destroy$ = new Subject<void>();

  enumForShippingType = EnumForShippingType;
  ourRateFieldLabel: string = '';
  chaRateFieldLabel: string = '';

  itemList: POImportItem[] = [];

  constructor(private fb: FormBuilder, private route: ActivatedRoute) {

    if(!this.utilsService.checkPageAccess([this.utilsService.enumForPage.ADD_CONTAINER_EXP, this.utilsService.enumForPage.EDIT_CONTAINER_EXP])) {
      this.utilsService.redirectTo("/users/purchases/expenses")
    }

    this.expenseId = +this.route.snapshot.params['id']

    // From Container
    this.fromContainerRedirect = false;
    this.containerId = +(this.route.snapshot.paramMap.get('containerId'));
    if (this.containerId) {
      this.fromContainerRedirect = true;
    }
  }

  ngOnInit() {
    this.initForm();

    // Current date initally
    this.initStartDate();

    this.getRequiredData(null, true);

    this.containerMaxDate = dayjs().endOf('day').toDate().toISOString();

    this.deleteContainerExpense = new window.bootstrap.Modal(
      document.getElementById('deleteContainerExpense')
    );

    // this.expenseGroup.get('containerID')?.valueChanges.pipe(
    //   tap(value => {
    //     const importerId = this.dropdown.containers.find(v => v.id === value)?.importerId || null;
    //     const shippingTypes = this.dropdown.containers.find(v => v.id === value)?.shippingTypes?.value || null;
    //     this.expenseGroup.get('importerID')?.setValue(importerId);
    //     this.expenseGroup.get('chaShippingTypes').setValue(shippingTypes);
    //   }),
    //   takeUntil(this.destroy$)
    // ).subscribe();

    // Our Price
    this.expenseGroup.get('ourShippingTypes')?.valueChanges.pipe(
      tap(() => {
        this.calculateOurAmount('ourShippingTypes', 'ourPrice', 'ourAmount')
        this.calculateOurAmount('ourShippingTypes', 'otherPrice', 'otherRate');
        if (this.containerExpenseObj.expenseTypeItems && this.containerExpenseObj.expenseTypeItems[0]?.expenseTypeName === EXPENSE_TYPE_SHIPPING_COST.shippingCost && this.expenseGroup.get('expenseCarringType')?.value === this.enumForExpenseFinal.OURS) {
          const items = this.expenseGroup.get('expenseTypeItems') as FormArray;
          const control = items.at(0) as FormGroup;
          control.get('amount')?.setValue(this.expenseGroup.get('ourAmount')?.value);
        }
      }),
      takeUntil(this.destroy$)
    ).subscribe();

    this.expenseGroup.get('ourPrice')?.valueChanges.pipe(
      tap(() => {
        this.calculateOurAmount('ourShippingTypes', 'ourPrice', 'ourAmount');
        if (this.containerExpenseObj.expenseTypeItems && this.containerExpenseObj.expenseTypeItems[0]?.expenseTypeName === EXPENSE_TYPE_SHIPPING_COST.shippingCost && this.expenseGroup.get('expenseCarringType')?.value === this.enumForExpenseFinal.OURS) {
          const items = this.expenseGroup.get('expenseTypeItems') as FormArray;
          const control = items.at(0) as FormGroup;
          control.get('amount')?.setValue(this.expenseGroup.get('ourAmount')?.value);
        }
      }),
      takeUntil(this.destroy$)
    ).subscribe();

    // CHA Price
    this.expenseGroup.get('chaShippingTypes')?.valueChanges.pipe(
      tap(() => {
        this.calculateOurAmount('chaShippingTypes', 'chaPrice', 'chaRate');
        if (this.containerExpenseObj.expenseTypeItems && this.containerExpenseObj.expenseTypeItems[0]?.expenseTypeName === EXPENSE_TYPE_SHIPPING_COST.shippingCost && this.expenseGroup.get('expenseCarringType')?.value === this.enumForExpenseFinal.AGENT) {
          const items = this.expenseGroup.get('expenseTypeItems') as FormArray;
          const control = items.at(0) as FormGroup;
          control.get('amount')?.setValue(this.expenseGroup.get('chaRate')?.value);
        }
      }),
      takeUntil(this.destroy$)
    ).subscribe();

    this.expenseGroup.get('chaPrice')?.valueChanges.pipe(
      tap(() => {
        this.calculateOurAmount('chaShippingTypes', 'chaPrice', 'chaRate');
        if (this.containerExpenseObj.expenseTypeItems && this.containerExpenseObj.expenseTypeItems[0]?.expenseTypeName === EXPENSE_TYPE_SHIPPING_COST.shippingCost && this.expenseGroup.get('expenseCarringType')?.value === this.enumForExpenseFinal.AGENT) {
          const items = this.expenseGroup.get('expenseTypeItems') as FormArray;
          const control = items.at(0) as FormGroup;
          control.get('amount')?.setValue(this.expenseGroup.get('chaRate')?.value);
        }
      }),
      takeUntil(this.destroy$)
    ).subscribe();

    // Other Price
    this.expenseGroup.get('otherPrice')?.valueChanges.pipe(
      tap(() => {
        this.calculateOurAmount('ourShippingTypes', 'otherPrice', 'otherRate');
        if (this.containerExpenseObj.expenseTypeItems && this.containerExpenseObj.expenseTypeItems[0]?.expenseTypeName === EXPENSE_TYPE_SHIPPING_COST.shippingCost && this.expenseGroup.get('expenseCarringType')?.value === this.enumForExpenseFinal.OTHER) {
          const items = this.expenseGroup.get('expenseTypeItems') as FormArray;
          const control = items.at(0) as FormGroup;
          control.get('amount')?.setValue(this.expenseGroup.get('otherRate')?.value);
        }
      }),
      takeUntil(this.destroy$)
    ).subscribe();

    // Final to shipping cost from OURS or AGENT
    this.expenseGroup.get('expenseCarringType')?.valueChanges.pipe(
      tap((v: string) => {     
        let value = 0;
        switch (v) {
          case this.enumForExpenseFinal.OURS:
            value = this.expenseGroup.get('ourAmount')?.value;
            this.updateValidatorsFinal('ourPrice');
            break;

          case this.enumForExpenseFinal.AGENT:
            value = this.expenseGroup.get('chaRate')?.value;
            this.updateValidatorsFinal('chaPrice');
            break;

          case this.enumForExpenseFinal.OTHER:
            value = this.expenseGroup.get('otherRate')?.value;
            this.updateValidatorsFinal('otherPrice');
            break;
        }
        if (this.containerExpenseObj.expenseTypeItems && this.containerExpenseObj.expenseTypeItems[0]?.expenseTypeName === EXPENSE_TYPE_SHIPPING_COST.shippingCost) {
          const items = this.expenseGroup.get('expenseTypeItems') as FormArray;
          const control = items.at(0) as FormGroup;
          control.get('amount')?.setValue(value);
        }
      }),
      takeUntil(this.destroy$)
    ).subscribe();

  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  initForm = () => {
    this.expenseGroup = this.fb.group({
      expenseDate: [null, Validators.compose([Validators.required])],
      containerID: [null, Validators.compose([Validators.required])],
      ourShippingTypes: [null, Validators.compose([Validators.required])],
      importerID: [null, Validators.compose([Validators.required])],
      notes: [null],
      chaShippingTypes: [null, Validators.compose([Validators.required])],
      expenseCarringType: [null],
      ourAmount: [null],
      ourPrice: [null, Validators.compose([Validators.pattern(this.utilsService.validationService.ONLY_GREATER_THAN_ZERO)])],
      chaPrice: [null, Validators.compose([Validators.pattern(this.utilsService.validationService.ONLY_GREATER_THAN_ZERO)])],
      chaRate: [null],
      otherRate: [null],
      otherPrice: [null, Validators.compose([Validators.pattern(this.utilsService.validationService.ONLY_GREATER_THAN_ZERO)])],
      expenseTypeItems: this.fb.array([])
    });

    const controlsToDisable = ['ourAmount', 'chaRate', 'otherRate'];
    for (const control of controlsToDisable) {
      this.expenseGroup.get(control).disable();
      this.expenseGroup.get(control).updateValueAndValidity();
    }

    // default init status
    this.setInitStatus();
  }

  initStartDate = () => {
    this.containerExpenseObj.temp_date = this.containerExpenseObj.temp_date ?? {};
    this.containerExpenseObj.temp_date.start = moment().toDate();
    this.containerExpenseObj.temp_date.end = moment().toDate();
  }

  get expenseCarringType() {
    return this.expenseGroup.get('expenseCarringType').value;
  }

  defaultExpenseCarringType = () => {
    this.containerExpenseObj.expenseCarringType = this.enumForExpenseFinal.OURS;
    this.expenseGroup.get('expenseCarringType').setValue(this.enumForExpenseFinal.OURS);
  }

  getRequiredData = (changedContainer: number, firstLoad: boolean) => {
    let API = null;
    if (changedContainer || this.containerId) {
      const containerID = changedContainer ? changedContainer : this.containerId;
      API = `${this.utilsService.serverVariableService.REQ_CONTAINER_EXP}?containerID=${containerID}`;
    } else {
      API = `${this.utilsService.serverVariableService.REQ_CONTAINER_EXP}${this.expenseId ? `?id=${this.expenseId}` : ''}`;
    }

    this.utilsService.getMethodAPI(false, API, null, (response: any) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {

        // Default
        this.defaultExpenseCarringType();

        this.dropdown = {
          containers: response.containers || [],
          currency: response.currency || [],
          expenseCarringTypes: response.expenseCarringTypes || [],
          importer: this.utilsService.transformDropdownItems((response.importer || [])),
          OurShippingTypes: response.shippingTypes || [],
          CHAShippingTypes: response.shippingTypes || [],
          expenseTypes: this.utilsService.transformDropdownItems((response.expenseTypes || []))
        };

        // Redirect from Container
        if (this.fromContainerRedirect && firstLoad) {
          this.containerExpenseObj.containerID = this.containerId;
          this.expenseGroup.get('containerID').setValue(this.containerId);
          if (response?.expensePOTypeItems) {
            this.setExpenseType(response);
          }
          if (response?.poExpense) {
            this.setGetData(response);
            this.isOldRecordFound = true;
          }
        }

        if (this.expenseId && (response?.poExpense)) {
          this.expenseGroup.get('containerID').disable();
          this.expenseGroup.get('containerID').updateValueAndValidity();
          this.setGetData(response);
        }

        // On container change check if it already has data
        if (changedContainer) {
          if (response?.expensePOTypeItems) {
            this.setExpenseType(response);
          } else {
            this.resetFormExpense(changedContainer);
          }
          if (response?.poExpense) {
            this.setGetData(response, true);
            this.isOldRecordFound = true;
          } else if (this.isOldRecordFound) {
            this.isOldRecordFound = false;
            this.resetFormExpense(changedContainer);
          }
        }

        this.itemList = response?.loadedItems || [];

        if (!this.expenseId && !changedContainer && firstLoad) {
          this.addGSTExpenseTypeDefault();
          if(this.expenseTypeItems.length === 0) {
            this.addExpenseTypeItem();
          }
        }

        //Dropdown disabled value checking
        this.dropdown.importer = this.utilsService.filterIsActiveLV(this.dropdown?.importer, (this.containerExpenseObj?.importerID || null));
      }
    })
  }

  resetFormExpense = (changedContainer: number) => {
    this.expenseGroup.reset();
    const fa = this.expenseGroup.get('expenseTypeItems') as FormArray;
    fa.clear();
    this.containerExpenseObj = new ContainerExpense();
    this.containerExpenseObj.containerID = changedContainer;
    this.expenseGroup.get('containerID').setValue(changedContainer);
    this.defaultExpenseCarringType();
    setTimeout(() => {
      this.initStartDate();
      this.addGSTExpenseTypeDefault();
      this.addExpenseTypeItem();
      this.setInitStatus();
    }, 0);
  }

  // documents
  onSelectAttachments = (event) => {

    let selectedFiles: FileList | null = null;
    if (event.type === 'drop') {
      event.preventDefault();
      selectedFiles = event.dataTransfer?.files;
    }

    if (event.type === 'dragover') {
      event.preventDefault();
    }

    if (event.type === 'change') {
      selectedFiles = event.target.files;
    }

    if (event.type === 'paste') {
      const items = (event.clipboardData.items);
      const dataTransfer = new DataTransfer();

      for (const item of items) {
        if (item.type.indexOf('image') === 0) {
          const blob = item.getAsFile();
          const fileName = blob?.name;
          if (blob !== null && fileName) {
            const fileName = `${Date.now()}-image.${item.type.split('/')[1]}`;
            const fileFromBlob = new File([blob], fileName, { type: item.type });
            dataTransfer.items.add(fileFromBlob);
          }
        }
      }
      selectedFiles = dataTransfer.files;
    }

    const max_file_size = 5242880;

    if (selectedFiles) {
      Array.from(selectedFiles).forEach((file: File, i: number) => {
        const ext = file.name.substr(file.name.lastIndexOf('.') + 1).toLowerCase();

        if (['jpg', 'jpeg', 'png', 'pdf', 'doc', 'docx', 'jfif', 'webp', 'xls', 'xlsx'].includes(ext)) {
          if (file.size > max_file_size) {
            this.utilsService.toasterService.error(this.utilsService.validationService.ATTACHMENT_MAX_FILE_SIZE + "5 MB");
          } else {
            const fileUrl = URL.createObjectURL(file);
            let fileData = null;
            fileData = {
              id: null,
              file: file,
              originalName: file.name,
              formattedName: fileUrl,
            };

            if (this.containerExpenseObj?.docs.length >= 10) {
              this.utilsService.toasterService.error('You have exceeded the file upload limit of 10', '', {
                positionClass: 'toast-top-right',
                closeButton: true,
                timeOut: 10000
              });
              selectedFiles = null;
              return;
            }

            this.containerExpenseObj?.docs.push(fileData);
            selectedFiles = null;
          }
        } else {
          this.utilsService.toasterService.error(this.utilsService.validationService.FILE_INVALID_EXTENSION);
        }
      });
    }

  }

  openLink = (link, newUpload: any) => {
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

  removeAttachment(i: number, file) {
    this.containerExpenseObj?.docs?.splice(i, 1)
    if (file.id) {
      this.containerExpenseObj.deletedDocumentID.push(file.id)
    }
  }

  openDateModal = () => {
    if (!this.pickerDirectiveModal.picker.isShown) {
      this.pickerDirectiveModal.open();
    } else this.pickerDirectiveModal.hide()
  }

  // Expense Form Array
  get expenseTypeItems() {
    return this.expenseGroup.get('expenseTypeItems') as FormArray;
  }

  addExpenseTypeItem = () => {
    this.expenseTypeItems.push(this.fb.group({
      expenseTypeId: [null, Validators.compose([Validators.required])],
      amount: [null, Validators.compose([Validators.required, Validators.pattern(this.utilsService.validationService.ONLY_GREATER_THAN_ZERO)])],
      isAddInLedger: [null],
      isAddInAvgAmount: [null]
    }));

    const expObj = new ContainerExpenseList()
    expObj.isAddInAvgAmount = true;
    expObj.expenseDropdown = this.utilsService.transformDropdownItems(this.dropdown.expenseTypes);
    if (!expObj.isGST) {
      expObj.expenseDropdown = expObj.expenseDropdown.filter((v) => v.defaultCode !== GST_AMOUNT.defaultCode);
    }
    (this.containerExpenseObj.expenseTypeItems || []).push(expObj);
  }

  openExpenseDeleteModal = (index: number) => {
    this.selectedExpIndex = index;
    this.deleteContainerExpense.show();
  }

  onDeleteExpense = () => {
    const selectedExpense = this.containerExpenseObj.expenseTypeItems[this.selectedExpIndex];

    if (selectedExpense?.id) {
      this.containerExpenseObj.deletedTypeID.push(selectedExpense.id);
    }

    this.expenseTypeItems.removeAt(this.selectedExpIndex);
    this.containerExpenseObj.expenseTypeItems.splice(this.selectedExpIndex, 1);

    this.deleteContainerExpense.hide();
  }

  get totalAmount(): number {
    const total = this.expenseTypeItems.controls.reduce((acc, group) => {
      const amount = parseFloat(group.get('amount')?.value || 0);
      return acc + amount;
    }, 0);
    return Math.floor(total * 100) / 100;
  }  

  // Save Expense
  onSave = (isApprove: boolean) => {

    this.containerExpenseObj.status = null;
    this.containerExpenseObj.status = this.enumForExpenseStatus.WAITING_FOR_APPROVAL;
    if (isApprove) {
      this.containerExpenseObj.isApprove = true;
      this.containerExpenseObj.status = this.enumForExpenseStatus.APPROVED;
    }

    const formData = new FormData();

    if (this.expenseGroup.invalid) {
      this.expenseGroup.markAllAsTouched();
      return;
    }

    if (this.utilsService.isEmptyObjectOrNullUndefined(this.containerExpenseObj.temp_date)) {
      return;
    }

    if (!this.utilsService.isEverythingUnique(this.containerExpenseObj.expenseTypeItems, 'expenseTypeId')) {
      this.utilsService.toasterService.error('Expense Type should be unique.', '', {
        positionClass: 'toast-top-right',
        closeButton: true,
        timeOut: 10000
      });
      return;
    }

    if (this.containerExpenseObj?.docs) {
      this.containerExpenseObj.docs.map((v, i) => {
        if (v.file) {
          formData.append('docs', v.file);
        }
      })
    }

    let date = null;
    if (this.containerExpenseObj.temp_date) {
      date = dayjs(this.containerExpenseObj.temp_date?.start).format('YYYY-MM-DD HH:mm:00');
    }
    this.containerExpenseObj.expenseDate = Serialize(date)

    const param = Serialize(this.containerExpenseObj) as ContainerExpense;

    // // param.importType = null;
    param.ourPrice = Serialize(this.expenseGroup.get('ourPrice')?.value || null);
    param.ourAmount = Serialize(this.expenseGroup.get('ourAmount')?.value || null);

    param.otherPrice = Serialize(this.expenseGroup.get('otherPrice')?.value || null);
    param.otherAmount = Serialize(this.expenseGroup.get('otherRate')?.value || null);

    param.chaPrice = Serialize(this.expenseGroup.get('chaPrice')?.value || null);
    param.chaAmount = Serialize(this.expenseGroup.get('chaRate')?.value || null);

    formData.set('expenseInfo', JSON.stringify(param));

    this.utilsService.postMethodAPI(true, this.utilsService.serverVariableService.CONTAINER_EXP_SAVE_DEL, formData, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.onCloseCancel();
      }
    })

  }

  // On Close/Cancel
  onCloseCancel = () => {
    if (this.fromContainerRedirect) {
      this.utilsService.redirectTo(`/users/purchases/po-import/`);
    } else {
      this.utilsService.redirectTo('/users/purchases/expenses/');
    }
  }

  setGetData = (response: any, prefillChaCarryingType?: boolean) => {
    this.containerExpenseObj = Deserialize(response.poExpense, ContainerExpense);
    this.containerExpenseObj.expenseStatus = Serialize(this.containerExpenseObj.status);
    if (response?.documents) {
      this.containerExpenseObj.docs = (response.documents || [])
    }

    if (response?.poExpense?.expenseDate) {
      this.containerExpenseObj.temp_date = this.containerExpenseObj.temp_date ?? {};
      this.containerExpenseObj.temp_date.start = moment(response.poExpense.expenseDate).toDate();
    } else {
      this.initStartDate();
    }

    if (response?.poExpense?.expenseCarringType) {
      this.containerExpenseObj.expenseCarringType = response.poExpense.expenseCarringType.value;
    } else {
      this.defaultExpenseCarringType()
    }

    if (response.poExpense?.ourShippingTypes) {
      this.containerExpenseObj.ourShippingTypes = response.poExpense.ourShippingTypes.value;
      this.expenseGroup.get('ourShippingTypes')?.setValue(response.poExpense.ourShippingTypes.value);
    }

    if (response.poExpense?.chaShippingTypes) {
      this.containerExpenseObj.chaShippingTypes = response.poExpense.chaShippingTypes.value;
    } else {
      const importerId = this.dropdown.containers.find(v => v.id === this.containerExpenseObj.containerID)?.importerId || null;
      const shippingTypes = this.dropdown.containers.find(v => v.id === this.containerExpenseObj.containerID)?.shippingTypes?.value || null;
      this.expenseGroup.get('importerID')?.setValue(importerId);
      this.expenseGroup.get('chaShippingTypes').setValue(shippingTypes);
    }

    if (response.poExpense?.expensePOTypeItems || response.expensePOTypeItems) {
      this.setExpenseType(response);
    }

    if(!response.poExpense?.expenseStatus) {
      this.setInitStatus();
    }

    if (prefillChaCarryingType) {
      this.initStartDate();
      // const value = this.dropdown.containers.find(v => v.id === this.expenseGroup.get('containerID')?.value)?.shippingTypes?.value || null;
      // this.expenseGroup.get('chaShippingTypes').setValue(value);
    }
  }

  setExpenseType = (response: any) => {
    this.containerExpenseObj.expenseTypeItems = Deserialize(response.poExpense?.expensePOTypeItems ? response.poExpense?.expensePOTypeItems : response.expensePOTypeItems, ContainerExpenseList);

    const fa = this.expenseGroup.get('expenseTypeItems') as FormArray;
    fa.clear();

    if (this.containerExpenseObj.expenseTypeItems?.length > 0) {
      for (let i = 0; i < this.containerExpenseObj.expenseTypeItems.length; i++) {
        const item = this.containerExpenseObj.expenseTypeItems[i];
        fa.push(this.fb.group({
          expenseTypeId: [item.expenseTypeId, Validators.compose([Validators.required])],
          amount: [item.amount, [Validators.compose([Validators.required, Validators.pattern(this.utilsService.validationService.ONLY_GREATER_THAN_ZERO)])]],
          isAddInLedger: [item.isAddInLedger],
          isAddInAvgAmount: [item.isAddInAvgAmount]
        }));

        fa.at(i).get('expenseTypeId').enable();
        fa.at(i).get('amount').enable();
        if (item.isDefault) {
          fa.at(i).get('expenseTypeId').disable();
          fa.at(i).get('amount').disable();
        }

        fa.at(i).get('expenseTypeId').updateValueAndValidity();
        fa.at(i).get('amount').updateValueAndValidity();

        item.expenseDropdown = this.utilsService.filterIsActive(this.dropdown.expenseTypes, item.expenseTypeId);
      }
    }
    this.addGSTExpenseTypeDefault();
  }

  onContainerChange = (containerId: number) => {
    this.getRequiredData(containerId, false);
  }

  onChangeAddIn(index: number, changedField: 'avg' | 'ledger') {
    const item = this.containerExpenseObj.expenseTypeItems[index];

    if (changedField === 'avg') {
      if (!item.isAddInAvgAmount && !item.isAddInLedger) {
        item.isAddInLedger = true;
      }
    }

    if (changedField === 'ledger') {
      if (!item.isAddInLedger && !item.isAddInAvgAmount) {
        item.isAddInAvgAmount = true;
      }
    }
  }

  // get shippingtypes
  get ourShippingTypes(): string {
    return this.expenseGroup.get('ourShippingTypes').value;
  }

  get chaShippingTypes(): string {
    return this.expenseGroup.get('chaShippingTypes').value;
  }

  clearAndResetControls(controls: string[]) {
    for (const control of controls) {
      this.expenseGroup.get(control)?.setValue(null);
    }
  }

  calculateOurAmount(shippingControl: string, rateControl: string, amountControl: string): void {
    const shippingType = this.expenseGroup.get(shippingControl)?.value as string;
    const rate = this.expenseGroup.get(rateControl)?.value as number || 0;

    if (shippingType === this.enumForShippingType.DONE) {
      this.expenseGroup.get(amountControl)?.setValue(rate);
      return;
    }

    let totalAmount = 0;

    for (const item of this.itemList) {
      switch (shippingType) {
        case this.enumForShippingType.CBM:
          if (item.cartonLength && item.cartonWidth && item.cartonHeight && item.conRate && item.loadedQty) {
            const cbm = item.cartonLength * item.cartonWidth * item.cartonHeight;
            const conversionFactor = Math.pow(item.conRate, 3);
            const final = parseFloat((cbm / conversionFactor).toFixed(5));
            totalAmount += parseFloat((final * item.loadedQty * rate).toFixed(2));
          }
          break;

        case this.enumForShippingType.WEIGHT:
          if (item.cartonWeight && item.loadedQty) {
            totalAmount += parseFloat((item.cartonWeight * item.loadedQty * rate).toFixed(2));
          }
          break;

        case this.enumForShippingType.PERCENTAGE:
          if (item.loadedQty && item.pricePerCarton && item.pricePerItem && item.rate) {
            const a = item.loadedQty * item.pricePerCarton * item.pricePerItem;
            const b = a * item.rate;
            const c = (b * rate) / 100;
            totalAmount += isFinite(c) ? parseFloat(c.toFixed(2)) : 0;
          }
          break;
        case this.enumForShippingType.PIECE:
          if (item.loadedQty && item.pricePerCarton) {
            totalAmount += parseFloat((item.loadedQty * item.pricePerCarton * rate).toFixed(2));
          }
          break;
      }
    }
    this.expenseGroup.get(amountControl)?.setValue(totalAmount);
    this.containerExpenseObj[amountControl] = totalAmount;
  }

  updateValidatorsFinal(expenseType: string): void {
    const fields = ['ourPrice', 'chaPrice', 'otherPrice'];

    for (const field of fields) {
      if (field !== expenseType) {
        this.expenseGroup.get(field)?.clearValidators();
        this.expenseGroup.get(field)?.markAsUntouched();
      } else {
        this.expenseGroup.get(field)?.addValidators([Validators.compose([Validators.required, Validators.pattern(this.utilsService.validationService.ONLY_GREATER_THAN_ZERO)])]);
        this.expenseGroup.get(field)?.markAsTouched();
        this.expenseGroup.get(field)?.updateValueAndValidity();
      }
    }
  }

  addGSTExpenseTypeDefault = () => {

    const alreadyExist = this.containerExpenseObj.expenseTypeItems?.find((v) => v.expenseTypeId === this.dropdown.expenseTypes.find((t) => t.defaultCode === GST_AMOUNT.defaultCode)?.id)?.expenseTypeId;
    if (alreadyExist) {
      const expObj = this.containerExpenseObj.expenseTypeItems.find((v) => v.expenseTypeId === alreadyExist);
      expObj.isGST = true;
      const group = this.expenseTypeItems.controls.find((v) => v.get('expenseTypeId').value === alreadyExist);
      group.get('expenseTypeId')?.disable();
      group.get('expenseTypeId')?.updateValueAndValidity();

      this.checkAlreadyExistGST(expObj);
      return;
    }

    const expenseType = this.dropdown.expenseTypes.filter((v) => v.defaultCode === GST_AMOUNT.defaultCode)[0];
    if (!expenseType) {
      return;
    }

    const group: FormGroup = this.fb.group({
      expenseTypeId: [expenseType.id, Validators.compose([Validators.required])],
      amount: [null, Validators.compose([Validators.required, Validators.pattern(this.utilsService.validationService.ONLY_GREATER_THAN_ZERO)])],
      isAddInLedger: [null],
      isAddInAvgAmount: [null]
    });

    group.get('expenseTypeId')?.disable();
    group.get('expenseTypeId')?.updateValueAndValidity();

    this.expenseTypeItems.push(group);

    const expObj = new ContainerExpenseList()
    expObj.expenseTypeId = expenseType.id;
    expObj.isGST = true
    expObj.isAddInAvgAmount = true;
    expObj.expenseDropdown = this.utilsService.transformDropdownItems(this.dropdown.expenseTypes);
    (this.containerExpenseObj.expenseTypeItems || []).push(expObj);

    this.checkAlreadyExistGST(expObj);
  }

  checkAlreadyExistGST = (expObj: ContainerExpenseList) => {
    for (const item of this.containerExpenseObj.expenseTypeItems || []) {
      if (item.expenseDropdown && !item.isGST) {
        item.expenseDropdown = item.expenseDropdown.filter((vv) => vv.id !== expObj.expenseTypeId);
      }
    }
  }

  setInitStatus = () => {
    if(!this.expenseId) {
      this.containerExpenseObj.status = this.enumForExpenseStatus.WAITING_FOR_APPROVAL;
      this.containerExpenseObj.expenseStatus = { value: this.enumForExpenseStatus.WAITING_FOR_APPROVAL };
    }
  }
}
