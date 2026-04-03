import { Component, inject, Input, OnInit, SimpleChanges, ViewChild } from '@angular/core';
import { createArraySignal, createObjectSignal } from '@libs';
import { UtilsService } from '@service/utils.service';
import dayjs from 'dayjs';
import { DaterangepickerDirective } from 'ngx-daterangepicker-material';
import { Subject, takeUntil, tap, map} from 'rxjs';
import { saveAs } from 'file-saver';

export interface SalesHistoryReq {
    searchText: string;
    fromDate: string;
    toDate: string;
    customerId : number;
    dateRange: any;
    pageSize?: string;
    pageNo?: number;
    totalData?: number;
}

export interface SaleHistoryListing {
    // id: number,
    soDate: any,
    salesOrderNo: string,
    customerName: string,
    qtySold: number,
    price: number
    total: number,
    soStatus: string;
}

@Component({
  selector: 'app-item-details-sales-history',
  templateUrl: './item-details-sales-history.component.html',
  styleUrls: ['./item-details-sales-history.component.scss']
})
export class ItemDetailsSalesHistoryComponent implements OnInit {

    @ViewChild(DaterangepickerDirective, { static: true }) pickerDirective: DaterangepickerDirective;
    @Input({ alias: 'itemId', required: true }) itemId: number;
    salesHistoryReq = createObjectSignal({} as SalesHistoryReq);
    salesHistoryList = createArraySignal([] as SaleHistoryListing[]);
    utilsService = inject(UtilsService)
    destroy$ = new Subject<void>();
    customers = [];
    pagination: any;
    private dateCallCount = 0;
    
    constructor() { 
    }

    ngOnChanges(changes: SimpleChanges): void {
        this.salesHistoryReq.update(a => ({ ...a, pageNo: 1, pageSize: "100", dateRange: null }));
        this.getsalesHistory();
    }

    ngOnInit(): void {
    }

    getsalesHistory() {
        const param = this.utilsService.removeKeys(this.salesHistoryReq.get(), ['dateRange']);
        let API = this.utilsService.serverVariableService.GET_SALES_HISTORY;
        param['itemId'] = this.itemId;
        this.utilsService.post(API, param, null, true).pipe(
            tap((res) => {
                this.customers = res['customer'];
            }),
            map((res) => res?.['salesHistory']),
            tap((data: any[]) => {
                this.salesHistoryReq.update(a => ({ ...a, totalData: data?.['totalElements'] }));
                this.salesHistoryList.set(data['content'] || []);
            }),
            takeUntil(this.destroy$)
        ).subscribe()
    }

    onClearDateOnly = () => {
        this.salesHistoryReq.update(a => ({ ...a, fromDate: null, toDate: null, dateRange: null }));
        this.onChangeFilter(null, 'date', true);
    }

    onChangeFilter = (event: any, type: 'date' | 'search' | 'customerId', isDateClear = false) => {
        switch (type) {
            case 'date':
                this.dateCallCount++;
                if (this.dateCallCount <= 2 && (!event || (event?.start === null && event?.end === null))) {
                    return;
                }
                if (event?.start === null && event?.end === null && !isDateClear) {
                    return;
                }
                const fromDate = event?.start ? dayjs(event['start']).format('YYYY-MM-DD') : null;
                const toDate = event?.end ? dayjs(event['end']).format('YYYY-MM-DD') : null;
                this.salesHistoryReq.update(a => ({ ...a, dateRange: event, fromDate: fromDate, toDate: toDate }))
                break;
            case 'search':
                this.salesHistoryReq.update(a => ({ ...a, searchText: event.target.value }));
                break;
            case 'customerId':
                this.salesHistoryReq.update(a => ({ ...a, customerId: event }));
                break;
        }
        this.getsalesHistory();
    }

    open(): void {
        if(!this.pickerDirective.picker.isShown) {
            this.pickerDirective.open();
        } else this.pickerDirective.hide()
    }

    addPageSizeData(event: any) {
        this.salesHistoryReq.update(a => ({ ...a, pageNo: 1, pageSize: event }));
        this.getsalesHistory();
    }

    pageNumber(event: any) {
        this.salesHistoryReq.update(a => ({ ...a, pageNo: event }));
        this.getsalesHistory();
    }

    exportReport(isDetail: boolean) {
        const param = this.utilsService.removeKeys(this.salesHistoryReq.get(), ['dateRange']);
        let API = this.utilsService.serverVariableService.EXPORT_SALES_HISTORY;
        param['itemId'] = this.itemId ;
    
        this.utilsService.exportReport(param, API).subscribe((data: any) => {
            saveAs(new Blob([data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), 'Sales History');
        });
    }

    onClear = () => {
        this.salesHistoryReq.update(a => ({ ...a, customerId: null, searchText: null, fromDate: null, toDate: null, dateRange: null }));
        this.getsalesHistory();
    }
}
