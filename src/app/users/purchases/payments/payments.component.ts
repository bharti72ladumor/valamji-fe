import { Component, computed, effect, inject, OnInit, signal, ViewChild } from '@angular/core';
import { PaymentPagination } from '@modal/request/PaymentPagination';
import { UtilsService } from '@service/utils.service';
import { DaterangepickerDirective } from 'ngx-daterangepicker-material';
import { PAYMENT_TH } from 'src/app/shared/constants/constant';
import dayjs from 'dayjs';
import { PaymentChild, PaymentDTO } from '@modal/Payment';
import { Subject, takeUntil, tap, map, finalize } from 'rxjs';
import saveAs from 'file-saver';
import { EnumForExpenseStatus } from '@enums/EnumForExpenseStatus';
import moment from 'moment';
declare var window: any;

@Component({
  selector: 'app-payments',
  templateUrl: './payments.component.html',
  styleUrls: ['./payments.component.css'],
})
export class PaymentsComponent implements OnInit {

  @ViewChild(DaterangepickerDirective) pickerDirective: DaterangepickerDirective;

  utilsService = inject(UtilsService)
  paymentTH = PAYMENT_TH;
  enumForSortOrder = this.utilsService.enumForSortOrder;

  paginationRequest = signal({} as PaymentPagination);
  paymentList = signal<PaymentDTO[]>([]);
  paymentObj = signal({} as PaymentDTO);
  paymentChildObj = signal({} as PaymentChild);
  isPaymentListEmpty = computed(() => (this.paymentList() || []).length === 0);
  flagForExpandAll = computed(() => this.paymentList().every(item => item.isExpand))

  approveDeclinePaymentModal: any;
  deletePaymentModal: any;

  approveFlag = false;
  enumForPaymentStatus = EnumForExpenseStatus;

  private destroy$ = new Subject<void>();
  private isExpandedIDs: { parentIds: number[], childIds: number[] } = { parentIds: [], childIds: [] };
  private hasDateInit = false;

  supplierDropdown: { id: number, displayName: string, creditAmountRMB: number, debitAmountRMB: number, supplierId: number }[] = [];
  bankGroupDropdown: { id: number, bankName: string, gstNo: string, isActive: boolean }[] = [];

  constructor() {
    effect(() => {
      this.expandCollapse()
    });
  }

  ngOnInit(): void {

    // Current Month Filter
    const dateRange = {
      start: moment().startOf('month'),
      end: moment().endOf('month')
    }
    this.paginationRequest.update(a => ({ ...a, dateRange, fromDate: dateRange.start.format('YYYY-MM-DD'), toDate: dateRange.end.format('YYYY-MM-DD') }));

    this.getRequiredData()
    this.getPaymentList()

    this.approveDeclinePaymentModal = new window.bootstrap.Modal(
      document.getElementById('approveDeclinePaymentModal')
    );

    this.deletePaymentModal = new window.bootstrap.Modal(
      document.getElementById('deletePaymentModal')
    );
  }

  getRequiredData = () => {
    this.utilsService.get(this.utilsService.serverVariableService.PAYMENT_PAGE_REQ).pipe(
      map((res) => res.data),
      this.utilsService.skipEmitIfEmpty(),
      tap((data) => {
        this.supplierDropdown = (data.Suppliers || [])
        this.bankGroupDropdown = (data.bankGroups || [])
      }),
      takeUntil(this.destroy$)
    ).subscribe()
  }

  getPaymentList = () => {

    let ls_param = null
    ls_param = JSON.parse(localStorage.getItem('param'))

    if (!this.utilsService.isNullUndefinedOrBlank(ls_param)) {
      if (ls_param.pageName === 'payment') {
        this.paginationRequest.update(a => ({ ...a, searchText: ls_param.searchText, fromDate: ls_param.fromDate, toDate: ls_param.toDate, registrationId: ls_param.registrationId, bankGroupId: ls_param.bankGroupId }));
        this.isExpandedIDs = ls_param.isExpandedIDs
      }
    }

    const param = this.utilsService.removeKeys(this.paginationRequest(), ['dateRange'])

    this.utilsService.post(this.utilsService.serverVariableService.PAYMENTS_LISTING, param).pipe(
      map(res => res.data),
      tap((data: PaymentDTO[]) => {
        this.paymentList.set(data)
        if (!this.utilsService.isNullUndefinedOrBlank(this.isExpandedIDs.parentIds) && !this.utilsService.isNullUndefinedOrBlank(data)) {
          this.paymentList.update(list =>
            list.map(parent => {
              const isParentExpanded = this.isExpandedIDs.parentIds.includes(parent.supplierId);
              return {
                ...parent,
                isExpand: isParentExpanded,
                payments: !this.utilsService.isNullUndefinedOrBlank(parent.payments) ? parent.payments?.map(child => ({ ...child, isExpand: this.isExpandedIDs.childIds.includes(child.id) })) || [] : []
              }
            })
          );
          this.expandOnFilter()
        }
      }),
      finalize(() => {
        localStorage.removeItem('param')
      }),
      takeUntil(this.destroy$)
    ).subscribe()
  }

  // Date picker functions
  open = () => {
    if (!this.pickerDirective.picker.isShown) {
      this.pickerDirective.open();
    }
  }

