import { Component, inject, OnDestroy, OnInit, signal, TemplateRef } from '@angular/core';
import { AbstractControl, FormArray, FormBuilder, FormGroup, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { createArraySignal, FormControlsOf } from '@libs';
import { AssoItemQtyReqList, StockWarehouseTransferSave, SWTAttachments, SWTItemDropdown, SWTItemSave, SWTMarkaData, SWTMarkaDataOriginal, SWTReq } from '@modal/StockWarehouseTransfer';
import { NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { NgbModalService } from '@service/ngb-modal.service';
import { UtilsService } from '@service/utils.service';
import moment from 'moment';
import { debounceTime, distinctUntilChanged, Subject, takeUntil, tap } from 'rxjs';
import { OrderUnit } from 'src/app/shared/constants/constant';

// Type for formgroup using normal interfaces
type SWTransfer = FormControlsOf<StockWarehouseTransferSave>;
type AssociateItemFormControls = FormControlsOf<SWTItemSave>;

@Component({
  selector: 'app-swt-new-requested-by-self',
  templateUrl: './swt-new-requested-by-self.component.html',
  styleUrls: ['./swt-new-requested-by-self.component.scss']
})
export class SwtNewRequestedBySelfComponent implements OnInit, OnDestroy {

  utilsService = inject(UtilsService)
  form: FormGroup<SWTransfer>;
  attachmentsList = createArraySignal<SWTAttachments>([])

  selectedItemIndex = signal<number>(null)
  oldWarehouseFromId = signal<number>(null)
  itemName = signal<string>('');

  markaData = createArraySignal<{ index: number, markaData: SWTMarkaData[] }>([])

  dropdown: SWTReq = {
    items: [],
    reason: [],
    user: [],
    warehouseTo: [],
    warehouseFrom: [],
    country: [],
    orderUnit: OrderUnit
  }

  private destroy$ = new Subject<void>();
  private modalService = inject(NgbModalService);

  constructor(private fb: FormBuilder) { }

  ngOnInit(): void {
    this.initForm()
    this.getRequiredData()

    this.itemValueChanges();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  initForm = () => {
    this.form = this.fb.group({
      expectedDate: this.fb.control(null, Validators.compose([Validators.required])),
      reasonMasterId: this.fb.control(null, Validators.compose([Validators.required])),
      note: this.fb.control(null),
      pickupPersonId: this.fb.control(null),
      tempoNo: this.fb.control(null),
      contactCountryExtensionId: this.fb.control(null),
      mobileNo: this.fb.control(null, Validators.compose([Validators.pattern(this.utilsService.validationService.PATTERN_FOR_PHONE_NO)])),
      isManualRaised: this.fb.control(null),
      warehouseToId: this.fb.control(null, Validators.compose([Validators.required])),
      warehouseFromId: this.fb.control(null, Validators.compose([Validators.required])),
      associateItemReqList: this.fb.array<FormGroup<AssociateItemFormControls>>([])
    }, { validators: this.checkWarehouseFromTo });

    this.form.patchValue({
      expectedDate: moment().format('YYYY-MM-DD'),
      isManualRaised: true
    })

    this.addItems();
  }



  get items(): FormArray<FormGroup<AssociateItemFormControls>> {
    return this.form.get('associateItemReqList') as FormArray<FormGroup<AssociateItemFormControls>>;
  }

  addItems = () => {
    const group = this.fb.group<AssociateItemFormControls>({
      itemType: this.fb.control(null, Validators.compose([Validators.required])),
      marka: this.fb.control(null),
      reqQty: this.fb.control(null),
      reqPcsPerCarton: this.fb.control(null),
      reqTotalPcs: this.fb.control(null),
      itemId: this.fb.control(null, Validators.compose([Validators.required])),
      warehouseId: this.fb.control(null),
      currentStock: this.fb.control(null),
      averagePrice: this.fb.control(null),
      branchTransferAlert: this.fb.control(null),
      mainWarehouseAlert: this.fb.control(null),
      importPurchaseQty: this.fb.control(null),
      importPurchaseDays: this.fb.control(null),
      importPurchaseDate: this.fb.control(null),
      importPurchaseStatus: this.fb.control(null),
      isDataLoaded: this.fb.control(false),
      isMarkaSelected: this.fb.control(false),
      assoItemQtyReqList: this.fb.control(null)
    })

    this.items.push(group);
  }


  checkWarehouseFromTo: ValidatorFn = (group: AbstractControl): ValidationErrors | null => {
    let assignTo = group.get('warehouseToId').value;
    let reportTo = group.get('warehouseFromId').value
    if (assignTo === null || reportTo === null) return null;
    return assignTo !== reportTo ? null : { isSame: true }
  }

  getRequiredData = (warehouseId? : number ) => {

    let API = this.utilsService.serverVariableService.SWT_REQUIRED_DATA;

    if(warehouseId){
      API = `${this.utilsService.serverVariableService.SWT_REQUIRED_DATA}?warehouseId=${warehouseId}`;
    }

    this.utilsService.get(API, null, true).pipe(
      tap((data: SWTReq) => {
        if(warehouseId) {
          this.dropdown.items = (data.items || [])
          this.addItems()
        }
        this.dropdown.reason = this.utilsService.transformDropdownItems(data.reason || [])
        this.dropdown.user = this.utilsService.transformDropdownItems(data.user || [])
        this.dropdown.warehouseTo = this.utilsService.transformDropdownItems(data['warehouse'] || [])
        this.dropdown.warehouseFrom = this.utilsService.transformDropdownItems(data['warehouse'] || [])
        this.dropdown.country = this.utilsService.transformDropdownItems(data.country || [])

        this.dropdown.reason = this.utilsService.filterIsActiveLV(this.dropdown?.reason, null);
        this.dropdown.user = this.utilsService.filterIsActiveLV(this.dropdown?.user, null);
        this.dropdown.warehouseTo = this.utilsService.filterIsActiveLV(this.dropdown?.warehouseTo, null);
        this.dropdown.warehouseFrom = this.utilsService.filterIsActiveLV(this.dropdown?.warehouseFrom, null);
        this.dropdown.country = this.utilsService.filterIsActive(this.dropdown?.country, null)
      }),
      takeUntil(this.destroy$)
    ).subscribe()
  }

  // Attachments funcs
  onSelectAttachments = (event: any): void => {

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

        const allowedExts = ['jpeg', 'png', 'jpg', 'jfif', 'webp', 'avif', 'csv', 'xlsx', 'xlss', 'pdf', 'xls'];

        if (allowedExts.includes(ext)) {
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
            if ((this.attachmentsList.get() || []).length >= 10) {
              this.utilsService.toasterService.error('You have exceeded the file upload limit of 10', '', {
                positionClass: 'toast-top-right',
                closeButton: true,
                timeOut: 10000
              });
              selectedFiles = null;
              return;
            }
            this.attachmentsList.push(fileData);
            selectedFiles = null;
          }
        } else {
          this.utilsService.toasterService.error(this.utilsService.validationService.ATTACHMENT_INVALID_EXTENSION);
        }
      });
    }
  }

  openLink = (link: string, newUpload: any) => {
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

  removeAttachment = (i: number) => {
    this.attachmentsList.removeAt(i)
  }

  // dropdown search
  customSearchFn = (term: string, item: SWTItemDropdown) => {
    const lowerCaseTerm = term.toLocaleLowerCase();
    return item?.skuId?.toLocaleLowerCase().indexOf(lowerCaseTerm) > -1 ||
      item?.displayName?.toLocaleLowerCase().indexOf(lowerCaseTerm) > -1;
  }

  getItemOtherDetails = (index: number) => {

    this.dataLoadedFlag(index);
    const API = `${this.utilsService.serverVariableService.SWT_ITEM_OTHER_DETAILS}?itemId=${this.items.at(index).get('itemId').value}&warehouseId=${this.form.get('warehouseToId').value}`

    this.utilsService.get(API, null, true).pipe(
      tap(res => {
        this.items.at(index).patchValue({
          currentStock: res.currentStock,
          averagePrice: res.averagePrice,
          branchTransferAlert: res.branchTransferAlert,
          mainWarehouseAlert: res.mainWarehouseAlert,
          importPurchaseQty: res.importPurchaseQty,
          importPurchaseDays: res.importPurchaseDays,
          importPurchaseDate: res.importPurchaseDate,
          importPurchaseStatus: res.importPurchaseStatus
        })
      }),
      takeUntil(this.destroy$)
    ).subscribe()
  }

  onOrderUnitChange = (index: number) => {
    this.items.at(index).patchValue({
      reqPcsPerCarton: null,
      reqTotalPcs: null,
      reqQty: null,
      isMarkaSelected: false
    })
    this.dataLoadedFlag(index)
  }

  updateTotalQty = (index: number): void => {
    const item = this.items.at(index);
    if (!item) return;

    const { reqQty, itemType, reqPcsPerCarton, marka, isMarkaSelected } = item.getRawValue();
    if (!reqQty || !itemType) return;

    let totalPcs = 0;

    if (itemType === 'L') {
      totalPcs = reqQty;
    }

    if (itemType === 'C' && marka?.split(',')?.length === 1) {
      totalPcs = reqQty * reqPcsPerCarton;
    } else if (itemType === 'C' && marka?.split(',')?.length > 1) {
      totalPcs = reqQty
    }

    if (itemType === 'C' && !isMarkaSelected) {
      totalPcs = reqQty * reqPcsPerCarton;
    }

    item.get('reqTotalPcs')?.setValue(totalPcs);
  }

  // Calc totalqty on item value changes
  itemValueChanges(): void {
    this.items.valueChanges.pipe(debounceTime(100), distinctUntilChanged()).pipe(takeUntil(this.destroy$)).subscribe(() => {
      this.items.controls.forEach((_, index) => {
        this.updateTotalQty(index);
      });
    });
  }


  onSave = () => {

    const formData = new FormData();
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return
    }

    if ((this.attachmentsList.get() || []).length > 0) {
      for (const file of this.attachmentsList.get() || []) {
        if (file.file) {
          formData.append('file', file.file);
        }
      }
    }

    if (this.utilsService.isEmptyObjectOrNullUndefined(this.items?.length === 0)) {
      this.utilsService.toasterService.error('Minimum One Item is required.', '', {
        positionClass: 'toast-top-right',
        closeButton: true,
        timeOut: 10000
      });
      return;
    }

    if (!this.utilsService.isEverythingUniqueMultiple(this.items.value, 'itemId', 'itemType')) {
      this.utilsService.toasterService.error(this.utilsService.validationService.SAME_ITEM_SAME_ORDER_UNIT, '', {
        positionClass: 'toast-top-right',
        closeButton: true,
        timeOut: 10000
      });
      return;
    }

    const param = {
      ...this.form.getRawValue(),
      associateItemReqList: this.form.get('associateItemReqList')?.getRawValue().map((v: SWTItemSave) => {
        return {
          ...v,
          warehouseId: this.form.get('warehouseFromId').value,
        };
      })
    };

    formData.set('warehouseTransfer', JSON.stringify(param));

    this.utilsService.post(this.utilsService.serverVariableService.SWT_SAVE, formData, { toast: true }, true).pipe(
      tap(() => {
        this.utilsService.redirectTo('/users/inventory/stock-warehouse-transfer')
      }),
      takeUntil(this.destroy$)
    ).subscribe();
  }

  openMarkaModal = (index: number) => {

    const API = `${this.utilsService.serverVariableService.SWT_GET_MARKA_DATA}`

    const param = {
      isCompulsoryMarka: true,
      itemId: this.items.at(index).get('itemId').value,
      warehouseId: this.form.get('warehouseFromId').value,
      itemType: this.items.at(index).get('itemType').value
    }

    if (this.items.at(index).get('isDataLoaded').value) return;

    this.utilsService.post(API, param, null, true).pipe(
      tap((res: SWTMarkaDataOriginal[]) => {
        const markaData: SWTMarkaData[] = Object.values(
          res.reduce((acc, curr) => {
            if (!acc[curr.marka]) {
              acc[curr.marka] = { marka: curr.marka, age: curr.age, totalLooseQty: 0, totalCartonQty: 0, locations: [] };
            }

            acc[curr.marka].locations.push({
              locationName: curr.locationName ?? null,
              locationType: curr.locationType ?? null,
              looseQty: curr.looseQty ?? 0,
              cartonQty: curr.cartonQty ?? 0,
              age: curr.age || null,
              piecesPerCarton: curr.piecesPerCarton || null,
              locationTypeId: curr.locationTypeId || null
            });

            acc[curr.marka].totalLooseQty += curr.looseQty ?? 0;
            acc[curr.marka].totalCartonQty += curr.cartonQty ?? 0;
            acc[curr.marka].piecesPerCartonFromLocation = acc[curr.marka].locations[0].piecesPerCarton || null

            return acc;
          }, {} as Record<string, SWTMarkaData>)
        );
        this.items.at(index).patchValue({ isDataLoaded: true });
        const obj = {
          index,
          markaData
        }
        this.markaData.pushAt(index, obj);
      }),
      takeUntil(this.destroy$)
    ).subscribe();
  }

  dataLoadedFlag = (index: number, isDelete = false) => {
    if(isDelete) {
      this.markaData.removeAtKeepUndefined(index);
    }
    this.items.at(index)?.patchValue({ isDataLoaded: false })
  }

  onSaveMarkaQty = (index: number) => {
    const markaData = this.markaData.get()[index].markaData;
    const isLoose = this.items.at(index).get('itemType').value === 'L';
    const totalQty = markaData.reduce((acc, curr) => {
      return acc + curr.locations.reduce((locAcc, loc) => {
        const carton = loc.cartonField || 0;
        const loose = loc.looseField || 0;
        return locAcc + (isLoose ? loose : carton);
      }, 0);
    }, 0);

    const marka = markaData.filter(curr =>
      curr.locations.reduce((locAcc, loc) => {
        const carton = loc.cartonField || 0;
        const loose = loc.looseField || 0;
        return locAcc + (isLoose ? loose : carton);
      }, 0) > 0
    ).map(curr => curr.marka).join(',');

    //condition if single marka
    const markaStringSingle = marka.split(',').length === 1;
    const reqPcsPerCarton = markaStringSingle ? markaData.flatMap(v => v.locations.find(loc => loc.cartonField > 0)?.piecesPerCarton).filter(Boolean)[0] : null;

    const assoItemQtyReqList: AssoItemQtyReqList[] = markaData.flatMap(v =>
      v.locations.filter(q => q.cartonField || q.looseField > 0).map(loc => ({
        qty: isLoose ? loc.looseField || 0 : loc.cartonField || 0,
        marka: v.marka,
        locationId: loc.locationTypeId,
        locationType: loc.locationType,
        piecesPerCarton: markaStringSingle ? loc.piecesPerCarton : null
      }))
    );

    this.items.at(index).patchValue({ reqQty: totalQty, reqPcsPerCarton, marka, isMarkaSelected: true, assoItemQtyReqList});
  }
  
  openRemoveSWTModal(index: number, content: TemplateRef<any>) {
    const itemName = (this.dropdown?.items || []).find((a) => a.id === this.items.at(index)?.get('itemId')?.value)?.itemName;
    this.itemName.set(itemName ?? null);
    this.selectedItemIndex.set(index);
    this.modalService.open(content);
  }

  removeSalesItem(modal: NgbModalRef) {
    this.items.removeAt(this.selectedItemIndex());
    this.modalService.close(modal);
    this.dataLoadedFlag(this.selectedItemIndex(), true);
  }

  captureOldValue() {
    this.oldWarehouseFromId.set(this.form.get('warehouseFromId').value)
  }
  
  transferFromWarningOpen = (content: TemplateRef<any>) => {

    if(!this.oldWarehouseFromId() || this.items?.length === 0 || this.items.controls.every(v => !v.get('itemId').value)) {
      this.onTransferChanged()
      return
    };

    const modalRef = this.modalService.open(content);
    modalRef.hidden.pipe(takeUntil(this.destroy$)).subscribe(() => {
      this.form.get('warehouseFromId')?.setValue(this.oldWarehouseFromId());
    });
  }

  onTransferChanged = (modal?: NgbModalRef) => {
    const warehouseId = this.form.get('warehouseFromId').value;
    this.items.clear();
    this.markaData.set([]); 
    this.oldWarehouseFromId.set(warehouseId)
    this.getRequiredData(warehouseId)
    if(modal) this.modalService.close(modal);
  }
}
