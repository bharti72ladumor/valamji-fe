import { computed, inject, signal, TemplateRef } from "@angular/core";
import { EnumForSWTStatus } from "@enums/EnumForSWTStatus";
import { EnumForStockBranchTransfer } from "@enums/EnumForStockBranchTransfer.enum";
import { EnumForTicketStatus } from "@enums/EnumForTicketStatus";
import { createArraySignal, createObjectSignal } from "@libs";
import { AllBranchList, AvailableQtyModalData, SbtBranchStock, SBTListingItem, SBTListingMain, SbtWarehouse } from "@modal/SBTBranchStock";
import { StockShiftingTicketStatusData } from "@modal/StockShiftingList";
import { BranchStockPagination } from "@modal/request/BranchStockPagination";
import { NgbModalRef } from "@ng-bootstrap/ng-bootstrap";
import { NgbModalService } from "@service/ngb-modal.service";
import { UtilsService } from "@service/utils.service";
import dayjs from "dayjs";
import saveAs from "file-saver";
import { map, Subject, takeUntil, tap } from "rxjs";

export class SbtService {

  utilsService = inject(UtilsService);
  modalService = inject(NgbModalService)

  enumForTicketStatus = EnumForTicketStatus;
  enumForSWTStatus = EnumForSWTStatus;
  selectedTab = signal<string>(null);
  enumForTabs = EnumForStockBranchTransfer;
  paginationRequest = signal<BranchStockPagination>(null);

  branchStockList = signal<SbtBranchStock[]>([]);
  sbtList = createArraySignal([] as SBTListingMain[]);
  sbtObj = createObjectSignal({} as SBTListingMain);

  allBranches = signal<AllBranchList[]>([]);
  allWarehouse = signal<SbtWarehouse[]>([]);

  stockListEmpty = computed(() => (this.branchStockList() || []).length === 0);
  sbtListEmpty = computed(() => (this.sbtList.get() || []).length === 0);

  destroy$ = new Subject<void>();
  private dateCallCount = 0;

  dropdown = {
    branch: signal<any[]>([]),
    items: signal<any[]>([]),
  }

  constructor() {
    this.paginationRequest.update(a => ({ ...a, pageNo: 1, pageSize: "100", isRequestedByUs: true }));
  }

  tabWiseAPI = () => {
    switch (this.selectedTab()) {
      case this.enumForTabs.BRANCH_STOCK:
        this.getBranchStockList();
        break;
      case this.enumForTabs.REQUESTED_BY_SELF:
        this.getSBTListing();
        break;
      case this.enumForTabs.REQUESTED_TO_US:
        this.getSBTListing();
        break;
    }
  }

  initPagination = () => {
    this.getRequiredData()
    this.onChangeTab(this.enumForTabs.REQUESTED_BY_SELF)
  }

  getRequiredData = () => {
    this.utilsService.get(this.utilsService.serverVariableService.SBT_LISTING_DROPDOWN, null, true).pipe(
      tap(res => {
        this.dropdown.branch.set(res?.branch || []);
        this.dropdown.items.set(res?.items || []);
      })
    ).subscribe()
  }

  getSBTListing = () => {
    const param = this.utilsService.removeKeys(this.paginationRequest(), ['dateRange', 'totalData', 'pagination'])

    this.utilsService.post(this.utilsService.serverVariableService.GET_BRANCH_TRANSFER_PAGE, param, null, true).pipe(
      tap((res) => {
        this.paginationRequest.update(a => ({ ...a, totalData: res?.['totalElements'], pagination: res?.pagination }));
      }),
      map((res) => res?.['content']),
      tap((data: SBTListingMain[]) => {
        this.sbtList.set(data);
        this.expandOnFilter(data);
      }),
      takeUntil(this.destroy$)
    ).subscribe()
  }

