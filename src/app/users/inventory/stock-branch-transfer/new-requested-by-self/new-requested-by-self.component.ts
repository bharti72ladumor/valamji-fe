import { Component, inject, OnInit, signal, TemplateRef } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { createArraySignal, FormControlsOf } from '@libs';
import { SBTMarkaData, SBTMarkaDataOriginal } from '@modal/SBTBranchStock';
import { SBTItemSave, StockBranchTransferSave } from '@modal/SBTTransfer';
import { SWTAttachments, SWTReq, SWTItemDropdown, AssoItemQtyReqList } from '@modal/StockWarehouseTransfer';
import { NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { NgbModalService } from '@service/ngb-modal.service';
import moment from 'moment';
import { Subject, tap, takeUntil, debounceTime, distinctUntilChanged } from 'rxjs';
import { OrderUnit } from 'src/app/shared/constants/constant';
import { UtilsService } from 'src/app/shared/services/utils.service';

type SBTTransfer = FormControlsOf<StockBranchTransferSave>;
type AssociateItemFormControls = FormControlsOf<SBTItemSave>;

@Component({
  selector: 'app-new-requested-by-self',
  templateUrl: './new-requested-by-self.component.html',
  styleUrls: ['./new-requested-by-self.component.css']
})
export class NewRequestedBySelfComponent implements OnInit {

  utilsService = inject(UtilsService)
  form: FormGroup<SBTTransfer>;
  attachmentsList = createArraySignal<SWTAttachments>([])

  selectedItemIndex = signal<number>(null)
  oldBranchFromId = signal<number>(null)
  itemName = signal<string>('');
  branchTransferId = signal<number>(null)

  markaData = createArraySignal<{ index: number, warehouseData: { warehouseId: number, warehouseName: string, markaData: SBTMarkaData[] }[] }>([])

  dropdown: SWTReq = {
    items: [],
    reason: [],
    user: [],
    warehouseTo: [],
    warehouseFrom: [],
    country: [],
    branch: [],
    warehouse: [],
    orderUnit: OrderUnit
  }

  private destroy$ = new Subject<void>();
  private modalService = inject(NgbModalService);
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);

  ngOnInit(): void {

    this.branchTransferId.set(+this.route.snapshot.paramMap.get('id'));

    this.initForm()
    this.getRequiredData();

    this.itemValueChanges();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  get branchFromId() {
    return this.form.get('branchFromId').value;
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
      branchFromId: this.fb.control(null, Validators.compose([Validators.required])),
      associateItemReqList: this.fb.array<FormGroup<AssociateItemFormControls>>([])
    });

    this.form.patchValue({
      expectedDate: moment().format('YYYY-MM-DD'),
      isManualRaised: true
    })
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
      importPurchaseQty: this.fb.control(null),
      importPurchaseDays: this.fb.control(null),
      importPurchaseDate: this.fb.control(null),
      importPurchaseStatus: this.fb.control(null),
      isDataLoaded: this.fb.control(false),
      isMarkaSelected: this.fb.control(false),
      assoItemQtyReqList: this.fb.control([]),
      selectedWarehouseIndex: this.fb.control(0),
      warehouseList: this.fb.control(null),
      otherBranchDetails: this.fb.control(null) as any
    })

    this.items.push(group);
  }


  getRequiredData = (branchId?: number) => {

    let API = this.utilsService.serverVariableService.REQUIRED_DATA_FOR_BRANCH_TRANSFER;

    if (branchId) {
      API = `${this.utilsService.serverVariableService.REQUIRED_DATA_FOR_BRANCH_TRANSFER}?branchId=${branchId}`;
    }

    this.utilsService.get(API, null, true).pipe(
      tap((data: SWTReq) => {
        if (branchId) {
          this.dropdown.items = (data.items || [])
          this.dropdown.warehouse = (data.warehouse || [])
          this.addItems()
        }
        this.dropdown.reason = this.utilsService.transformDropdownItems(data.reason || [])
        this.dropdown.user = this.utilsService.transformDropdownItems(data.user || [])
        this.dropdown.country = this.utilsService.transformDropdownItems(data.country || [])
        this.dropdown.branch = this.utilsService.transformDropdownItems(data.branch || [])


        this.dropdown.reason = this.utilsService.filterIsActiveLV(this.dropdown?.reason, null);
        this.dropdown.user = this.utilsService.filterIsActiveLV(this.dropdown?.user, null);
        this.dropdown.country = this.utilsService.filterIsActive(this.dropdown?.country, null)
        this.dropdown.branch = this.utilsService.filterIsActiveLV(this.dropdown?.branch, null)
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
    const API = `${this.utilsService.serverVariableService.SBT_ITEM_OTHER_DETAILS}?itemId=${this.items.at(index).get('itemId').value}`

    this.utilsService.get(API, null, true).pipe(
      tap(res => {
        this.items.at(index).patchValue({
          currentStock: res.currentStock,
          averagePrice: res.averagePrice,
          branchTransferAlert: res.branchTransferAlert,
          importPurchaseQty: res.importPurchaseQty,
          importPurchaseDays: res.importPurchaseDays,
          importPurchaseDate: res.importPurchaseDate,
          importPurchaseStatus: res.importPurchaseStatus,
          otherBranchDetails: res?.otherBranchDetails || []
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
      associateItemReqList: this.form.get('associateItemReqList')?.getRawValue().map((v: SBTItemSave) => {
        return {
          ...v,
        };
      })
    };

    formData.set('branchTransfer', JSON.stringify(param));

    this.utilsService.post(this.utilsService.serverVariableService.BRANCH_TRANSFER_SAVE, formData, { toast: true }, true).pipe(
      tap(() => {
        this.utilsService.redirectTo('/users/inventory/stock-branch-transfer')
      }),
      takeUntil(this.destroy$)
    ).subscribe();
  }

  openMarkaModal = (index: number) => {

    const API = `${this.utilsService.serverVariableService.SBT_GET_MARKA_DATA}`

    const param = {
      isCompulsoryMarka: true,
      itemId: this.items.at(index).get('itemId').value,
      branchId: this.form.get('branchFromId').value,
      itemType: this.items.at(index).get('itemType')?.value === 'C' ? 'C' : 'L'
    }

    if (this.items.at(index).get('isDataLoaded').value) return;

    this.utilsService.post(API, param, null, true).pipe(
      tap((res: SBTMarkaDataOriginal[]) => {
        // Group by warehouse first
        const warehouseGrouped = res.reduce((acc, curr) => {
          const warehouseId = curr.warehouseId || null;
          const warehouseName = curr.warehouseName || null;

          if (!acc[warehouseId]) {
            acc[warehouseId] = {
              warehouseId,
              warehouseName,
              data: []
            };
          }

          acc[warehouseId].data.push(curr);
          return acc;
        }, {} as Record<number, { warehouseId: number, warehouseName: string, data: SBTMarkaDataOriginal[] }>);

        // Convert to warehouse data array with marka data
        const warehouseData = Object.values(warehouseGrouped).map(warehouse => {
          const markaData: SBTMarkaData[] = Object.values(
            warehouse.data.reduce((acc, curr) => {
              if (!acc[curr.marka]) {
                acc[curr.marka] = {
                  marka: curr.marka,
                  age: curr.age,
                  totalLooseQty: 0,
                  totalCartonQty: 0,
                  locations: [],
                  warehouseId: curr.warehouseId,
                  warehouseName: curr.warehouseName
                };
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
              acc[curr.marka].piecesPerCartonFromLocation = acc[curr.marka].locations[0].piecesPerCarton || null;

              return acc;
            }, {} as Record<string, SBTMarkaData>)
          );

          return {
            warehouseId: warehouse.warehouseId,
            warehouseName: warehouse.warehouseName,
            markaData
          };
        });

        // Update warehouseList with only warehouses that have marka data
        const warehouseListForItem = warehouseData.map(w => ({
          label: w.warehouseName,
          value: w.warehouseId
        }));

        this.items.at(index).patchValue({
          isDataLoaded: true,
          warehouseList: warehouseListForItem
        });

        const obj = {
          index,
          warehouseData
        };
        this.markaData.pushAt(index, obj);
      }),
      takeUntil(this.destroy$)
    ).subscribe();
  }

  dataLoadedFlag = (index: number, isDelete = false) => {
    if (isDelete) {
      this.markaData.removeAtKeepUndefined(index);
    }
    this.items.at(index)?.patchValue({ isDataLoaded: false })
  }

  onSaveMarkaQty = (index: number) => {
    const allWarehouseData = this.markaData.get()[index]?.warehouseData;

    if (!allWarehouseData || allWarehouseData.length === 0) return;

    const isLoose = this.items.at(index).get('itemType').value === 'L';

    const allAssoItemQtyReqList: AssoItemQtyReqList[] = [];
    let totalQty = 0;
    const allMarkasSet = new Set<string>();

    allWarehouseData.forEach(warehouseData => {
      const markaData = warehouseData.markaData;

      const warehouseEntries: AssoItemQtyReqList[] = markaData.flatMap(v =>
        v.locations
          .filter(q => (q.cartonField && q.cartonField > 0) || (q.looseField && q.looseField > 0))
          .map(loc => {
            const qty = isLoose ? loc.looseField || 0 : loc.cartonField || 0;
            totalQty += qty;
            allMarkasSet.add(v.marka);

            return {
              warehouseId: warehouseData.warehouseId,
              qty,
              marka: v.marka,
              locationId: loc.locationTypeId,
              locationType: loc.locationType,
              piecesPerCarton: loc.piecesPerCarton
            };
          })
      );

      allAssoItemQtyReqList.push(...warehouseEntries);
    });

    const allMarkas = Array.from(allMarkasSet).join(',');

    const markaStringSingle = allMarkasSet.size === 1;

    const reqPcsPerCarton = markaStringSingle
      ? allAssoItemQtyReqList.find(item => item.piecesPerCarton)?.piecesPerCarton || null
      : null;

    this.items.at(index).patchValue({
      reqQty: totalQty,
      reqPcsPerCarton,
      marka: allMarkas,
      isMarkaSelected: true,
      assoItemQtyReqList: allAssoItemQtyReqList,
      warehouseId: allWarehouseData[0]?.warehouseId
    });
  }

  openRemoveSBTModal(index: number, content: TemplateRef<any>) {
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
    this.oldBranchFromId.set(this.form.get('branchFromId').value)
  }

  transferFromWarningOpen = (content: TemplateRef<any>) => {

    if (!this.oldBranchFromId() || this.items?.length === 0 || this.items.controls.every(v => !v.get('itemId').value)) {
      this.onTransferChanged()
      return;
    };

    const modalRef = this.modalService.open(content);
    modalRef.hidden.pipe(takeUntil(this.destroy$)).subscribe(() => {
      this.form.get('branchFromId')?.setValue(this.oldBranchFromId());
    });
  }

  onTransferChanged = (modal?: NgbModalRef) => {
    const branchFromId = this.form.get('branchFromId').value;
    this.items.clear();
    this.markaData.set([]);
    this.oldBranchFromId.set(branchFromId)
    this.getRequiredData(branchFromId)
    if (modal) this.modalService.close(modal);
  }

  getBranchData = (index: number, branchId: number) => {
    const item = this.items.at(index);
    const otherBranchDetails = item.get('otherBranchDetails')?.value || [];

    const branchData = otherBranchDetails.find(
      x => x['branchId'] === branchId
    );

    return {
      currentStock: branchData?.['currentStock'],
      branchTransferAlert: branchData?.['branchTransferAlert']
    };
  };

}
