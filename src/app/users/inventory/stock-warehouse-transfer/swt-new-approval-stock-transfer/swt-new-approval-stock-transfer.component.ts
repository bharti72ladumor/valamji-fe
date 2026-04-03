import { Component, computed, inject, OnDestroy, OnInit, signal, TemplateRef } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { UtilsService } from '@service/utils.service';
import { Subject, takeUntil, tap } from 'rxjs';
import { StockWarehouseApproveSave, SWTItemApproveSave, SWTMarkaDataApprove, AssoItemMovementTicket, SWTNonMarkaData } from '@modal/StockWarehouseApprove';
import { FormControlsOf, createArraySignal, disableFieldUtil } from '@libs';
import { FormBuilder, FormGroup, Validators, FormArray, ValidationErrors, AbstractControl, ValidatorFn } from '@angular/forms';
import { SWTAttachments, SWTReq } from '@modal/StockWarehouseTransfer';
import { OrderUnit } from 'src/app/shared/constants/constant';
import { NgbModalService } from '@service/ngb-modal.service';

type SWTransfer = FormControlsOf<StockWarehouseApproveSave>;
type AssociateItemFormControls = FormControlsOf<SWTItemApproveSave>;

@Component({
  selector: 'app-swt-new-approval-stock-transfer',
  templateUrl: './swt-new-approval-stock-transfer.component.html',
  styleUrls: ['./swt-new-approval-stock-transfer.component.scss']
})
export class SwtNewApprovalStockTransferComponent implements OnInit, OnDestroy {

  utilsService = inject(UtilsService)
  warehouseTransferId = signal<number>(null)
  selectedItemIndex = signal<number>(null)
  attachmentsList = createArraySignal<SWTAttachments>([])

  markaData = createArraySignal<{ index: number, markaData: SWTMarkaDataApprove[] }>([])
  nonMarkaData = createArraySignal<{ index: number, nonMarkaData: SWTNonMarkaData[] }>([])

  // calculete total from signals marka data
  totals = computed(() => {
    const selected = this.selectedItemIndex();
    const data = this.markaData.get()[selected]
    let cartonTotal = 0;
    let looseTotal = 0;

    if (!data) return { cartonTotal, looseTotal };

    for (const marka of data.markaData) {
      for (const loc of marka.locations) {
        cartonTotal += Number(loc.cartonField || 0);
        looseTotal += Number(loc.looseField || 0);
      }
    }

    return { cartonTotal, looseTotal };
  });

  // calculete total from signals non marka data
  totalsNonMarka = computed(() => {
    const selected = this.selectedItemIndex();
    const data = this.nonMarkaData.get()[selected]
    let cartonTotal = 0;
    let looseTotal = 0;
    let totalPcs = 0;

    if (!data) return { cartonTotal, looseTotal, totalPcs };

    for (const nonMarka of data.nonMarkaData) {
      for (const loc of nonMarka.locations) {
        cartonTotal += Number(loc.cartonField || 0);
        looseTotal += Number(loc.looseField || 0);
        totalPcs += (Number(loc.cartonField || 0) * Number(loc.piecesPerCarton || 0)) + Number(loc.looseField || 0);
      }
    }

    return { cartonTotal, looseTotal, totalPcs };
  });

  private modalService = inject(NgbModalService);
  private destroy$ = new Subject<void>();

  form: FormGroup<SWTransfer>;
  dropdown: SWTReq = {
    items: [],
    reason: [],
    user: [],
    warehouseTo: [],
    warehouseFrom: [],
    country: [],
    orderUnit: OrderUnit,
    dropLocation: []
  }

  constructor(private route: ActivatedRoute, private fb: FormBuilder) { }