  getSBTAssociatedItem = (item: SBTListingMain, index: number) => {

    // check if already loaded
    const current = this.sbtList.get()[index];
    if (current?.loadedChild) return;

    const param = this.utilsService.removeKeys(this.paginationRequest(), ['dateRange', 'totalData', 'pagination'])
    param.branchTransferId = item.id;
    param.branchToId = item.branchToId;

    this.utilsService.post(this.utilsService.serverVariableService.SBT_ASSOCIATED_ITEM_LISTING, param).pipe(

      map((res) => res.data),
      tap((data: SBTListingItem[]) => {
        this.sbtList.updateAt(index, a => ({
          ...a,
          items: data.map(v => ({ ...v, marka: v?.marka ? v.marka.split(',').map((x: string) => x.trim()) : [] })),
          loadedChild: true
        }))
      }),
      takeUntil(this.destroy$)
    ).subscribe()
  }

  // Expand data if any filter applied and data found
  expandOnFilter = (list: SBTListingMain[] = this.sbtList.get(), expandCount: number = 5) => {
    const { searchText, fromDate, toDate } = this.paginationRequest();
    const hasFilters = searchText || fromDate || toDate;

    if (hasFilters && list.length > 0) {
      this.sbtList.update(items =>
        items.map((item, index) => ({ ...item, isExpandItem: index < expandCount, isExpand: index < expandCount }))
      );

      const limitedList = list.slice(0, expandCount);
      for (const item of limitedList) {
        const index = this.sbtList.get().findIndex(i => i.id === item.id);
        if (index !== -1) {
          this.getSBTAssociatedItem(item, index);
        }
      }
    }
  };

  onExpand = (index: number) => {
    this.sbtList.updateAt(index, a => ({ ...a, isExpand: !a.isExpand }))
  }

  onExpandChild = (index: number, item: SBTListingMain) => {
    this.sbtList.updateAt(index, a => ({ ...a, isExpandItem: !a.isExpandItem }))
    if (this.sbtList.get()[index].isExpandItem) {
      this.getSBTAssociatedItem(item, index)
    }
  }

  onExpandToggle = () => {
    this.sbtList.update(a => a.map(item => ({ ...item, isExpand: !item.isExpand })))
  }

  getBranchStockList = () => {

    const param = this.utilsService.removeKeys(this.paginationRequest(), ['totalData', 'pagination']);

    this.utilsService.post(this.utilsService.serverVariableService.BRANCH_STOCK_LISTING, param, null, true).pipe(
      tap((res) => {
        this.paginationRequest.update(a => ({
          ...a,
          pagination: res?.itemList,
          totalData: res?.itemList?.['totalElements']
        }));

        this.branchStockList.set(res?.itemList?.['content']);

        this.branchStockList.update((data) =>
          (data || []).map((a) => ({
            ...a,
            allWarehouseStocks: res?.currentBranchWarehouse || [],
            allBranches: res?.allBranches || []
          }))
        );
        this.allBranches.set(res?.allBranches || []);
        this.allWarehouse.set(res?.currentBranchWarehouse || []);
      }),
      takeUntil(this.destroy$)
    ).subscribe();
  }

  onChangeTab = (value: string) => {
    this.selectedTab.set(value);
    this.sbtList.set([]);

    switch (this.selectedTab()) {
      case this.enumForTabs.BRANCH_STOCK:
        this.paginationRequest.update(a => ({ ...a, pageNo: 1, pageSize: "100" }));
        this.getBranchStockList();
        break;
      case this.enumForTabs.REQUESTED_TO_US:
        this.paginationRequest.update(a => ({ ...a, isRequestedByUs: true }))
        break;
      case this.enumForTabs.REQUESTED_BY_SELF:
        this.paginationRequest.update(a => ({ ...a, isRequestedByUs: false }))
        break;
      default:
        break;
    }
    this.onClear()
  }

  addPageSizeData(event: any) {
    this.paginationRequest.update(a => ({ ...a, pageNo: 1, pageSize: event }));
    this.tabWiseAPI();
  }

  pageNumber(event: any) {
    this.paginationRequest.update(a => ({ ...a, pageNo: event }));
    this.tabWiseAPI();
  }

