import { AfterViewInit, Component, computed, inject, OnInit, signal, TemplateRef } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { createArraySignal, disableFieldUtil, FormControlsOf } from '@libs';
import { StockBranchApproveSave, SBTItemApproveSave, SBTMarkaDataApprove, SBTNonMarkaData, SBTAssoItemMovementTicket } from '@modal/StockBranchApprove';
import { SWTAttachments, SWTReq } from '@modal/StockWarehouseTransfer';
import { NgbModalService } from '@service/ngb-modal.service';
import { UtilsService } from '@service/utils.service';
import { mergeMap, Observable, of, Subject, takeUntil, tap, forkJoin, shareReplay } from 'rxjs';
import { OrderUnit } from 'src/app/shared/constants/constant';

type SBTransfer = FormControlsOf<StockBranchApproveSave>;
type AssociateItemFormControls = FormControlsOf<SBTItemApproveSave>;

@Component({
  selector: 'app-new-approval-stock-transfer',
  templateUrl: './new-approval-stock-transfer.component.html',
  styleUrls: ['./new-approval-stock-transfer.component.css']
})
export class NewApprovalStockTransferComponent implements OnInit, AfterViewInit {

  utilsService = inject(UtilsService)
  branchTransferId = signal<number>(null)
  selectedItemIndex = signal<number>(null)
  attachmentsList = createArraySignal<SWTAttachments>([])
  form: FormGroup<SBTransfer>;

  selectedWarehouseTab = signal<number>(null)

  warehouseList = signal<any[]>([])
  selectedWarehouseIndexForModal = signal<number>(null)
  dropLocationList = signal<{ label: string, value: number }[]>([])

  warehouseTabValues = signal<Map<string, { dropLocationId: number | null, transferTo: number | null }>>(new Map())
  transferToListNonMarka = signal<any[]>([])
  transferToList = signal<any[]>([])

  defaultBranchId = signal<number>(null)

  showTransferTo = computed(() => {
    const pickupLocation = this.form.get('pickupLocationWarehouseIds')?.value as any[];
    const selectedWarehouse = this.warehouseList()[this.selectedWarehouseIndexForModal()];
    return !pickupLocation?.includes(selectedWarehouse?.value);
  });

  private modalService = inject(NgbModalService);
  private destroy$ = new Subject<void>();

  markaData = createArraySignal<{ index: number, warehouseData: { warehouseId: number, warehouseName: string, markaData: SBTMarkaDataApprove[] }[] }>([])
  nonMarkaData = createArraySignal<{ index: number, nonMarkaData: SBTNonMarkaData[] }>([])
  dropdownCache = new Map<number, Observable<any[]>>();

  dropdown: SWTReq = {
    items: [],
    reason: [],
    user: [],
    warehouseTo: [],
    warehouseFrom: [],
    country: [],
    orderUnit: OrderUnit,
    dropLocation: [],
    warehouse: []
  }

