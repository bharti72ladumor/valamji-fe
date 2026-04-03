import { computed, inject, Injectable, signal } from '@angular/core';
import { EnumForMismatch } from '@enums/EnumForMismatch.enum';
import { MismatchPagination } from '@modal/request/MismatchPagination';
import { CreditLimitMismatch, SalesPriceMismatch } from '@modal/SalesPriceMismatch';
import { NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { NgbModalService } from '@service/ngb-modal.service';
import { UtilsService } from '@service/utils.service';
import dayjs from 'dayjs';
import { map, Subject, takeUntil, tap } from 'rxjs';

export type MismatchAction = 'approve' | 'decline' | 'delete';

export const MISMATCH_ACTION_CONFIG: Record<MismatchAction, { icon: string; title: string; message: string; confirmLabel: string; modalClass: string }> = {
  approve: { icon: 'th th-bold-tick-circle', title: 'Are You Sure?', message: 'Do you want to approve this', confirmLabel: 'Yes, Approve', modalClass: 'modal-approve' },
  decline: { icon: 'th th-bold-slash', title: 'Are You Sure?', message: 'Do you want to decline this', confirmLabel: 'Yes, Decline', modalClass: 'modal-reject' },
  delete: { icon: 'th th-bold-trash', title: 'Are You Sure?', message: 'You want to delete this', confirmLabel: 'Delete', modalClass: 'modal-reject' },
};

@Injectable()
export class MismatchService {

  readonly utilsService = inject(UtilsService);
  readonly modalService = inject(NgbModalService);

  selectedTab = signal<string>(null);
  enumForTabs = EnumForMismatch;

  currentAction = signal<MismatchAction>(null);
  actionConfig = MISMATCH_ACTION_CONFIG;

  salePriceMismatchList = signal<SalesPriceMismatch[]>([]);
  salesPriceMismatchObj = signal<SalesPriceMismatch>(null);
  creditLimitList = signal<CreditLimitMismatch[]>([]);
  creditLimitObj = signal<CreditLimitMismatch>(null);

  paginationRequest = signal<MismatchPagination>(null);

  isTabCreditLimit = computed(() => this.selectedTab() === this.enumForTabs.CREDIT_LIMIT);
  isSalesPriceMismatch = computed(() => this.selectedTab() === this.enumForTabs.SALE_PRICE_MISMATCH);

  dateCallCount = 0;
  destroy$ = new Subject<void>();

  constructor() {
    this.paginationRequest.update(a => ({ ...a, pageNo: 1, pageSize: "100" }));
  }

  initTab = () => {
    this.onChangeTab(this.enumForTabs.SALE_PRICE_MISMATCH);
  }

  onClear = () => {
    this.dateCallCount = 0;
    switch (this.selectedTab()) {
      case this.enumForTabs.SALE_PRICE_MISMATCH:
        this.paginationRequest.update(a => ({ ...a, fromDate: null, toDate: null, dateRange: null, searchText: null }));
        this.getSalePriceMismatchList();
        break;
      case this.enumForTabs.CREDIT_LIMIT:
        this.paginationRequest.update(a => ({ ...a, fromDate: null, toDate: null, dateRange: null, searchText: null }));
        this.getCreditLimitList();
        break;
    }
  }

  // Filter
  onChangeFilter = (event: any, type: 'search' | 'date', isDateClear?: boolean, isAllClear = false) => {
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
    }
    this.destroy$.complete()
    if (!isAllClear) {
      this.tabWiseAPI();
    }
  }

  tabWiseAPI = () => {
    this.destroy$ = new Subject<void>();
    switch (this.selectedTab()) {
      case this.enumForTabs.SALE_PRICE_MISMATCH:
        this.getSalePriceMismatchList();
        break;
      case this.enumForTabs.CREDIT_LIMIT:
        this.getCreditLimitList();
        break;
    }
  }

  getSalePriceMismatchList = () => {
    const param = this.utilsService.removeKeys(this.paginationRequest(), ['dateRange', 'totalData', 'pagination'])

    this.utilsService.post(this.utilsService.serverVariableService.DRAFT_PAGE_SALES_PRICE_MISMATCH, param, null, true).pipe(
      tap((res) => {
        this.paginationRequest.update(a => ({ ...a, totalData: res?.['totalElements'], pagination: res?.pagination }));
      }),
      map((res) => res?.['content']),
      tap((data: SalesPriceMismatch[]) => {
        this.salePriceMismatchList.set(data);
      }),
      takeUntil(this.destroy$)
    ).subscribe()
  }

  getCreditLimitList = () => {
    const param = this.utilsService.removeKeys(this.paginationRequest(), ['dateRange', 'totalData', 'pagination'])

    this.utilsService.post(this.utilsService.serverVariableService.CREDIT_LIMIT_LIST, param, null, true).pipe(
      tap((res) => {
        this.paginationRequest.update(a => ({ ...a, totalData: res?.['totalElements'], pagination: res?.pagination }));
      }),
      map((res) => res?.['content']),
      tap((data: any[]) => {
        this.creditLimitList.set(data);
      }),
      takeUntil(this.destroy$)
    ).subscribe()
  }

  onChangeTab = (value: string) => {
    this.selectedTab.set(value);
    switch (this.selectedTab()) {
      case this.enumForTabs.SALE_PRICE_MISMATCH:
      case this.enumForTabs.CREDIT_LIMIT:
        this.paginationRequest.update(a => ({ ...a, pageNo: 1, pageSize: "100" }));
        break;
    }
    this.onClear();
  }

  onRefresh = () => {
    this.tabWiseAPI();
  }

  openActionModal = (item: SalesPriceMismatch | CreditLimitMismatch, action: MismatchAction, content: any) => {
    this.salesPriceMismatchObj.set(item as SalesPriceMismatch);
    this.creditLimitObj.set(item as CreditLimitMismatch)
    this.currentAction.set(action);
    this.modalService.open(content);
  }

  onConfirmAction = (modal: NgbModalRef) => {
    switch (this.currentAction()) {
      case 'approve':
        this.approveCreditLimit(true)
        break;
      case 'decline':
        this.approveCreditLimit(false)
        break;
      case 'delete':
        this.deleteSalesPriceMismatch();
        break;
    }
    this.modalService.close(modal);
  }

  approveCreditLimit = (isApproved: boolean) => {
    const param = {
      id: this.creditLimitObj().id,
      isApproved
    }
    this.utilsService.post(`${this.utilsService.serverVariableService.APPROVE_CREDIT_LIMIT}`, param, { toast: true }).pipe(
      tap(() => {
        this.tabWiseAPI();
      }),
      takeUntil(this.destroy$)
    ).subscribe()
  }

  deleteSalesPriceMismatch = () => {
    const id = this.salesPriceMismatchObj()?.id;
    this.utilsService.delete(`${this.utilsService.serverVariableService.DELETE_SALES_PRICE_MISMATCH}?id=${id}`, { toast: true }).pipe(
      tap(() => {
        this.getSalePriceMismatchList();
      }),
      takeUntil(this.destroy$)
    ).subscribe()
  }

  addPageSizeData(event: any) {
    this.paginationRequest.update(a => ({ ...a, pageNo: 1, pageSize: event }));
    this.tabWiseAPI();
  }

  pageNumber(event: any) {
    this.paginationRequest.update(a => ({ ...a, pageNo: event }));
    this.tabWiseAPI();
  }

  onClearDateOnly = () => {
    this.paginationRequest.update(a => ({ ...a, fromDate: null, toDate: null, dateRange: null }));
    this.onChangeFilter(null, 'date', true);
  }
}