  // Filter
  onChangeFilter = (event: any, type: 'search' | 'showLowStock' | 'showOutOfStock' | 'date' | 'branchId' | 'itemId', isDateClear?: boolean, isAllClear = false) => {
    switch (type) {
      case 'date':
        this.dateCallCount++;

        // Skip first 2 calls
        if (this.dateCallCount <= 2 && (!event || (event?.start === null && event?.end === null)) && !isAllClear) {
          return;
        }
        if (event?.start === null && event?.end === null && !isDateClear) {
          return;
        }
        const fromDate = event?.start ? dayjs(event['start']).format('YYYY-MM-DD') : null;
        const toDate = event?.end ? dayjs(event['end']).format('YYYY-MM-DD') : null;
        this.paginationRequest.update(a => ({ ...a, dateRange: event, fromDate: fromDate, toDate: toDate }));
        break;
      case 'search':
        this.paginationRequest.update(a => ({ ...a, searchText: event.target.value }));
        break;
      case 'showLowStock':
        this.paginationRequest.update(a => ({ ...a, showLowStock: !event ? null : event }));
        break;
      case 'showOutOfStock':
        this.paginationRequest.update(a => ({ ...a, showOutOfStock: !event ? null : event }));
        break;
      case 'branchId':
        this.paginationRequest.update(a => ({ ...a, branchId: event }));
        break;
      case 'itemId':
        this.paginationRequest.update(a => ({ ...a, itemId: event }));
        break;
    }
    this.destroy$.complete()
    if (!isAllClear) {
      this.tabWiseAPI();
    }
  }

  onClearDateOnly = () => {
    this.paginationRequest.update(a => ({ ...a, fromDate: null, toDate: null, dateRange: null }));
    this.onChangeFilter(null, 'date', true);
  }

  onClear = () => {
    this.dateCallCount = 0;
    switch (this.selectedTab()) {
      case this.enumForTabs.BRANCH_STOCK:
        this.paginationRequest.update(a => ({ ...a, searchText: null, showLowStock: null, showOutOfStock: null }));
        this.getBranchStockList();
        break;
      case this.enumForTabs.REQUESTED_TO_US:
      case this.enumForTabs.REQUESTED_BY_SELF:
        this.paginationRequest.update(a => ({ ...a, fromDate: null, toDate: null, dateRange: null, searchText: null, warehouseId: null, itemId: null, branchId: null }));
        this.onChangeFilter(null, 'date', true, true);
        this.getSBTListing();
        break;
    }
  }

  getAvailableQtyCommonAPI = (itemId: number, index: number, warehouseId: number) => {

    const param = { itemId, warehouseId }

    // const current = this.branchStockList()[index];
    // if (current?.isDataLoaded) return;

    this.utilsService.post(this.utilsService.serverVariableService.AVAILABLE_QTY_OF_ITEM_WISE, param, null, true).pipe(
      tap((res: AvailableQtyModalData[]) => {
        this.branchStockList.update((data) => (data || []).map((a, i) => {
          if (i !== index) return a;
          if (i === index) {
            const availableQtyModalData = res.map(a => {
              return {
                ...a,
                looseQty: a.looseQty || 0,
                totalCartonQty: (a.cartonQty || 0) * (a.piecesPerCarton || 0),
                totalQty: ((a.cartonQty || 0) * (a.piecesPerCarton || 0)) + (a.looseQty || 0)
              }
            });
            return { ...a, availableQtyModalData, isDataLoaded: true }
          }
          return a
        })
        )
      }),
      takeUntil(this.destroy$)
    ).subscribe();
  }

  onRefresh = () => {
    this.tabWiseAPI();
  }