  //Filter
  onChangeFilter = (event: any, type: 'date' | 'search' | 'supplier' | 'bankGroup') => {
    switch (type) {
      case 'date':
        if (!this.hasDateInit) {
          this.hasDateInit = true;
          return;
        }
        const fromDate = event.start ? dayjs(event['start']).format('YYYY-MM-DD') : null;
        const toDate = event.end ? dayjs(event['end']).format('YYYY-MM-DD') : null;
        this.paginationRequest.update(a => ({ ...a, dateRange: event, fromDate: fromDate, toDate: toDate }));
        break;
      case 'search':
        this.paginationRequest.update(a => ({ ...a, searchText: event.target.value }));
        break;
      case 'supplier':
        this.paginationRequest.update(a => ({ ...a, registrationId: event }));
        break;
      case 'bankGroup':
        this.paginationRequest.update(a => ({ ...a, bankGroupId: event }));
        break;
    }
    this.destroy$.complete()
    this.getPaymentList()
  }

  // Filters Clear
  onClear = () => {
    this.paginationRequest.update(a => ({ ...a, fromDate: null, toDate: null, dateRange: null, searchText: null, registrationId: null, bankGroupId: null }));
  }

  onExpand = (index: number): void => {
    this.paymentList.update(items =>
      items.map((item, i) => {
        if (i !== index) return item;
        const isExpand = !item.isExpand;
        return {
          ...item, isExpand, payments: item.payments?.map(p => ({ ...p, isExpand: isExpand ? p.isExpand : false })) || []
        };
      })
    );
  }

  onExpandChild = (parentIndex: number, childIndex: number) => {
    this.paymentList.update(items => {
      return items.map((parent, i) => {
        if (i !== parentIndex) return parent;

        return {
          ...parent,
          payments: parent.payments.map((child, j) => {
            if (j !== childIndex) return child;
            return { ...child, isExpand: !child.isExpand };
          })
        };
      });
    });
  };

  onExpandAll = () => {
    const isExpand = !this.paymentList().some(item => item.isExpand);
    this.paymentList.update(items => items.map(item => ({ ...item, isExpand })));
    this.isExpandedIDs.parentIds = isExpand ? this.paymentList().map(item => item.supplierId) : [];
  };

  // Export Excel
  exportReport = () => {

    const param = {
      searchText: this.paginationRequest().searchText,
      fromDate: this.paginationRequest().fromDate,
      toDate: this.paginationRequest().toDate,
      registrationId: this.paginationRequest().registrationId,
      bankGroupId: this.paginationRequest().bankGroupId,
    }

    this.utilsService.exportReport(param, this.utilsService.serverVariableService.PAYMENTS_EXPORT).subscribe((data: any) => {
      saveAs(new Blob([data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), 'Payments Sheet');
    });
  }

  // Redirect to View
  onRedirectToView = (id: number) => {
    this.utilsService.redirectTo(`/users/purchases/payments/view-payment/${id}`);
    this.redirectToDetails();
  }

  redirectToDetails = () => {
    let param = null;
    param = {
      searchText: this.paginationRequest().searchText,
      fromDate: this.paginationRequest().fromDate,
      toDate: this.paginationRequest().toDate,
      registrationId: this.paginationRequest().registrationId,
      bankGroupId: this.paginationRequest().bankGroupId,
      pageName: 'payment',
      isExpandedIDs: this.isExpandedIDs,
    }
    localStorage.setItem('param', JSON.stringify(param))
  }

  onAddPayment = (supplierId: number) => {
    this.utilsService.redirectTo(`/users/purchases/payments/new-payments/${supplierId}`);
    this.redirectToDetails();
  }

  onEditPayment = (id: number) => {
    this.utilsService.redirectTo(`/users/purchases/payments/edit-payments/${id}`);
    this.redirectToDetails();
  }

  expandOnFilter = () => {
    if ((!this.utilsService.isNullUndefinedOrBlank(this.paginationRequest().searchText)) && this.paymentList().length > 0) {
      this.paymentList.update(items => { return items.map(item => ({ ...item, isExpand: true })) })
    }
  }

  openDeletePaymentModal = (child: PaymentChild) => {
    this.paymentChildObj.set(child)
    this.deletePaymentModal.show();
  }

  deletePayment = () => {
    const API = this.utilsService.serverVariableService.PAYMENTS_SAVE_EDIT_DELETE + `?paymentID=${this.paymentChildObj().id}`;

    this.utilsService.delete(API, { toast: true }).pipe(
      this.utilsService.skipEmitIfEmpty(),
      tap(() => {
        this.getPaymentList();
        this.deletePaymentModal.hide();
      }),
      takeUntil(this.destroy$)
    ).subscribe();
  }

  // Approve-Decline
  openApproveDeclineModal = (approveFlag: boolean, item: PaymentDTO, child: PaymentChild) => {
    this.paymentObj.set(item);
    this.paymentChildObj.set(child);
    this.approveFlag = approveFlag;
    this.approveDeclinePaymentModal.show();
  }

  onApproveDeclinePayment = () => {
    let API = null;

    if (this.approveFlag) {
      API = this.utilsService.serverVariableService.PAYMENTS_APPROVE + `?paymentID=${this.paymentChildObj().id}`;
    } else {
      API = this.utilsService.serverVariableService.PAYMENTS_DECLINE + `?paymentID=${this.paymentChildObj().id}`;
    }

    this.utilsService.put(API, null, { toast: true }).pipe(
      tap(() => {
        this.approveDeclinePaymentModal.hide();
        this.getPaymentList();
      }),
      takeUntil(this.destroy$)
    ).subscribe();
  }

  expandCollapse = () => {

    if (!this.paymentList()?.length) {
      return;
    }

    const parentIds: number[] = [];
    const childIds: number[] = [];

    for (const item of this.paymentList()) {
      if (item.isExpand) {
        parentIds.push(item.supplierId);
      }

      if (!this.utilsService.isEmptyObjectOrNullUndefined(item.payments)) {
        for (const p of item.payments) {
          if (p.isExpand) {
            childIds.push(p.id);
          }
        }
      }
    }
    this.isExpandedIDs = { parentIds, childIds };
  }
}