  ngOnInit(): void {
    this.initForm()
    this.warehouseTransferId.set(this.route.snapshot.params['id'])
    this.getRequiredData()
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  getDropdownList = () => {

    const API = `${this.utilsService.serverVariableService.SWT_DROPDOWN_WAREHOUSE_LIST}?warehouseId=${this.form.get('warehouseFromId').value}`

    this.utilsService.get(API, null, true).pipe(
      tap((data) => {
        this.dropdown.dropLocation = (data || [])
      }),
      takeUntil(this.destroy$)
    ).subscribe()
  }

  getRequiredData = () => {
    this.utilsService.get(this.utilsService.serverVariableService.SWT_REQUIRED_DATA, null, true).pipe(
      tap((data: SWTReq) => {
        this.dropdown.items = (data.items || [])
        this.dropdown.reason = this.utilsService.transformDropdownItems(data.reason || [])
        this.dropdown.user = this.utilsService.transformDropdownItems(data.user || [])
        this.dropdown.warehouseTo = this.utilsService.transformDropdownItems(data['warehouse'] || [])
        this.dropdown.warehouseFrom = this.utilsService.transformDropdownItems(data['warehouse'] || [])
        this.dropdown.country = this.utilsService.transformDropdownItems(data.country || [])

        this.getStockWarehouseApproveData()
      }),
      takeUntil(this.destroy$)
    ).subscribe()
  }

  getStockWarehouseApproveData() {

    const API = `${this.utilsService.serverVariableService.SWT_APPROVE_GET_DATA}?id=${this.warehouseTransferId()}`

    this.utilsService.get(API, null, true).pipe(
      tap((res) => {
        this.form.patchValue({
          ...res,
          contactCountryExtensionId: res.contactExtensionId
        })

        this.attachmentsList.set(res.fileUploads || [])

        for (let item of (res?.associatedItems || [])) {
          this.items.push(this.fb.group({
            id: this.fb.control(item.id),
            itemType: this.fb.control(item.itemType),
            marka: this.fb.control(item?.marka ? item.marka.split(',').map((x: string) => x.trim()) : []),
            reqQty: this.fb.control(item.reqQty),
            reqTotalPcs: this.fb.control(item.reqTotalPcs),
            reqPcsPerCarton: this.fb.control(item.reqPcsPerCarton),
            itemId: this.fb.control(item.itemId),
            itemName: this.fb.control(item.itemName),
            skuId: this.fb.control(item.skuId),
            originalName: this.fb.control(item.originalName),
            formattedName: this.fb.control(item.formattedName),
            branchTransferAlert: this.fb.control(item.branchTransferAlert),
            averagePrice: this.fb.control(item.averagePrice),
            currentStock: this.fb.control(item.currentStock),
            mainWarehouseAlert: this.fb.control(item.mainWarehouseAlert),
            isDataLoaded: this.fb.control(false),
            sendTotalPcs: this.fb.control(item?.sendTotalPcs || null),
            sendPcsPerCarton: this.fb.control(item?.sendPcsPerCarton || null),
            sendQty: this.fb.control(item?.sendQty || null),
            movementTicket: this.fb.control(null),
            dropLocationId: this.fb.control(null),
            importPurchaseQty: this.fb.control(item?.importPurchaseQty || null),
            importPurchaseDays: this.fb.control(item?.importPurchaseDays || null),
            importPurchaseDate: this.fb.control(item?.importPurchaseDate || null),
            importPurchaseStatus: this.fb.control(item?.importPurchaseStatus || null),
          }))
        }

        this.getDropdownActiveInactiveCheck()
        this.getDropdownList()
      }),
      takeUntil(this.destroy$)
    ).subscribe()
  }

  initForm = () => {
    this.form = this.fb.group({
      id: this.fb.control(null),
      expectedDate: this.fb.control(null),
      createdDate: this.fb.control(null),
      note: this.fb.control(null),
      pickupPersonId: this.fb.control(null),
      tempoNo: this.fb.control(null),
      contactCountryExtensionId: this.fb.control(null, Validators.compose([Validators.required])),
      mobileNo: this.fb.control(null, Validators.compose([Validators.required, Validators.pattern(this.utilsService.validationService.PATTERN_FOR_PHONE_NO)])),
      reasonMasterId: this.fb.control(null),
      associateItemReqList: this.fb.array<FormGroup<AssociateItemFormControls>>([]),
      warehouseFromId: this.fb.control(null, Validators.compose([Validators.required])),
      warehouseToId: this.fb.control(null, Validators.compose([Validators.required])),
    }, { validators: this.checkWarehouseFromTo });

    // disable date fields
    disableFieldUtil(['createdDate', 'expectedDate', 'warehouseFromId', 'warehouseToId'], this.form, true)
  }

  checkWarehouseFromTo: ValidatorFn = (group: AbstractControl): ValidationErrors | null => {
    let assignTo = group.get('warehouseToId').value;
    let reportTo = group.get('warehouseFromId').value
    if (assignTo === null || reportTo === null) return null;
    return assignTo !== reportTo ? null : { isSame: true }
  }

  get items(): FormArray<FormGroup<AssociateItemFormControls>> {
    return this.form.get('associateItemReqList') as FormArray<FormGroup<AssociateItemFormControls>>;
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

  // Approve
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

    const isValid = (v: any) =>
      v !== null && v !== undefined && v !== '';

    const param = {
      ...this.form.value,
      associateItemReqList: this.form.get('associateItemReqList')?.getRawValue().filter((v: Partial<SWTItemApproveSave>) =>
        isValid(v.sendQty) && isValid(v.movementTicket)
      ).map((v: Partial<SWTItemApproveSave>) => ({
        sendQty: v.sendQty,
        sendPcsPerCarton: v.sendPcsPerCarton,
        sendTotalPcs: v.sendTotalPcs,
        associateItemId: v.id,
        movementTicket: v.movementTicket
      }))
    };

    formData.set('warehouseTransfer', JSON.stringify(param));

    this.utilsService.post(this.utilsService.serverVariableService.SWT_APPROVE_WAREHOUSE_TRANSFER, formData, { toast: true }, true).pipe(
      tap(() => {
        this.utilsService.redirectTo('/users/inventory/stock-warehouse-transfer')
      }),
      takeUntil(this.destroy$)
    ).subscribe();
  }

  // Qty modals

  openQtyModal = (item: Partial<SWTItemApproveSave>, content: TemplateRef<any>, content2MarkaOnly: TemplateRef<any>, isMarkaOnly: boolean, index: number) => {

    this.modalService.open(!isMarkaOnly ? content : content2MarkaOnly, { windowClass: 'modal-xl', centered: true });
    const API = `${this.utilsService.serverVariableService.SWT_GET_MARKA_DATA}`
    this.selectedItemIndex.set(index);

    const param = {
      isCompulsoryMarka: isMarkaOnly,
      warehouseId: this.form.get('warehouseFromId').value,
      itemId: item.itemId,
      // itemType: item.itemType,
      associatedItemId: item.id,

    }

    if (item.itemType !== 'L') {
      param['isWithoutMarkaGroupBy'] = false;
      param['itemType'] = item.itemType;
    }

    if (this.items.at(index).get('isDataLoaded').value) return;

    this.utilsService.post(API, param, null, true).pipe(
      tap((res) => {

        let markaData: SWTMarkaDataApprove[] = []
        let nonMarkaData: SWTNonMarkaData[] = []

        if (isMarkaOnly) {
          markaData = Object.values(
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
                locationTypeId: curr.locationTypeId || null,
                reqQty: curr.reqQty || null,
                reqPcsPerCarton: curr.reqPcsPerCarton || null,
                reqTotalPcs: curr.reqTotalPcs || null,
              });

              acc[curr.marka].totalLooseQty += curr.looseQty ?? 0;
              acc[curr.marka].totalCartonQty += curr.cartonQty ?? 0;
              //non marka keys
              acc[curr.marka].itemName = this.items.at(index).get('itemName').value;
              acc[curr.marka].skuId = this.items.at(index).get('skuId').value;
              acc[curr.marka].formattedName = this.items.at(index).get('formattedName').value;
              acc[curr.marka].itemType = this.items.at(index).get('itemType').value;
              return acc;
            }, {} as Record<string, SWTMarkaDataApprove>)
          );
        } else {
          const groupedByItem = (res || []).reduce((acc, item) => {
            if (!acc[item.itemId]) {
              acc[item.itemId] = [];
            }
            acc[item.itemId].push(item);
            return acc;
          }, {} as Record<number, any[]>);

          nonMarkaData = Object.entries(groupedByItem).map(([itemId, items]: [string, SWTNonMarkaData[]]) => {
            const locations = items.map((item: any) => ({
              marka: item.marka,
              locationType: item.locationType,
              locationTypeId: item.locationTypeId,
              locationName: item.locationName,
              warehouseId: item.warehouseId,
              warehouseName: item.warehouseName,
              looseQty: item.looseQty,
              cartonQty: item.cartonQty,
              piecesPerCarton: item.piecesPerCarton,
              age: item.age || null
            }));

            const totalLooseQty = items.reduce((sum: number, item: any) => sum + (item.looseQty || 0), 0);
            const totalCartonQty = items.reduce((sum: number, item: any) => sum + (item.cartonQty || 0), 0);

            return {
              itemId: +(itemId),
              locations,
              totalLooseQty,
              totalCartonQty,
              itemName: this.items.at(index).get('itemName').value,
              itemType: this.items.at(index).get('itemType').value,
              skuId: this.items.at(index).get('skuId').value,
              reqQty: this.items.at(index).get('reqQty').value,
              reqPcsPerCarton: this.items.at(index).get('reqPcsPerCarton').value,
              reqTotalPcs: this.items.at(index).get('reqTotalPcs').value,
              formattedName: this.items.at(index).get('formattedName').value,
            };
          });
        }
        this.items.at(index).patchValue({ isDataLoaded: true });
        const markaObj = { index, markaData } // marka case
        const nonMarkaObj = { index, nonMarkaData } // non marka case

        if (isMarkaOnly) {
          this.markaData.pushAt(index, markaObj);
        } else {
          this.nonMarkaData.pushAt(index, nonMarkaObj);
        }
      }),
      takeUntil(this.destroy$)
    ).subscribe();
  }

  onSaveMarkaQty = (index: number, modal: any) => {

    if (!this.items.at(index).get('dropLocationId').value) {
      this.utilsService.toasterService.error('Drop location is required!', '', {
        positionClass: 'toast-top-right',
        closeButton: true,
        timeOut: 5000
      });
      return;
    }

    const markaData = this.markaData.get()[index].markaData;
    const isLoose = this.items.at(index).get('itemType').value === 'L';
    const dropLocationId = this.items.at(index).get('dropLocationId').value;

    // Calculate sendQty as sum of (cartonQty * piecesPerCarton + looseQty) for all cases
    const totalQty = markaData.reduce((acc, curr) => {
      return acc + curr.locations.reduce((locAcc, loc) => {
        const carton = loc.cartonField || 0;
        const loose = loc.looseField || 0;
        return locAcc + (carton * (loc.piecesPerCarton || 0)) + loose;
      }, 0);
    }, 0);

    const totalPcs = markaData.reduce((acc, curr) => {
      return acc + curr.locations.reduce((locAcc, loc) => {
        const carton = loc.cartonField || 0;
        const loose = loc.looseField || 0;
        return locAcc + (carton * (loc.piecesPerCarton || 0)) + loose;
      }, 0);
    }, 0);

    const marka = markaData.filter(curr =>
      curr.locations.reduce((locAcc, loc) => {
        const carton = loc.cartonField || 0;
        const loose = loc.looseField || 0;
        return locAcc + carton + loose;
      }, 0) > 0
    ).map(curr => curr.marka).join(',');

    //condition if single marka
    const markaStringSingle = marka.split(',').length === 1;
    const sendPcsPerCarton = markaStringSingle ? markaData.flatMap(v => v.locations.find(loc => loc.cartonField > 0)?.piecesPerCarton).filter(Boolean)[0] : null;

    const movementTicket: AssoItemMovementTicket[] = markaData.flatMap(v =>
      v.locations.filter(q => q.cartonField || q.looseField > 0).map(loc => {
        const hasCarton = loc.cartonField && loc.cartonField > 0;
        const hasLoose = loc.looseField && loc.looseField > 0;

        return {
          qtyCarton: hasCarton ? loc.cartonField : null,
          qtyLoose: hasLoose ? loc.looseField : null,
          marka: v.marka,
          fromLocationId: loc.locationTypeId,
          fromLocationType: loc.locationType,
          toLocationId: dropLocationId,
          toLocationType: "D",
          piecesPerCarton: loc.piecesPerCarton,
          itemId: this.items.at(index).get('itemId').value
        };
      })
    );
    this.items.at(index).patchValue({ sendQty: totalQty, movementTicket, sendTotalPcs: totalPcs, sendPcsPerCarton });
    modal.close();
  }

  onSaveNonMarkaQty = (index: number, modal: any) => {
    if (!this.items.at(index).get('dropLocationId').value) {
      this.utilsService.toasterService.error('Drop location is required!', '', {
        positionClass: 'toast-top-right',
        closeButton: true,
        timeOut: 5000
      });
      return;
    }

    const nonMarkaData = this.nonMarkaData.get()[index].nonMarkaData;
    const isLoose = this.items.at(index).get('itemType').value === 'L';
    const dropLocationId = this.items.at(index).get('dropLocationId').value;

    // Calculate sendQty as sum of (cartonQty * piecesPerCarton + looseQty) for all cases
    const totalQty = nonMarkaData.reduce((acc, curr) => {
      return acc + curr.locations.reduce((locAcc, loc) => {
        const carton = loc.cartonField || 0;
        const loose = loc.looseField || 0;
        return locAcc + (carton * (loc.piecesPerCarton || 0)) + loose;
      }, 0);
    }, 0);

    const totalPcs = nonMarkaData.reduce((acc, curr) => {
      return acc + curr.locations.reduce((locAcc, loc) => {
        const carton = loc.cartonField || 0;
        const loose = loc.looseField || 0;
        return locAcc + (carton * (loc.piecesPerCarton || 0)) + loose;
      }, 0);
    }, 0);

    const sendPcsPerCarton = (() => {
      const pcs = nonMarkaData.flatMap(i => i.locations).filter(l => l.cartonField > 0).map(l => l.piecesPerCarton);
      return pcs.length && Math.max(...pcs) - Math.min(...pcs) < 2 ? pcs[0] : null;
    })();

    const movementTicket: AssoItemMovementTicket[] = nonMarkaData.flatMap(v =>
      v.locations.filter(q => q.cartonField || q.looseField > 0).map(loc => {
        const hasCarton = loc.cartonField && loc.cartonField > 0;
        const hasLoose = loc.looseField && loc.looseField > 0;

        return {
          qtyCarton: hasCarton ? loc.cartonField : null,
          qtyLoose: hasLoose ? loc.looseField : null,
          marka: null,
          fromLocationId: loc.locationTypeId,
          fromLocationType: loc.locationType,
          toLocationId: dropLocationId,
          toLocationType: "D",
          piecesPerCarton: loc.piecesPerCarton,
          itemId: this.items.at(index).get('itemId').value
        };
      })
    );
    this.items.at(index).patchValue({ sendQty: totalQty, sendTotalPcs: totalPcs, movementTicket, sendPcsPerCarton });
    modal.close();
  }

  // Helper function to calculate max allowed loose quantity based on validation rules
  private calculateMaxAllowedLooseQty = (location: any, cartonFieldValue: number = 0): number => {
    const availableCartonQty = location.cartonQty || 0;
    const availableLooseQty = location.looseQty || 0;
    const piecesPerCarton = location.piecesPerCarton || 0;
    if (cartonFieldValue > 0) {
      // Rule 4: Both carton and loose filled
      // Max loose = available loose + (entered carton * piecesPerCarton) - (available carton * piecesPerCarton)
      // But this should be limited to available loose when carton field is within limits


      if (cartonFieldValue <= availableCartonQty) {
        // If carton is within available limit, allow full loose quantity
        const remainingLoose = availableLooseQty + (availableCartonQty - cartonFieldValue) * piecesPerCarton;
        return remainingLoose;
      } else {
        // If carton exceeds available, calculate deficit and subtract from loose
        const deficit = (cartonFieldValue - availableCartonQty) * piecesPerCarton;
        return Math.max(0, availableLooseQty - deficit);
      }
    } else {
      // Rules 1 & 2: Only loose filled
      if (availableLooseQty === 0) {
        // Rule 1: No loose available, use carton converted to pieces
        return availableCartonQty * piecesPerCarton;
      } else {
        // Rule 2: Both loose and carton available
        return (availableCartonQty * piecesPerCarton) + availableLooseQty;
      }
    }
  }

  // Helper function to calculate max allowed carton quantity
  private calculateMaxAllowedCartonQty = (location: any): number => {
    // Rule 3: Max allowed should be number of cartons available per row
    return location.cartonQty || 0;
  }

  onChangeLoose = (event: any, markaIndex: number, locationIndex: number, isMarkaCase: boolean) => {
    const isLoose = this.items.at(this.selectedItemIndex()).get('itemType').value === 'L';
    const value = Number(event) || null;
    const location = isMarkaCase ? this.markaData.get()[this.selectedItemIndex()].markaData[markaIndex].locations[locationIndex] : this.nonMarkaData.get()[this.selectedItemIndex()].nonMarkaData[markaIndex].locations[locationIndex];

    if (isLoose) {
      location.looseField = value;
    } else {
      location.cartonField = value;
    }
    location['totalPcs'] = (location.cartonField || 0) * (location.piecesPerCarton || 0) + (location.looseField || 0);

    if (isMarkaCase) {
      this.markaData.update(a => a);
    } else {
      this.nonMarkaData.update(a => a);
    }
  }
  onChangeCarton = (event: any, markaIndex: number, locationIndex: number, isMarkaCase: boolean) => {
    const value = Number(event) || null;
    const location = isMarkaCase ? this.markaData.get()[this.selectedItemIndex()].markaData[markaIndex].locations[locationIndex] : this.nonMarkaData.get()[this.selectedItemIndex()].nonMarkaData[markaIndex].locations[locationIndex];

    location.cartonField = value;
    location['totalPcs'] = (location.cartonField || 0) * (location.piecesPerCarton || 0) + (location.looseField || 0);
console.log(location);

    if (isMarkaCase) {
      this.markaData.update(a => a);
    } else {
      this.nonMarkaData.update(a => a);
    }
  }

  checkIfInvalidMarka = computed(() => (value: number, markaIndex: number, locationIndex: number, fieldType: 'Carton' | 'Loose'): boolean => {
    const selectedIndex = this.selectedItemIndex();
    const isLoose = this.items.at(selectedIndex).get('itemType')?.value === 'L';
    const location = this.markaData?.get()[selectedIndex]?.markaData[markaIndex]?.locations[locationIndex];

    if (!location || !this.utilsService.isValidValue(value)) {
      return false;
    }

    if (isLoose) {
      // For loose items, we need to determine which field is being validated
      const cartonFieldValue = Number(location.cartonField || 0);
      const looseFieldValue = Number(location.looseField || 0);

      // Check if this is validation for carton field or loose field
      const isValidatingCartonField = fieldType === 'Carton';

      if (isValidatingCartonField) {
        // Validating carton field - use carton validation
        const maxAllowed = this.calculateMaxAllowedCartonQty(location);
        return value > maxAllowed;
      } else {
        // Validating loose field - use loose validation
        const maxAllowed = this.calculateMaxAllowedLooseQty(location, cartonFieldValue);

        return value > maxAllowed;
      }
    } else {
      // For carton items, validate against available carton quantity
      const maxAllowed = this.calculateMaxAllowedCartonQty(location);
      return value > maxAllowed;
    }
  });

  disableIfInvalidMarka = computed(() => {
    const isLoose = this.items.at(this.selectedItemIndex()).get('itemType').value === 'L';
    const markaData = this.markaData?.get()[this.selectedItemIndex()]?.markaData;

    if (!markaData) return true;

    let hasValidEntry = false;
    for (let i = 0; i < markaData.length; i++) {
      const marka = markaData[i];
      for (let j = 0; j < marka.locations.length; j++) {
        const loc = marka.locations[j];

        if (isLoose) {
          // For loose items, check both carton and loose fields
          const cartonValue = loc.cartonField;
          const looseValue = loc.looseField;

          const hasCartonEntry = this.utilsService.isValidValue(cartonValue) && !this.checkIfInvalidMarka()(cartonValue, i, j, 'Carton');
          const hasLooseEntry = this.utilsService.isValidValue(looseValue) && !this.checkIfInvalidMarka()(looseValue, i, j, 'Loose');

          if (hasCartonEntry || hasLooseEntry) {
            hasValidEntry = true;
            break;
          }
        } else {
          // For carton items, only check carton field
          const cartonValue = loc.cartonField;
          if (this.utilsService.isValidValue(cartonValue) && !this.checkIfInvalidMarka()(cartonValue, i, j, 'Carton')) {
            hasValidEntry = true;
            break;
          }
        }
      }
      if (hasValidEntry) break;
    }
    return !hasValidEntry;
  });

  checkIfInvalidNonMarka = computed(() => (value: number, markaIndex: number, locationIndex: number, fieldType: 'Carton' | 'Loose'): boolean => {
    const selectedIndex = this.selectedItemIndex();
    const isLoose = this.items.at(selectedIndex).get('itemType')?.value === 'L';
    const location = this.nonMarkaData?.get()[selectedIndex]?.nonMarkaData[markaIndex]?.locations[locationIndex];

    if (!location || !this.utilsService.isValidValue(value)) {
      return false;
    }

    if (isLoose) {
      // For loose items, we need to determine which field is being validated
      const cartonFieldValue = Number(location.cartonField || 0);
      const looseFieldValue = Number(location.looseField || 0);

      // Check if this is validation for carton field or loose field
      const isValidatingCartonField = fieldType === 'Carton';

      if (isValidatingCartonField) {
        // Validating carton field - use carton validation
        const maxAllowed = this.calculateMaxAllowedCartonQty(location);
        return value > maxAllowed;
      } else {
        // Validating loose field - use loose validation
        const maxAllowed = this.calculateMaxAllowedLooseQty(location, cartonFieldValue);
        return value > maxAllowed;
      }
    } else {
      // For carton items, validate against available carton quantity
      const maxAllowed = this.calculateMaxAllowedCartonQty(location);
      return value > maxAllowed;
    }
  })

  disableIfInvalidNonMarka = computed(() => {
    const isLoose = this.items.at(this.selectedItemIndex()).get('itemType').value === 'L';
    const nonMarkaData = this.nonMarkaData?.get()[this.selectedItemIndex()]?.nonMarkaData;

    if (!nonMarkaData) return true;

    let hasValidEntry = false;
    for (let i = 0; i < nonMarkaData.length; i++) {
      const nonMarka = nonMarkaData[i];
      for (let j = 0; j < nonMarka.locations.length; j++) {
        const loc = nonMarka.locations[j];

        if (isLoose) {
          // For loose items, check both carton and loose fields
          const cartonValue = loc.cartonField;
          const looseValue = loc.looseField;

          const hasCartonEntry = this.utilsService.isValidValue(cartonValue) && !this.checkIfInvalidNonMarka()(cartonValue, i, j, 'Carton');
          const hasLooseEntry = this.utilsService.isValidValue(looseValue) && !this.checkIfInvalidNonMarka()(looseValue, i, j, 'Loose');

          if (hasCartonEntry || hasLooseEntry) {
            hasValidEntry = true;
            break;
          }
        } else {
          // For carton items, only check carton field
          const cartonValue = loc.cartonField;
          if (this.utilsService.isValidValue(cartonValue) && !this.checkIfInvalidNonMarka()(cartonValue, i, j, 'Carton')) {
            hasValidEntry = true;
            break;
          }
        }
      }
      if (hasValidEntry) break;
    }
    return !hasValidEntry;
  });

  onDropLocationChange = (event: any) => {
    this.items.at(this.selectedItemIndex()).patchValue({ dropLocationId: event.value });
  }

  getDropdownActiveInactiveCheck = () => {
    this.dropdown.reason = this.utilsService.filterIsActiveLV(this.dropdown?.reason, this.form.get('reasonMasterId')?.value ?? null)
    this.dropdown.country = this.utilsService.filterIsActive(this.dropdown?.country, this.form.get('contactCountryExtensionId')?.value ?? null);
    this.dropdown.user = this.utilsService.filterIsActiveLV(this.dropdown?.user, this.form.get('pickupPersonId')?.value ?? null);
    this.dropdown.warehouseTo = this.utilsService.filterIsActiveLV(this.dropdown?.warehouseTo, this.form.get('warehouseToId')?.value ?? null);
    this.dropdown.warehouseFrom = this.utilsService.filterIsActiveLV(this.dropdown?.warehouseFrom, this.form.get('warehouseFromId')?.value ?? null);
  }
}