  exportExcel = () => {
    const { searchText, showLowStock, showOutOfStock } = this.paginationRequest()
    const param = { searchText, showLowStock, showOutOfStock }

    let API = null;
    let name = null;
    switch (this.selectedTab()) {
      case this.enumForTabs.BRANCH_STOCK:
        API = this.utilsService.serverVariableService.BRANCH_STOCK_EXCEL;
        name = 'Branch Stock Sheet';
        break;
    }

    this.utilsService.exportReport(param, API).subscribe((data: any) => {
      saveAs(new Blob([data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), `${name}`);
    });
  }

  // Reject 
  openRejectModal = (item: SBTListingMain, content: TemplateRef<any>) => {
    this.sbtObj.set(item);
    this.modalService.open(content);
  }

  onReject = (modal: NgbModalRef) => {
    const id = this.sbtObj.get().id;
    this.utilsService.post(`${this.utilsService.serverVariableService.SBT_REJECT_BRANCH_TRANSFER}?id=${id}`, null, { toast: true }).pipe(
      tap(() => {
        this.modalService.close(modal);
        this.getSBTListing();
      }),
      takeUntil(this.destroy$)
    ).subscribe()
  }

  // Delete, Refresh, Ticket
  getTicketsStatusByTicketTypeAndAssociatedItem = (id: number, associatedItemId: number, index: number, subIndex: number) => {

    // const current = this.stockShiftingList.get()[index].items[subIndex];
    // if (current?.loadedChild) return;

    const param = {
      ticketType: "BT",
      ticketTypeId: id,
      associateItemId: associatedItemId
    }

    this.utilsService.post(this.utilsService.serverVariableService.GET_TICKETS_STATUS_BY_TICKET_TYPE_AND_ASSOCIATED_ITEM, param).pipe(
      map((res) => res.data),
      tap((data: StockShiftingTicketStatusData[]) => {
        this.sbtList.updateAt(index, (item) => {
          const updatedItems = [...item.items];
          updatedItems[subIndex] = { ...updatedItems[subIndex], ticketData: data };
          return { ...item, items: updatedItems, loadedChild: true };
        });
      }),
      takeUntil(this.destroy$)
    ).subscribe()
  }

  openDeleteReqModal = (item: SBTListingMain, content: TemplateRef<any>) => {
    this.sbtObj.set(item);
    this.modalService.open(content);
  }

  onDeleteReq = (modal: NgbModalRef) => {
    const id = this.sbtObj.get().id;
    this.utilsService.delete(`${this.utilsService.serverVariableService.SBT_DELETE_BRANCH_TRANSFER}?id=${id}`, { toast: true }).pipe(
      tap(() => {
        this.modalService.close(modal);
        this.getSBTListing();
      }),
      takeUntil(this.destroy$)
    ).subscribe()
  }

  // Marka Popup details 
  getMarkaDataSBT = (item: SBTListingMain, child: SBTListingItem, index: number, childIndex: number) => {

    const API = `${this.utilsService.serverVariableService.SBT_GET_MARKA_DATA}`

    const param = {
      isCompulsoryMarka: true,
      itemId: child.itemId,
      branchId: item.branchFromId,
      associatedItemId: child.id,
      // itemType: child.itemType === 'C' ? 'C' : null
    }

    this.utilsService.post(API, param, null, true).pipe(
      tap((res: any[]) => {
        // Group by warehouse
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
          const groupedData = Object.values(
            warehouse.data.reduce((acc, curr) => {
              if (!acc[curr.marka]) {
                acc[curr.marka] = {
                  marka: curr.marka,
                  age: curr.age,
                  totalLooseQty: 0,
                  totalCartonQty: 0,
                  locations: [],
                };
              }

              acc[curr.marka].locations.push({
                locationName: curr.locationName,
                locationType: curr.locationType,
                locationTypeId: curr.locationTypeId,
                looseQty: curr.looseQty ?? 0,
                cartonQty: curr.cartonQty ?? 0,
                age: curr.age,
                piecesPerCarton: curr.piecesPerCarton || 0,
                reqQty: curr.reqQty,
                approveQty: curr.approveQty
              });

              acc[curr.marka].totalLooseQty += curr.looseQty ?? 0;
              acc[curr.marka].totalCartonQty += curr.cartonQty ?? 0;

              return acc;
            }, {} as Record<string, any>)
          );

          return {
            warehouseId: warehouse.warehouseId as number,
            warehouseName: warehouse.warehouseName as string,
            markaData: groupedData as any[]
          };
        });

        this.sbtList.updateAt(index, a => ({
          ...a,
          items: a.items.map((item, idx) => idx === childIndex
            ? { ...item, markaDataConverted: warehouseData as any }
            : item)
        }));
      }),
      takeUntil(this.destroy$)
    ).subscribe()
  }
}
