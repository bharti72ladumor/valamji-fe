import { Component, inject, Input, OnChanges, SimpleChanges, ViewChild } from '@angular/core';
import { createArraySignal, createObjectSignal } from '@libs';
import dayjs from 'dayjs';
import { DaterangepickerDirective } from 'ngx-daterangepicker-material';
import { takeUntil, tap, map, Subject } from 'rxjs';
import { POImportItem } from 'src/app/models/POImportItem';
import { UtilsService } from 'src/app/shared/services/utils.service';
import { saveAs } from 'file-saver';

export interface PurchaseHistoryReq {
    searchText: string;
    fromDate: string;
    toDate: string;
    supplierId : number;
    dateRange: any;
    pageSize?: string;
    pageNo?: number;
    totalData?: number;
}

export interface PurchaseHistoryListing {
    // id: number,
    poImportDate: any,
    purchaseOrder: string,
    supplierName: string,
    totalCartons: number,
    pricePerCarton: number
    totalAmount: number,
}

@Component({
  selector: 'app-item-details-purchase-history',
  templateUrl: './item-details-purchase-history.component.html',
  styleUrls: ['./item-details-purchase-history.component.scss']
})
export class ItemDetailsPurchaseHistoryComponent implements OnChanges {

    @ViewChild(DaterangepickerDirective, { static: true }) pickerDirective: DaterangepickerDirective;
    @Input({ alias: 'itemId', required: true }) itemId: number;
    poHistoryReq = createObjectSignal({} as PurchaseHistoryReq);
    poHistoryList = createArraySignal([] as PurchaseHistoryListing[]);
    utilsService = inject(UtilsService)
    destroy$ = new Subject<void>();
    suppliers  = [];
    dateCallCount = 0;
    
    constructor() { }

    ngOnChanges(changes: SimpleChanges): void {
        this.getPurchaseHistory();
    }

    getPurchaseHistory() {
        const param = this.utilsService.removeKeys(this.poHistoryReq.get(), ['dateRange']);
            let API = this.utilsService.serverVariableService.GET_PURCAHSE_HISTORY;
            param['itemId'] = this.itemId ;
            this.utilsService.post(API, param, null, true).pipe(tap((res) => {
                this.suppliers = res['supplier'];
            }),
            map((res) => res?.['poHistory']),
            tap((data: any[]) => {
                this.poHistoryReq.update(a => ({ ...a, totalData: data?.['totalElements'] }));
                this.poHistoryList.set(data['content'] || []);
            }),
            takeUntil(this.destroy$)
            ).subscribe()
    }

    trackBy(index: number, name: POImportItem): number {
        return name.id;
    }


    open(): void {
        if (!this.pickerDirective.picker.isShown) {
        this.pickerDirective.open();
        } else this.pickerDirective.hide()
    }

    onChangeFilter = (event: any, type: 'date' | 'search' | 'supplierId', isDateClear = false) => {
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
                this.poHistoryReq.update(a => ({ ...a, dateRange: event, fromDate: fromDate, toDate: toDate }))
                break;
            case 'search':
                this.poHistoryReq.update(a => ({ ...a, searchText: event.target.value }));
                break;
            case 'supplierId':
                this.poHistoryReq.update(a => ({ ...a, supplierId: event }));
                break;
        }
        this.getPurchaseHistory();
    }

    addPageSizeData(event: any) {
        this.poHistoryReq.update(a => ({ ...a, pageNo: 1, pageSize: event }));
        this.getPurchaseHistory();
    }

    pageNumber(event: any) {
        this.poHistoryReq.update(a => ({ ...a, pageNo: event }));
        this.getPurchaseHistory();
    }

    
    onClearDateOnly = () => {
        this.poHistoryReq.update(a => ({ ...a, fromDate: null, toDate: null, dateRange: null }));
        this.onChangeFilter(null, 'date', true);
    }

    exportReport() {
        const param = this.utilsService.removeKeys(this.poHistoryReq.get(), ['dateRange']);
        let API = this.utilsService.serverVariableService.EXPORT_PURCHASE_HISTORY;
        param['itemId'] = this.itemId ;
    
        this.utilsService.exportReport(param, API).subscribe((data: any) => {
            saveAs(new Blob([data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), 'Purchase History');
        });
    }

    onClear = () => {
        this.poHistoryReq.update(a => ({ ...a, supplierId: null, searchText: null, fromDate: null, toDate: null, dateRange: null }));
        this.getPurchaseHistory();
    }
}