  // calculete total from signals marka data
  totals = computed(() => {
    const selected = this.selectedItemIndex();
    const data = this.markaData.get()[selected]
    let cartonTotal = 0;
    let looseTotal = 0;

    if (!data) return { cartonTotal, looseTotal };

    // Get current selected warehouse index
    const selectedWarehouseIndex = this.selectedWarehouseIndexForModal() || 0;
    const warehouseData = data.warehouseData?.[selectedWarehouseIndex];

    if (!warehouseData) return { cartonTotal, looseTotal };

    for (const marka of warehouseData.markaData) {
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

  constructor(private route: ActivatedRoute, private fb: FormBuilder) { }

  ngOnInit(): void {
    this.initForm()
    this.branchTransferId.set(this.route.snapshot.params['id'])

    this.form.get('pickupLocationWarehouseIds')?.valueChanges.pipe(
      tap((pickupLocation: number[]) => {
        const warehouse = this.dropdown?.warehouse?.filter(v => pickupLocation?.includes(v.value));
        this.transferToListNonMarka.set(warehouse || []);
        this.transferToList.set(warehouse || []);
      }),
      takeUntil(this.destroy$)
    ).subscribe();
  }

  ngAfterViewInit(): void {
    if (this.branchTransferId()) {
      this.getStockBranchTransferData()
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  getStockBranchTransferData() {

    const API = `${this.utilsService.serverVariableService.SBT_GET_BY_ID_BRANCH_TRANSFER}?id=${this.branchTransferId()}`

    this.utilsService.get(API, null, true).pipe(
      tap((res) => {
        this.form.patchValue({
          ...res,
          contactCountryExtensionId: res.contactExtensionId,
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
            transferTo: this.fb.control(null),
            importPurchaseQty: this.fb.control(item?.importPurchaseQty || null),
            importPurchaseDays: this.fb.control(item?.importPurchaseDays || null),
            importPurchaseDate: this.fb.control(item?.importPurchaseDate || null),
            importPurchaseStatus: this.fb.control(item?.importPurchaseStatus || null),
          }))
        }
      }),
      mergeMap(() => {
        this.getDropdownActiveInactiveCheck()
        this.getRequiredData()
        return of(null);
      }),
      takeUntil(this.destroy$)
    ).subscribe();
  }

  getDropdownList = (warehouseId: number) => {
    if (!warehouseId) return;

    const API = `${this.utilsService.serverVariableService.SWT_DROPDOWN_WAREHOUSE_LIST}?warehouseId=${warehouseId}`

    this.utilsService.get(API, null, true).pipe(
      tap((data) => {
        this.dropLocationList.set(data || []);
      }),
      takeUntil(this.destroy$)
    ).subscribe()
  }

  getDropdownListCached = (warehouseId: number): Observable<any[]> => {
    if (!warehouseId) return of([]);

    if (this.dropdownCache.has(warehouseId)) {
      return this.dropdownCache.get(warehouseId)!;
    }

    const API = `${this.utilsService.serverVariableService.SWT_DROPDOWN_WAREHOUSE_LIST}?warehouseId=${warehouseId}`;

    const cached$ = this.utilsService.get(API, null, true).pipe(
      shareReplay(1)
    );

    this.dropdownCache.set(warehouseId, cached$);
    return cached$;
  }

  getRequiredData = () => {
    this.defaultBranchId.set(this.utilsService.defaultBranch?.id);
    let API = null;
    if (this.defaultBranchId()) {
      API = `${this.utilsService.serverVariableService.REQUIRED_DATA_FOR_BRANCH_TRANSFER}?branchId=${this.defaultBranchId()}`;
    }
    this.utilsService.get(API, null, true).pipe(
      tap((data: SWTReq) => {
        this.dropdown.reason = this.utilsService.transformDropdownItems(data.reason || [])
        this.dropdown.user = this.utilsService.transformDropdownItems(data.user || [])
        this.dropdown.country = this.utilsService.transformDropdownItems(data.country || [])
        this.dropdown.branch = this.utilsService.transformDropdownItems(data.branch || [])
        this.dropdown.warehouse = this.utilsService.transformDropdownItems(data.warehouse || [])
        this.updateTransferToListNonMarka();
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
      branchFromId: this.fb.control(null),
      pickupLocationWarehouseIds: this.fb.control(null, Validators.compose([Validators.required])),
      branchName: this.fb.control(null),
      branchToId: this.fb.control(null),
    });

    // disable date fields
    disableFieldUtil(['createdDate', 'expectedDate', 'branchFromId', 'branchName'], this.form, true)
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

  getDropdownActiveInactiveCheck = () => {
    this.dropdown.reason = this.utilsService.filterIsActiveLV(this.dropdown?.reason, this.form.get('reasonMasterId')?.value ?? null)
    this.dropdown.country = this.utilsService.filterIsActive(this.dropdown?.country, this.form.get('contactCountryExtensionId')?.value ?? null);
    this.dropdown.user = this.utilsService.filterIsActiveLV(this.dropdown?.user, this.form.get('pickupPersonId')?.value ?? null);
  }

  openQtyModal = (item: Partial<SBTItemApproveSave>, content: TemplateRef<any>, content2MarkaOnly: TemplateRef<any>, isMarkaOnly: boolean, index: number) => {

    this.modalService.open(!isMarkaOnly ? content : content2MarkaOnly, { windowClass: 'modal-xl-two', centered: true });
    const API = `${this.utilsService.serverVariableService.SBT_GET_MARKA_DATA}`
    this.selectedItemIndex.set(index);



    const param = {
      isCompulsoryMarka: isMarkaOnly,
      branchId: this.form.get('branchFromId').value,
      itemId: item.itemId,
      associatedItemId: item.id,

    }

    if (item.itemType !== 'L') {
      param['isWithoutMarkaGroupBy'] = false;
      param['itemType'] = item.itemType;
    }

    if (this.items.at(index).get('isDataLoaded').value) {
      this.selectedWarehouseIndexForModal.set(0);
      const savedValues = this.warehouseTabValues().get(`${index}_0`);
      this.items.at(index)?.patchValue({
        dropLocationId: savedValues?.dropLocationId || null,
        transferTo: savedValues?.transferTo || null
      });
      const firstWarehouse = this.warehouseList()[0];
      if (firstWarehouse) {
        this.getDropdownList(firstWarehouse.value);
      }
      return;
    }

    this.utilsService.post(API, param, null, true).pipe(
      tap((res) => {

        let markaData: SBTMarkaDataApprove[] = []
        let nonMarkaData: SBTNonMarkaData[] = []

        if (isMarkaOnly) {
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
          }, {} as Record<number, { warehouseId: number, warehouseName: string, data: any[] }>);

          // Process each warehouse's data
          const warehouseData = Object.values(warehouseGrouped).map((warehouse: { warehouseId: number, warehouseName: string, data: any[] }) => {
            const markaData: SBTMarkaDataApprove[] = Object.values(
              warehouse.data.reduce((acc, curr) => {
                if (!acc[curr.marka]) {
                  acc[curr.marka] = {
                    marka: curr.marka,
                    age: curr.age,
                    totalLooseQty: 0,
                    totalCartonQty: 0,
                    locations: [],
                    warehouseId: curr.warehouseId,
                    warehouseName: curr.warehouseName,
                    itemName: this.items.at(index).get('itemName').value,
                    skuId: this.items.at(index).get('skuId').value,
                    formattedName: this.items.at(index).get('formattedName').value,
                    itemType: this.items.at(index).get('itemType').value
                  };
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

                return acc;
              }, {} as Record<string, SBTMarkaDataApprove>)
            );

            return {
              warehouseId: warehouse.warehouseId as number,
              warehouseName: warehouse.warehouseName as string,
              markaData
            };
          });

          // Update warehouseList with only warehouses that have marka data
          const warehouseListForModal = warehouseData.map(w => ({
            label: w.warehouseName,
            value: w.warehouseId
          }));

          this.warehouseList.set(warehouseListForModal);
          this.selectedWarehouseIndexForModal.set(0); // Default to first warehouse

          // Fetch drop locations for the first warehouse
          if (warehouseListForModal.length > 0) {
            this.getDropdownList(warehouseListForModal[0].value);
          }

          // Store warehouse-grouped data
          markaData = warehouseData[0]?.markaData || [];

          this.items.at(index).patchValue({ isDataLoaded: true });
          const markaObj = { index, warehouseData };
          this.markaData.pushAt(index, markaObj as any);
        } else {
          const groupedByItem = (res || []).reduce((acc, item) => {
            if (!acc[item.itemId]) {
              acc[item.itemId] = [];
            }
            acc[item.itemId].push(item);
            return acc;
          }, {} as Record<number, any[]>);

          const uniqueWarehouseIds: number[] = [...new Set(res.map((item: any) => item.warehouseId).filter(Boolean))] as number[];
          const dropdownRequests = uniqueWarehouseIds.map(warehouseId =>
            this.getDropdownListCached(warehouseId)
          );

          if (dropdownRequests.length > 0) {
            forkJoin(dropdownRequests).pipe(
              tap((dropdownResults) => {
                const warehouseDropdownMap = new Map<number, any[]>();
                uniqueWarehouseIds.forEach((warehouseId, idx) => {
                  warehouseDropdownMap.set(warehouseId, dropdownResults[idx] || []);
                });

                nonMarkaData = Object.entries(groupedByItem).map(([itemId, items]: [string, SBTNonMarkaData[]]) => {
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
                    age: item.age || null,
                    dropdownLocation: warehouseDropdownMap.get(item.warehouseId) || []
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

                this.items.at(index).patchValue({ isDataLoaded: true });
                const nonMarkaObj = { index, nonMarkaData };
                this.nonMarkaData.pushAt(index, nonMarkaObj);
              }),
              takeUntil(this.destroy$)
            ).subscribe();
          }
        }
      }),
      takeUntil(this.destroy$)
    ).subscribe();
  }

  onSaveMarkaQty = (index: number, modal: any) => {

    const currentTabIndex = this.selectedWarehouseIndexForModal();
    if (currentTabIndex !== null) {
      const values = this.warehouseTabValues();
      values.set(`${index}_${currentTabIndex}`, {
        dropLocationId: this.items.at(index)?.get('dropLocationId')?.value || null,
        transferTo: this.items.at(index)?.get('transferTo')?.value || null
      });
      this.warehouseTabValues.set(new Map(values));
    }

    const allWarehouseData = this.markaData.get()[index]?.warehouseData || [];

    const savedValues = this.warehouseTabValues();

    const pickupLocationIds = (this.form.get('pickupLocationWarehouseIds')?.value as number[]) || [];
    const validationErrors: string[] = [];

    for (let warehouseIdx = 0; warehouseIdx < allWarehouseData.length; warehouseIdx++) {
      const warehouseData = allWarehouseData[warehouseIdx];
      const warehouseName = warehouseData.warehouseName || `Warehouse ${warehouseIdx + 1}`;

      const hasQtyEntered = (warehouseData.markaData || []).some(marka =>
        marka.locations.some(loc => (loc.cartonField && loc.cartonField > 0) || (loc.looseField && loc.looseField > 0))
      );

      if (hasQtyEntered) {
        const tabValues = savedValues.get(`${index}_${warehouseIdx}`);
        const missingFields: string[] = [];

        if (!tabValues?.dropLocationId) {
          missingFields.push('Drop Location');
        }

        const isPickupLocation = pickupLocationIds.includes(warehouseData.warehouseId);
        if (!isPickupLocation && !tabValues?.transferTo) {
          missingFields.push('Transfer To');
        }

        if (missingFields.length > 0) {
          validationErrors.push(`${warehouseName}: ${missingFields.join(' & ')} is required`);
        }
      }
    }

    if (validationErrors.length > 0) {
      this.utilsService.toasterService.error(validationErrors[0], '', {
        positionClass: 'toast-top-right',
        closeButton: true,
        timeOut: 5000,
      });
      return;
    }

    const allMarkaData = allWarehouseData.flatMap((warehouseData, warehouseIdx) => {
      const tabValues = savedValues.get(`${index}_${warehouseIdx}`);

      return (warehouseData.markaData || []).map(marka => ({
        ...marka,
        warehouseDropLocationId: tabValues?.dropLocationId || null,
        warehouseTransferTo: tabValues?.transferTo || null
      }));
    });

    const totalQty = allMarkaData.reduce((acc, curr) => {
      return acc + curr.locations.reduce((locAcc, loc) => {
        const carton = loc.cartonField || 0;
        const loose = loc.looseField || 0;
        return locAcc + (carton * (loc.piecesPerCarton || 0)) + loose;
      }, 0);
    }, 0);

    const totalPcs = allMarkaData.reduce((acc, curr) => {
      return acc + curr.locations.reduce((locAcc, loc) => {
        const carton = loc.cartonField || 0;
        const loose = loc.looseField || 0;
        return locAcc + (carton * (loc.piecesPerCarton || 0)) + loose;
      }, 0);
    }, 0);

    const marka = allMarkaData.filter(curr =>
      curr.locations.reduce((locAcc, loc) => {
        const carton = loc.cartonField || 0;
        const loose = loc.looseField || 0;
        return locAcc + carton + loose;
      }, 0) > 0
    ).map(curr => curr.marka).join(',');

    //condition if single marka
    const markaStringSingle = marka.split(',').length === 1;
    const sendPcsPerCarton = markaStringSingle ? allMarkaData.flatMap(v => v.locations.find(loc => loc.cartonField > 0)?.piecesPerCarton).filter(Boolean)[0] : null;

    const movementTicket: SBTAssoItemMovementTicket[] = allMarkaData.flatMap(v =>
      v.locations.filter(q => q.cartonField || q.looseField > 0).map(loc => {
        const hasCarton = loc.cartonField && loc.cartonField > 0;
        const hasLoose = loc.looseField && loc.looseField > 0;

        return {
          qtyCarton: hasCarton ? loc.cartonField : null,
          qtyLoose: hasLoose ? loc.looseField : null,
          marka: v.marka,
          fromLocationId: loc.locationTypeId,
          fromLocationType: loc.locationType,
          toLocationId: v.warehouseDropLocationId || null,
          toLocationType: "D",
          piecesPerCarton: loc.piecesPerCarton,
          itemId: this.items.at(index).get('itemId').value,
          transferToType: "WT",
          transferTo: v.warehouseTransferTo || null,
        };
      })
    );
    this.items.at(index).patchValue({ sendQty: totalQty, movementTicket, sendTotalPcs: totalPcs, sendPcsPerCarton });
    modal.close();
  }

  onSaveNonMarkaQty = (index: number, modal: any) => {
    const nonMarkaData = this.nonMarkaData.get()[index].nonMarkaData;
    const pickupLocationIds = (this.form.get('pickupLocationWarehouseIds')?.value as number[]) || [];

    const hasInvalidRow = nonMarkaData.some(item =>
      item.locations.some(loc => {
        const hasQty = (loc.cartonField > 0) || (loc.looseField > 0);
        if (!hasQty) return false;
        if (!loc.toLocationId) return true;
        const isPickup = pickupLocationIds.includes(loc.warehouseId);
        if (!isPickup && !loc.transferTo) return true;
        return false;
      })
    );

    if (hasInvalidRow) return;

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

    const movementTicket: SBTAssoItemMovementTicket[] = nonMarkaData.flatMap(v =>
      v.locations.filter(q => q.cartonField || q.looseField > 0).map(loc => {
        const hasCarton = loc.cartonField && loc.cartonField > 0;
        const hasLoose = loc.looseField && loc.looseField > 0;

        return {
          qtyCarton: hasCarton ? loc.cartonField : null,
          qtyLoose: hasLoose ? loc.looseField : null,
          marka: null,
          fromLocationId: loc.locationTypeId,
          fromLocationType: loc.locationType,
          toLocationId: loc?.toLocationId,
          toLocationType: "D",
          piecesPerCarton: loc.piecesPerCarton,
          itemId: this.items.at(index).get('itemId').value,
          transferTo: loc?.transferTo || null,
          transferToType: "WT"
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

    let location;
    if (isMarkaCase) {
      const selectedWarehouseIndex = this.selectedWarehouseIndexForModal() || 0;
      const warehouseData = this.markaData.get()[this.selectedItemIndex()]?.warehouseData?.[selectedWarehouseIndex];
      location = warehouseData?.markaData[markaIndex]?.locations[locationIndex];
    } else {
      location = this.nonMarkaData.get()[this.selectedItemIndex()].nonMarkaData[markaIndex].locations[locationIndex];
    }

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

    let location;
    if (isMarkaCase) {
      const selectedWarehouseIndex = this.selectedWarehouseIndexForModal() || 0;
      const warehouseData = this.markaData.get()[this.selectedItemIndex()]?.warehouseData?.[selectedWarehouseIndex];
      location = warehouseData?.markaData[markaIndex]?.locations[locationIndex];
    } else {
      location = this.nonMarkaData.get()[this.selectedItemIndex()].nonMarkaData[markaIndex].locations[locationIndex];
    }

    location.cartonField = value;
    location['totalPcs'] = (location.cartonField || 0) * (location.piecesPerCarton || 0) + (location.looseField || 0);

    if (isMarkaCase) {
      this.markaData.update(a => a);
    } else {
      this.nonMarkaData.update(a => a);
    }
  }

  checkIfInvalidMarka = computed(() => (value: number, markaIndex: number, locationIndex: number, fieldType: 'Carton' | 'Loose'): boolean => {
    const selectedIndex = this.selectedItemIndex();
    const isLoose = this.items.at(selectedIndex).get('itemType')?.value === 'L';

    const selectedWarehouseIndex = this.selectedWarehouseIndexForModal() || 0;
    const warehouseData = this.markaData?.get()[selectedIndex]?.warehouseData?.[selectedWarehouseIndex];
    const location = warehouseData?.markaData[markaIndex]?.locations[locationIndex];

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

    const selectedWarehouseIndex = this.selectedWarehouseIndexForModal() || 0;
    const warehouseData = this.markaData?.get()[this.selectedItemIndex()]?.warehouseData?.[selectedWarehouseIndex];
    const markaData = warehouseData?.markaData;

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

  changeWarehouseTab(modalIndex: number) {
    const previousIndex = this.selectedWarehouseIndexForModal();
    const selectedIndex = this.selectedItemIndex();

    if (previousIndex !== null && selectedIndex !== null) {
      const values = this.warehouseTabValues();
      values.set(`${selectedIndex}_${previousIndex}`, {
        dropLocationId: this.items.at(selectedIndex)?.get('dropLocationId')?.value || null,
        transferTo: this.items.at(selectedIndex)?.get('transferTo')?.value || null
      });
      this.warehouseTabValues.set(new Map(values));
    }

    this.selectedWarehouseIndexForModal.set(modalIndex);

    const selectedWarehouse = this.warehouseList()[modalIndex];
    if (selectedWarehouse) {
      const savedValues = this.warehouseTabValues().get(`${selectedIndex}_${modalIndex}`);
      if (savedValues && selectedIndex !== null) {
        this.items.at(selectedIndex)?.patchValue({
          dropLocationId: savedValues.dropLocationId,
          transferTo: savedValues.transferTo
        });
      } else {
        this.items.at(selectedIndex)?.patchValue({
          dropLocationId: null,
          transferTo: null
        });
      }
      this.getDropdownList(selectedWarehouse.value);
    }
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
      associateItemReqList: this.form.get('associateItemReqList')?.getRawValue().filter((v: Partial<SBTItemApproveSave>) =>
        isValid(v.sendQty) && isValid(v.movementTicket)
      ).map((v: Partial<SBTItemApproveSave>) => ({
        sendQty: v.sendQty,
        sendPcsPerCarton: v.sendPcsPerCarton,
        sendTotalPcs: v.sendTotalPcs,
        associateItemId: v.id,
        movementTicket: v.movementTicket
      }))
    };

    formData.set('branchTransfer', JSON.stringify(param));
    this.utilsService.post(this.utilsService.serverVariableService.SBT_APPROVE_BRANCH_TRANSFER, formData, { toast: true }, true).pipe(
      tap(() => {
        this.utilsService.redirectTo('/users/inventory/stock-branch-transfer')
      }),
      takeUntil(this.destroy$)
    ).subscribe();
  }

  updateTransferToListNonMarka() {
    const pickupLocation = this.form.get('pickupLocationWarehouseIds')?.value as number[];
    const warehouse = this.dropdown?.warehouse?.filter(v => pickupLocation?.includes(v.value));
    this.transferToListNonMarka.set(warehouse || []);
    this.transferToList.set(warehouse || []);
  }

  disableTransferListMarka(warehouseId: number) {
    const pickupLocation = this.form.get('pickupLocationWarehouseIds')?.value as number[];
    return pickupLocation?.includes(warehouseId);
  }

  resetItemDataLoad() {
    this.items.controls.forEach((control) => {
      control.patchValue({ isDataLoaded: false, transferTo: null, dropLocationId: null, sendQty: null, sendPcsPerCarton: null, sendTotalPcs: null, movementTicket: [] });
    });
  }
}
