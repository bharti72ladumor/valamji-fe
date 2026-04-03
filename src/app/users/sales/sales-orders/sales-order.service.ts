import { computed, inject, Injectable, signal, TemplateRef } from "@angular/core";
import { FormControl, FormGroup, Validators } from "@angular/forms";
import { EnumForDeliveryTypes } from "@enums/EnumForDeliveryTypes";
import { EnumForDispatchStatus } from "@enums/EnumForDispatchStatus";
import { EnumForInquiryType } from "@enums/EnumForInquiryType";
import { EnumForOrderUnit } from "@enums/EnumForOrderUnit.enum";
import { EnumForSalesOrderSaveStatus } from "@enums/EnumForSalesOrderSaveStatus";
import { EnumForSalesOrderTabs } from "@enums/EnumForSalesOrderTabs";
import { EnumForTicketStatus } from "@enums/EnumForTicketStatus";
import { createObjectSignal, createArraySignal } from "@libs";
import { SalesPagination } from "@modal/request/SalesPagination";
import { InquiryListing, InquiryListingItem } from "@modal/SalesInquiry";
import { SalesOrderItemDraftListing, SODraftPage } from "@modal/SODraft";
import { StockShiftingTicketStatusData } from "@modal/StockShiftingList";
import { NgbModalRef } from "@ng-bootstrap/ng-bootstrap";
import { NgbModalService } from "@service/ngb-modal.service";
import { UtilsService } from "@service/utils.service";
import dayjs from "dayjs";
import saveAs from "file-saver";
import moment from "moment";
import { CountdownConfig } from "ngx-countdown";
import { map, Subject, takeUntil, tap } from "rxjs";
import { UPCOMING_SO_STOCK } from "src/app/shared/constants/constant";

interface DropdownData {
    customerLead: any[];
    inquiryType: any[];
}

@Injectable()
export class SalesOrderService {

    private modalService = inject(NgbModalService);
    utilsService = inject(UtilsService);

    noteControl = new FormControl('', Validators.compose([Validators.required, Validators.pattern(this.utilsService.validationService.ONLY_SPACE_NOT_ALLOW)]));

    extendForm = new FormGroup({
        time: new FormControl(null, Validators.compose([Validators.required, Validators.pattern(this.utilsService.validationService.PATTERN_FOR_DIGIT_SEMICOLON), Validators.pattern(this.utilsService.validationService.ONLY_GREATER_THAN_ZERO)])),
        note: new FormControl(null, Validators.compose([Validators.required, Validators.pattern(this.utilsService.validationService.ONLY_SPACE_NOT_ALLOW)]))
    })

    moveToDispatchedForm = new FormGroup({
        dispatchDate: new FormControl(null, Validators.required),
        deliveryTypeId: new FormControl(null, Validators.required),
        transportId: new FormControl(null),
        branchFromId: new FormControl(null),
        branchToId: new FormControl(null),
        courierId: new FormControl(null),
        travellerId: new FormControl(null),
        shippingAddressId: new FormControl(null),
        amountCollectOnDelivery: new FormControl(null, Validators.required),
        isPickup: new FormControl(false),
        isPackAndReady: new FormControl(false),
        isGst: new FormControl(true),
        bankGroupId: new FormControl(null),
        paymentTermsId: new FormControl(null),
        paymentTypeId: new FormControl(null),
        customerGstAccountId: new FormControl(null),
        dueDate: new FormControl(null),
        advanceAmount: new FormControl(null),
        finalAmount: new FormControl(null),
        ratio: new FormControl(null),
    })

    printLabelSlipForm = new FormGroup({
        nameOnSlip: new FormControl(null, Validators.required),
        mobileNoOnSlip: new FormControl(null, Validators.required)
    })

    convertToCompletedForm = new FormGroup({
        receivedMoney: new FormControl(null)
    })

    selectedDeliveryType = signal<string>(null);
    filteredTransportBranches = signal<any[]>([]);

    eWayBillFile = signal<File | null>(null);
    eWayBillFileLocal = signal<string | ArrayBuffer | null>(null);

    markAsCompletedData = createObjectSignal<any>({});

    moveToDispatchedDropdowns = {
        deliveryTypes: [] as any[],
        transports: [] as any[],
        transportBranches: [] as any[],
        couriers: [] as any[],
        travellers: [] as any[],
        shippingAddresses: [] as any[],
        bankGroups: [] as any[],
        paymentTerms: [] as any[],
        paymentTypes: [] as any[],
        customerGstAccounts: [] as any[],
    };

    enumForTabs = EnumForSalesOrderTabs;
    enumForInquiryType = EnumForInquiryType;
    enumForOrderUnit = EnumForOrderUnit;
    enumForDeliveryTypes = EnumForDeliveryTypes;
    enumForSalesOrderSaveStatus = EnumForSalesOrderSaveStatus
    enumForDispatchStatus = EnumForDispatchStatus;
    enumForTicketStatus = EnumForTicketStatus;

    paginationRequest = createObjectSignal({} as SalesPagination);
    inquiryList = createArraySignal([] as InquiryListing[]);
    inquiryListObj = createObjectSignal({} as InquiryListing);

    draftList = createArraySignal([] as SODraftPage[]);
    draftListObj = createObjectSignal({} as SODraftPage);
    itemObj = createObjectSignal({} as SalesOrderItemDraftListing);

    dropdown: DropdownData = {
        customerLead: [],
        inquiryType: []
    };

    selectedTab = signal<string>(this.enumForTabs.INQUIRY);
    isInquiryListEmpty = computed(() => (this.inquiryList.get() || []).length === 0);
    isDraftListEmpty = computed(() => (this.draftList.get() || []).length === 0);
    flagForExpandAll = computed(() => this.inquiryList.get().every(item => item.isExpand))
    inquiryAllCollappsed = computed(() => this.inquiryList.get().every(item => !item.isExpand))

    itemDisplayName = computed(() => this.itemObj.get()?.itemInfo?.displayName);
    salesOrderId = computed(() => this.itemObj.get()?.salesOrderNo);
    customerName = computed(() => this.draftListObj.get()?.customerName);
    dispatchId = computed(() => this.draftListObj.get()?.dispatchId);

    isSelectedTabDraft = computed(() => this.selectedTab() === this.enumForTabs.DRAFT);
    isTabDispatchedOrCompleted = computed(() => this.selectedTab() === this.enumForTabs.DISPATCHED || this.selectedTab() === this.enumForTabs.COMPLETED);

    activeTabQtyTab: number = 0;

    destroy$ = new Subject<void>();
    isExpandedIDs: { parentIds: number[] } = { parentIds: [] };
    isUpcomingTab = false;
    pagination: any;

    selectedInquiryItemIds: number[] = [];
    private dateCallCount = 0;
    totalSum = signal<number>(0);

    dispatchCompletedDropdown: any;
    selectedFilterDeliveryType = signal<string>(null);
    filteredFilterTransportBranches = signal<any[]>([]);

    constructor() {
    }

    initPagination = () => {

        if (this.utilsService.checkPageAccess([this.utilsService.enumForPage.VIEW_INQUIRY])) {
            this.selectedTab.set(this.enumForTabs.INQUIRY)
        }

        if (this.utilsService.checkPageAccess([this.utilsService.enumForPage.VIEW_SO]) && !this.utilsService.checkPageAccess([this.utilsService.enumForPage.VIEW_INQUIRY])) {
            this.selectedTab.set(this.enumForTabs.DRAFT)
        }

        let ls_param = null
        ls_param = JSON.parse(localStorage.getItem('param'))

        if (!this.utilsService.isNullUndefinedOrBlank(ls_param)) {
            if (ls_param.pageName === 'SO') {
                this.selectedTab.set(ls_param.selectedTab);
            }
        }

        this.paginationRequest.update(a => ({ ...a, pageNo: 1, pageSize: "100", orderStatus: this.selectedTab(), showOnlyHold: false }));
        this.onChangeTab(this.selectedTab() ? this.selectedTab() : this.enumForTabs.INQUIRY);
        this.pageRequiredData();
    }

    onChangeTab(tab: string): void {
        this.dateCallCount = 0; // Reset counter for new tab
        this.selectedTab.set(tab);
        this.onClear();
        this.isExpandedIDs.parentIds = []
    }

    onRefresh = () => {
        switch (this.selectedTab()) {
            case this.enumForTabs.INQUIRY:
                this.getCustomerWiseListing()
                break;
            case this.enumForTabs.STOCK_CHECK:
                break;
            case this.enumForTabs.DRAFT:
                this.getDraftListing()
                this.pageRequiredData();
                break;
            case this.enumForTabs.SO_CREATED:
                this.getDraftListing()
                this.pageRequiredData();
                break;
            case this.enumForTabs.DISPATCHED:
                this.getDispatchedListing()
                this.dispatchedCompletedReqData();
                break;
            case this.enumForTabs.COMPLETED:
                this.getDispatchedListing()
                this.dispatchedCompletedReqData();
                break;
        }
    }

    getDispatchedListing = () => {
        this.paginationRequest.update(a => ({ ...a, status: this.selectedTab() === this.enumForTabs.COMPLETED ? this.enumForSalesOrderSaveStatus.COMPLETED : null }));
        const param = this.utilsService.removeKeys(this.paginationRequest.get(), ['dateRange', 'totalData', 'orderStatus', 'showOnlyHold'])

        this.utilsService.post(this.utilsService.serverVariableService.DISPATCH_PAGE_DATA, param, null, true).pipe(
            tap((res) => {
                this.pagination = res.pagination;
                this.paginationRequest.update(a => ({ ...a, totalData: res?.['totalElements'] }));
            }),
            map((res) => res?.['content']),
            tap((data: SODraftPage[]) => {
                this.draftList.set(data || []);
                this.draftList.update(list =>
                    list.map(parent => {
                        return {
                            ...parent,
                            salesOrderItems: this.isTabDispatchedOrCompleted() ? parent['salesOrders'] : []
                        }
                    })
                );
                if (!this.utilsService.isNullUndefinedOrBlank(this.isExpandedIDs.parentIds) && !this.utilsService.isNullUndefinedOrBlank(data)) {
                    this.draftList.update(list =>
                        list.map(parent => {
                            const isParentExpanded = this.isExpandedIDs.parentIds.includes(parent.id);
                            return {
                                ...parent,
                                isExpand: isParentExpanded,
                            }
                        })
                    );
                }
                const { searchText, fromDate, toDate, customerId } = this.paginationRequest.get();
                const hasFilters = searchText || fromDate || toDate || customerId;

                if (hasFilters && this.draftList.get().length > 0) {
                    this.draftList.update(items => items.map((item) => ({ ...item, isExpand: true })))
                }

                localStorage.removeItem('param')
            }),
            takeUntil(this.destroy$)
        ).subscribe();
    }

    getCustomerWiseListing = () => {
        const param = this.utilsService.removeKeys(this.paginationRequest.get(), ['dateRange', 'totalData'])

        this.utilsService.post(this.utilsService.serverVariableService.INQUIRY_LISTING, param, null, true).pipe(
            tap((res) => {
                this.pagination = res.pagination;
                this.paginationRequest.update(a => ({ ...a, totalData: res?.['totalElements'] }));
            }),
            map((res) => res?.['content']),
            tap((data: InquiryListing[]) => {
                if (!this.utilsService.isNullUndefinedOrBlank(data)) {
                    this.inquiryList.set(data.map(item => ({ ...item, items: [] })));
                    this.expandOnFilter(data, 2);
                }
            }),
            takeUntil(this.destroy$)
        ).subscribe()
    }

    getInquiryByCustomerId = (customerId: number, index: number) => {

        const current = this.inquiryList.get()[index];
        if (current?.loadedChild) return;

        const param = this.utilsService.removeKeys(this.paginationRequest.get(), ['dateRange'])
        param.customerId = customerId;

        this.utilsService.post(this.utilsService.serverVariableService.INQUIRY_BY_CUSTOMER_ID, param, null, true).pipe(
            tap((data: InquiryListingItem[]) => {
                this.inquiryList.updateAt(index, a => ({
                    ...a,
                    items: data.map(item => ({ ...item, followUpDateTime: item?.followUpDateTime ? moment(item.followUpDateTime) : null })),
                    loadedChild: true
                }))
            }),
            takeUntil(this.destroy$)
        ).subscribe()
    }

    expandOnFilter = (list: InquiryListing[] = this.inquiryList.get(), expandCount: number = 5) => {
        const { searchText, fromDate, toDate, customerId, inquiryType } = this.paginationRequest.get();
        const hasFilters = searchText || fromDate || toDate || customerId || inquiryType;

        if (hasFilters && list.length > 0) {
            this.inquiryList.update(items =>
                items.map((item, index) => ({ ...item, isExpand: index < expandCount }))
            );

            const limitedList = list.slice(0, expandCount);
            for (const item of limitedList) {
                const index = this.inquiryList.get().findIndex(i => i.customerId === item.customerId);
                if (index !== -1) {
                    this.getInquiryByCustomerId(item.customerId, index);
                }
            }
        }
    };

    pageRequiredData = () => {
        this.utilsService.get(this.utilsService.serverVariableService.INQUIRY_PAGE_REQ_DATA, null, true).pipe(
            tap((data: DropdownData) => {
                this.dropdown = data;
            }),
            takeUntil(this.destroy$)
        ).subscribe()
    }

    dispatchedCompletedReqData = () => {
        this.utilsService.get(this.utilsService.serverVariableService.DISPATCH_DROPDOWN, null, true).pipe(
            tap((data: any) => {
                this.dispatchCompletedDropdown = data;
            }),
            takeUntil(this.destroy$)
        ).subscribe()
    }

    onFilterDeliveryTypeChange = (event: any) => {
        this.selectedFilterDeliveryType.set(event || null);
        this.filteredFilterTransportBranches.set([]);
        this.paginationRequest.update(a => ({ ...a, deliveryType: event, transportId: null, courierId: null, travellerId: null }));
        this.tabWiseApi();
    }

    onFilterTransportChange = (event: any) => {
        if (event) {
            this.filteredFilterTransportBranches.set(
                (this.dispatchCompletedDropdown?.transportBranches || []).filter((b: any) => b.transportMasterId === event)
            );
        } else {
            this.filteredFilterTransportBranches.set([]);
        }
        this.paginationRequest.update(a => ({ ...a, transportId: event }));
        this.tabWiseApi();
    }

    // Filter
    onChangeFilter = (event: any, type: 'date' | 'search' | 'customerId' | 'inquiryType' | 'showOnlyHold' | 'deliveryType' | 'transportId' | 'courierId' | 'travellerId', isDateClear?: boolean, isAllClear = false) => {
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
            case 'customerId':
                this.paginationRequest.update(a => ({ ...a, customerId: event }));
                break;
            case 'inquiryType':
                this.paginationRequest.update(a => ({ ...a, inquiryType: event }));
                break;
            case 'showOnlyHold':
                this.paginationRequest.update(a => ({ ...a, showOnlyHold: event }));
                break;
            case 'deliveryType':
                this.paginationRequest.update(a => ({ ...a, deliveryType: event, transportId: null, courierId: null, travellerId: null }));
                break;
            case 'transportId':
                this.paginationRequest.update(a => ({ ...a, transportId: event }));
                break;
            case 'courierId':
                this.paginationRequest.update(a => ({ ...a, courierId: event }));
                break;
            case 'travellerId':
                this.paginationRequest.update(a => ({ ...a, travellerId: event }));
                break;
        }
        this.destroy$.complete()
        if (!isAllClear) {
            this.tabWiseApi();
        }
    }

    tabWiseApi = () => {
        switch (this.selectedTab()) {
            case this.enumForTabs.INQUIRY:
                this.getCustomerWiseListing();
                break;
            case this.enumForTabs.DRAFT:
                this.getDraftListing();
                break;
            case this.enumForTabs.SO_CREATED:
                this.getDraftListing();
                break;
            case this.enumForTabs.DISPATCHED:
                this.getDispatchedListing();
                this.dispatchedCompletedReqData();
                break;
            case this.enumForTabs.COMPLETED:
                this.getDispatchedListing();
                this.dispatchedCompletedReqData();
                break;
        }
    }

    // Filters Clear
    onClear = () => {
        this.dateCallCount = 0;
        switch (this.selectedTab()) {
            case this.enumForTabs.INQUIRY:
            case this.enumForTabs.DRAFT:
            case this.enumForTabs.SO_CREATED:
            case this.enumForTabs.DISPATCHED:
            case this.enumForTabs.COMPLETED:
                this.paginationRequest.update(a => ({ ...a, fromDate: null, toDate: null, dateRange: null, searchText: null, customerId: null, inquiryType: null, showOnlyHold: false, deliveryType: null, transportId: null, courierId: null, travellerId: null }));
                this.onChangeFilter(null, 'date', true, true);
                this.tabWiseApi();
                break;
        }
    }

    onClearDateOnly = () => {
        this.paginationRequest.update(a => ({ ...a, fromDate: null, toDate: null, dateRange: null }));
        this.onChangeFilter(null, 'date', true);
    }

    onExpand = (index: number, item: InquiryListing) => {
        this.inquiryList.updateAt(index, a => ({ ...a, isExpand: !a.isExpand }))
        if (this.inquiryList.get()[index].isExpand) {
            this.getInquiryByCustomerId(item.customerId, index)
        }
    }

    onExpandToggle = () => {
        this.inquiryList.update(a => a.map(item => ({ ...item, isExpand: !item.isExpand })))
    }

    expandCollapseIdsSave = (isInquiry: boolean, array: InquiryListing[] | SODraftPage[]) => {

        const id = isInquiry ? 'customerId' : 'id'
        if (array?.length === 0) {
            return;
        }

        const parentIds: number[] = [];
        for (const item of array) {
            if (item.isExpand && !parentIds.includes(item[id])) {
                parentIds.push(item[id]);
            }
        }
        this.isExpandedIDs = { parentIds };
    }

    addPageSizeData(event: any) {
        this.paginationRequest.update(a => ({ ...a, pageNo: 1, pageSize: event }));
        this.getCustomerWiseListing();
    }

    pageNumber(event: any) {
        this.paginationRequest.update(a => ({ ...a, pageNo: event }));
        this.getCustomerWiseListing();
    }

    onUpdateSalesManagerPrice = (item: InquiryListingItem, parentIndex: number, childIndex: number, event: any, isCopied: boolean) => {

        let value = isCopied ? +item.customerRequestedPrice : event?.target?.value;
        this.updateCommonSalesPrice(parentIndex, childIndex, value)
    }

    updateCommonSalesPrice = (parentIndex: number, childIndex: number, value: number) => {
        this.inquiryList.updateAt(parentIndex, a => ({ ...a, items: a.items.map((child, j) => j === childIndex ? { ...child, salesManagerPrice: value } : child) }))
    }

    onUpdateFollowUpDateTime = (item: InquiryListingItem, parentIndex: number, childIndex: number, event: any) => {
        this.inquiryList.updateAt(parentIndex, a => ({ ...a, items: a.items.map((child, j) => j === childIndex ? { ...child, followUpDateTime: event } : child) }))
    }

    onSubmitResetSalesPriceChanges = (isReset: boolean) => {

        if (isReset) {
            this.inquiryList.update(a => a.map(item => item.isExpand ? ({ ...item, items: item.items.map(child => ({ ...child, salesManagerPrice: null, followUpDateTime: null })) }) : item))
            return;
        }

        const API = `${this.utilsService.serverVariableService.INQUIRY_UPDATE_SALES_MANAGER_PRICE}`;

        let param = []
        for (const item of this.inquiryList.get()) {
            for (const child of item.items) {
                const obj = {
                    inquiryItemId: child.id,
                    salesManagerPrice: child.salesManagerPrice > 0 ? +child.salesManagerPrice : null,
                    followUpDateTime: (child.followUpDateTime ? moment(child.followUpDateTime).format('YYYY-MM-DD HH:mm:00') : null)
                }
                if (item.isExpand) {
                    param.push(obj)
                }
            }
        }
        this.utilsService.post(API, param, { toast: true }).pipe(takeUntil(this.destroy$)).subscribe()
    }

    openDeleteSalesInqModal = (item: InquiryListing, content: TemplateRef<any>) => {
        this.inquiryListObj.set(item);
        this.modalService.open(content);
    }

    onDeleteSalesInq = (modal: NgbModalRef) => {
        const customerId = this.inquiryListObj.get().customerId;
        this.utilsService.delete(`${this.utilsService.serverVariableService.INQUIRY_SALES_DELETE}?customerId=${customerId}`, { toast: true }).pipe(
            tap(() => {
                this.modalService.close(modal);
                this.getCustomerWiseListing();
            }),
            takeUntil(this.destroy$)
        ).subscribe()
    }

    // Export Excel
    exportReport = () => {
        const { searchText, fromDate, toDate, inquiryType, customerId, deliveryType, transportId, courierId, travellerId } = this.paginationRequest.get()
        const param = { searchText, fromDate, toDate, inquiryType, customerId, deliveryType, transportId, courierId, travellerId }

        let API = null;
        let name = null;
        switch (this.selectedTab()) {
            case this.enumForTabs.INQUIRY:
                API = this.utilsService.serverVariableService.INQUIRY_EXPORT;
                name = 'Inquiry Sheet';
                break;
            case this.enumForTabs.DRAFT:
            case this.enumForTabs.SO_CREATED:
                API = this.utilsService.serverVariableService.SO_DRAFT_EXPORT;
                name = `SO ${this.selectedTab() === this.enumForTabs.DRAFT ? 'Draft' : 'Created'} Sheet`;
                break;
            case this.enumForTabs.DISPATCHED:
            case this.enumForTabs.COMPLETED:
                param['status'] = this.selectedTab() === this.enumForTabs.COMPLETED ? this.enumForSalesOrderSaveStatus.COMPLETED : null
                API = this.utilsService.serverVariableService.SO_DISPATCHED_EXPORT;
                name = `${this.selectedTab() === this.enumForTabs.DISPATCHED ? 'Dispatched' : 'Completed'} Sheet`;
                break;
        }

        this.utilsService.exportReport(param, API).subscribe((data: any) => {
            saveAs(new Blob([data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), `${name}`);
        });
    }

    getDraftListing = () => {

        this.paginationRequest.update(a => ({ ...a, orderStatus: this.selectedTab() === this.enumForTabs.DRAFT ? this.enumForSalesOrderSaveStatus.DRAFT : this.enumForSalesOrderSaveStatus.CREATED }));

        const param = this.utilsService.removeKeys(this.paginationRequest.get(), ['dateRange', 'totalData'])

        this.utilsService.post(this.utilsService.serverVariableService.SO_DRAFT_PAGE, param, null, true).pipe(
            tap((res) => {
                this.pagination = res.pagination;
                this.paginationRequest.update(a => ({ ...a, totalData: res?.['totalElements'] }));
            }),
            // map((res) => res?.['content']),
            tap((data: SODraftPage[]) => {
                this.draftList.set(data || []);
                if (!this.utilsService.isNullUndefinedOrBlank(this.isExpandedIDs.parentIds) && !this.utilsService.isNullUndefinedOrBlank(data)) {
                    this.draftList.update(list =>
                        list.map(parent => {
                            const isParentExpanded = this.isExpandedIDs.parentIds.includes(parent.id);
                            return {
                                ...parent,
                                isExpand: isParentExpanded,
                            }
                        })
                    );
                }
                const { searchText, fromDate, toDate, customerId, inquiryType } = this.paginationRequest.get();
                const hasFilters = searchText || fromDate || toDate || customerId || inquiryType;

                if (hasFilters && this.draftList.get().length > 0) {
                    this.draftList.update(items => items.map((item) => ({ ...item, isExpand: true })))
                }
                this.draftList.update(items =>
                    items.map(item => ({
                        ...item,
                        salesOrderItems: (item.salesOrderItems || []).map(child => ({
                            ...child,
                            config: this.getConfig({ holdDuration: child.holdDuration } as any)
                        }))
                    }))
                )

                localStorage.removeItem('param')
            }),
            takeUntil(this.destroy$)
        ).subscribe()
    }

    getDuration(duration) {
        if (duration > 86400) {
            return 'DDd HH:mm:ss';
        } else if (duration > 3600) {
            return 'HH:mm:ss';
        } else {
            return 'mm:ss';
        }
    }

    getConfig(item: SODraftPage): CountdownConfig {
        let duration = item.holdDuration;
        return {
            leftTime: duration,
            format: this.getDuration(duration),
            formatDate: ({ date, formatStr }) => {
                let duration = Number(date || 0);
                return CountdownTimeUnits.reduce((current, [name, unit]) => {
                    if (current.indexOf(name) !== -1) {
                        const v = Math.floor(duration / unit);
                        duration -= v * unit;
                        return current.replace(new RegExp(`${name}+`, 'g'), (match: string) => {
                            // When days is empty
                            if (name === 'D' && v <= 0) {
                                return '';
                            }
                            return v.toString().padStart(match.length, '0');
                        });
                    }
                    return current;
                }, formatStr);
            },
        };
    }

    draftExpand = (index: number) => {
        this.draftList.updateAt(index, a => ({ ...a, isExpand: !a.isExpand }))
    }

    handleEvent = (event: any, child: SalesOrderItemDraftListing) => {
        if (event.action === 'done' && child.holdDuration) {
            setTimeout(() => {
                this.getDraftListing();
            }, 1000);
        }
    }

    // Delete 
    openDeleteSOModal = (child: SalesOrderItemDraftListing, content: TemplateRef<any>) => {
        this.itemObj.set(child);
        this.modalService.open(content);
    }

    onDeleteSO = (modal: NgbModalRef) => {
        const id = this.itemObj.get().salesOrderId;
        this.utilsService.delete(`${this.utilsService.serverVariableService.SO_SALES_ORDER_SAVE}${id}`, { toast: true }).pipe(
            tap(() => {
                this.modalService.close(modal);
                this.getDraftListing();
            }),
            takeUntil(this.destroy$)
        ).subscribe()
    }

    redirectTo = (id?: number, isMoveToSO = false): void => {
        const { pageNo, pageSize, searchText, fromDate, toDate } = this.paginationRequest.get();

        const param = {
            pageNo, pageSize, searchText, fromDate, toDate, selectedTab: this.selectedTab(), pageName: 'SO'
        }

        localStorage.setItem('param', JSON.stringify(param));

        const currentTab = this.selectedTab();
        const moveToSoRoute = id && isMoveToSO ? `/users/sales/sales-orders/move-to-so-created/${id}` : `/users/sales/sales-orders/edit-draft/${id}`

        const routes = {
            withId: {
                [this.enumForTabs.DRAFT]: moveToSoRoute,
                [this.enumForTabs.SO_CREATED]: `/users/sales/sales-orders/edit-sales-order/${id}`
            },
            withoutId: {
                [this.enumForTabs.DRAFT]: '/users/sales/sales-orders/new-sales-order',
                [this.enumForTabs.SO_CREATED]: '/users/sales/sales-orders/new-sales-order',
                [this.enumForTabs.INQUIRY]: '/users/sales/sales-orders/new-inquiry'
            }
        };

        const routeCategory = id ? 'withId' : 'withoutId';
        const targetRoute = routes[routeCategory][currentTab];

        if (targetRoute) {
            this.utilsService.redirectTo(targetRoute);
        }
    }

    //Release Hold
    openReleaseHoldModal = (child: SalesOrderItemDraftListing, content: TemplateRef<any>) => {
        this.itemObj.set(child);
        this.noteControl.reset();
        this.modalService.open(content, { windowClass: 'modal-lg' });
    }

    onReleaseHold = (modal: NgbModalRef) => {
        const id = this.itemObj.get().salesOrderId;
        const notes = this.noteControl.value;

        const param = { id, notes }

        this.utilsService.post(`${this.utilsService.serverVariableService.SO_HOLD_RELEASE}`, param, { toast: true }).pipe(
            tap(() => {
                this.modalService.close(modal);
                this.getDraftListing();
            }),
            takeUntil(this.destroy$)
        ).subscribe()
    }

    //Extend Hold
    openExtendHoldModal = (child: SalesOrderItemDraftListing, content: TemplateRef<any>) => {
        this.itemObj.set(child);
        this.extendForm.reset();
        this.modalService.open(content, { windowClass: 'modal-lg' });
    }

    onExtendHold = (modal: NgbModalRef) => {
        const id = this.itemObj.get().salesOrderId;
        const holdMins = this.extendForm.get('time')?.value as number;
        const holdReason = this.extendForm.get('note')?.value as string;

        const param = { id, holdMins, holdReason }

        this.utilsService.post(`${this.utilsService.serverVariableService.SO_EXTEND_HOLD}`, param, { toast: true }).pipe(
            tap(() => {
                this.modalService.close(modal);
                this.getDraftListing();
            }),
            takeUntil(this.destroy$)
        ).subscribe()
    }

    onOpenQty = (child: SalesOrderItemDraftListing) => {
        const onlyUpcoming = child.markaQtyOutput?.find(a => a.branchName === UPCOMING_SO_STOCK)
        if (child.markaQtyOutput?.length === 1 && onlyUpcoming) {
            onlyUpcoming.branchName === UPCOMING_SO_STOCK ? this.isUpcomingTab = true : this.isUpcomingTab = false
        }
        this.activeTabQtyTab = 0
    }

    onMoveToSo = (id: number) => {
        this.redirectTo(id, true)
    }

    openItemDeleteModal = (item: SODraftPage, child: SalesOrderItemDraftListing, content: TemplateRef<any>) => {
        this.draftListObj.set(item);
        this.itemObj.set(child);
        this.modalService.open(content);
    }

    onDeleteItem = (modal: NgbModalRef) => {
        const id = this.itemObj.get().id;
        this.utilsService.delete(`${this.utilsService.serverVariableService.SO_DELETE_ITEM_LIST}${id}`, { toast: true }).pipe(
            tap(() => {
                this.modalService.close(modal);
                this.getDraftListing();
            }),
            takeUntil(this.destroy$)
        ).subscribe()
    }

    openCancelSOModal = (item: SODraftPage, child: SalesOrderItemDraftListing, content: TemplateRef<any>) => {
        this.draftListObj.set(item);
        this.itemObj.set(child);
        this.modalService.open(content);
    }

    onCancelSO = (modal: NgbModalRef) => {
        const id = this.itemObj.get().salesOrderId;
        this.utilsService.put(`${this.utilsService.serverVariableService.SO_CANCEL_SO}${id}`, null, { toast: true }).pipe(
            tap(() => {
                this.modalService.close(modal);
                this.getDraftListing();
            }),
            takeUntil(this.destroy$)
        ).subscribe()
    }

    openBackToDraftModal = (item: SODraftPage, child: SalesOrderItemDraftListing, content: TemplateRef<any>) => {
        this.draftListObj.set(item);
        this.itemObj.set(child);
        this.modalService.open(content);
    }

    onBackToDraft = (modal: NgbModalRef) => {
        const id = this.itemObj.get().salesOrderId;
        this.utilsService.put(`${this.utilsService.serverVariableService.SO_BACK_TO_DRAFT}${id}`, null, { toast: true }).pipe(
            tap(() => {
                this.modalService.close(modal);
                this.getDraftListing();
            }),
            takeUntil(this.destroy$)
        ).subscribe()
    }

    // Move to Dispatched
    openMoveToDispatchedModal = (item: SODraftPage, content: TemplateRef<any>) => {
        this.draftListObj.set(item);

        if (this.draftListObj.get().salesOrderItems.filter(a => a.isSelected).length === 0) {
            this.utilsService.toasterService.warning('Please select at least one item to dispatch.', '', {
                positionClass: 'toast-top-right',
                closeButton: true,
                timeOut: 5000
            });
            return;
        }

        this.moveToDispatchedForm.reset({ isGst: true, isPickup: false, isPackAndReady: false, dispatchDate: moment().format('YYYY-MM-DD') });
        this.selectedDeliveryType.set(null);
        this.eWayBillFile.set(null);
        this.eWayBillFileLocal.set(null);
        this.getDispatchRequiredData();
        this.modalService.open(content, { windowClass: 'modal-xl' });
    }

    toggleItemForDispatch = (parentIndex: number, childIndex: number) => {
        this.draftList.updateAt(parentIndex, item => {
            const updatedItems = [...item.salesOrderItems];
            updatedItems[childIndex] = { ...updatedItems[childIndex], isSelected: !updatedItems[childIndex].isSelected };
            return { ...item, salesOrderItems: updatedItems };
        });
    }

    onMoveToDispatched = (modal: NgbModalRef) => {

        const formData = new FormData();

        const formControlValue = this.moveToDispatchedForm.value;

        if (this.moveToDispatchedForm.invalid) {
            this.moveToDispatchedForm.markAllAsTouched();
            return;
        }

        const selectedItems = this.draftListObj.get().salesOrderItems.filter(a => a.isSelected);

        const param = {
            dispatchDate: moment(formControlValue.dispatchDate).format('YYYY-MM-DDT00:00:00'),
            deliveryType: formControlValue.deliveryTypeId,
            salesOrderItem: selectedItems.map(a => a.id),
            deliveryAmt: formControlValue.amountCollectOnDelivery,
            shippingAddressId: formControlValue.shippingAddressId,
            branchInfoFrom: formControlValue.branchFromId,
            branchInfoTo: formControlValue.branchToId,
            transport: formControlValue.transportId,
            courier: formControlValue.courierId,
            traveller: formControlValue.travellerId,
            customerId : this.draftListObj.get().customerId
        }

        formData.set('dispatchInfo', JSON.stringify(param));

        if (this.eWayBillFile()) {
            formData.append('eWayBills', this.eWayBillFile() as Blob);
        }

        this.utilsService.post(`${this.utilsService.serverVariableService.MOVE_TO_DISPATCH}`, formData, { toast: true }).pipe(
            tap(() => {
                this.modalService.close(modal);
                this.getDraftListing();
            }),
            takeUntil(this.destroy$)
        ).subscribe()
    }

    // Delete Dispatch
    openDeleteDispatchModal = (item: SODraftPage, content: TemplateRef<any>) => {
        this.draftListObj.set(item);
        this.modalService.open(content);
    }

    onDeleteDispatch = (modal: NgbModalRef) => {
        const id = this.draftListObj.get().id;
        this.utilsService.delete(`${this.utilsService.serverVariableService.DELETE_DISPATCH}${id}`, { toast: true }).pipe(
            tap(() => {
                this.modalService.close(modal);
                this.tabWiseApi();
            }),
            takeUntil(this.destroy$)
        ).subscribe()
    }

    // Approve/Reject LR Copy
    openApproveLRCopyModal = (item: SODraftPage, content: TemplateRef<any>) => {
        this.draftListObj.set(item);
        this.modalService.open(content);
    }

    onApproveLRCopy = (modal: NgbModalRef, isApproved: boolean) => {
        const ticketId = this.draftListObj.get().ticketId;
        const API = `${this.utilsService.serverVariableService.APPROVE_DECLINE_LR}?ticketId=${ticketId}&isApproved=${isApproved}`;
        this.utilsService.post(API, { toast: true }).pipe(
            tap(() => {
                this.modalService.close(modal);
                this.tabWiseApi();
            }),
            takeUntil(this.destroy$)
        ).subscribe()
    }

    onFileSelectEwayBill = (event: any) => {
        const file = event.target.files[0];
        if (file) {
            this.eWayBillFile.set(file);
            const reader = new FileReader();
            reader.onload = (e) => {
                this.eWayBillFileLocal.set(e.target.result);
            };
            reader.readAsDataURL(file);
        }
    }

    onRemoveEwayBill = () => {
        this.eWayBillFile.set(null);
        this.eWayBillFileLocal.set(null);
    }

    getDispatchRequiredData = () => {
        const API = `${this.utilsService.serverVariableService.REQUIRED_DATA_FOR_DISPATCH}?customerId=${this.draftListObj.get().customerId}`;
        this.utilsService.get(API, null, true).pipe(
            tap((res: any) => {
                this.moveToDispatchedDropdowns.deliveryTypes = res?.deliveryTypes || [];
                this.moveToDispatchedDropdowns.transports = res?.transporter || [];
                this.moveToDispatchedDropdowns.transportBranches = res?.transportBranches || [];
                this.moveToDispatchedDropdowns.couriers = res?.courier || [];
                this.moveToDispatchedDropdowns.travellers = res?.traveller || [];
                this.moveToDispatchedDropdowns.shippingAddresses = res?.shippingAddress || [];
            }),
            takeUntil(this.destroy$)
        ).subscribe()
    }

    onDeliveryTypeChange = (event: any) => {
        this.selectedDeliveryType.set(event?.value || null);
        this.filteredTransportBranches.set([]);

        const deliveryFields = ['transportId', 'branchFromId', 'branchToId', 'courierId', 'travellerId', 'shippingAddressId', 'amountCollectOnDelivery'];
        deliveryFields.forEach(field => {
            this.moveToDispatchedForm.get(field)?.clearValidators();
            this.moveToDispatchedForm.get(field)?.setValue(null);
            this.moveToDispatchedForm.get(field)?.updateValueAndValidity();
        });

        const type = event?.value;
        if (type === EnumForDeliveryTypes.TRANSPORT) {
            this.moveToDispatchedForm.get('transportId')?.setValidators(Validators.required);
            this.moveToDispatchedForm.get('branchFromId')?.setValidators(Validators.required);
            this.moveToDispatchedForm.get('branchToId')?.setValidators(Validators.required);
        } else if (type === EnumForDeliveryTypes.COURIER) {
            this.moveToDispatchedForm.get('courierId')?.setValidators(Validators.required);
        } else if (type === EnumForDeliveryTypes.TRAVELLER) {
            this.moveToDispatchedForm.get('travellerId')?.setValidators(Validators.required);
        } else if (type === EnumForDeliveryTypes.DOOR_DELIVERY) {
            this.moveToDispatchedForm.get('shippingAddressId')?.setValidators(Validators.required);
            this.moveToDispatchedForm.get('amountCollectOnDelivery')?.setValidators(Validators.required);
        }

        deliveryFields.forEach(field => {
            this.moveToDispatchedForm.get(field)?.updateValueAndValidity();
        });
    }

    onTransportChange = (event: any) => {
        this.moveToDispatchedForm.patchValue({ branchFromId: null, branchToId: null });
        if (event?.id) {
            this.filteredTransportBranches.set(
                this.moveToDispatchedDropdowns.transportBranches.filter((b: any) => b.transportMasterId === event.id)
            );
        } else {
            this.filteredTransportBranches.set([]);
        }
    }


    // Handle item selection for conversion to SO
    onItemSelection = (item: InquiryListingItem, isSelected: boolean) => {
        if (item?.item) {
            item.item.isSelected = isSelected;

            if (isSelected) {
                // Add to selected IDs if not already present
                if (!this.selectedInquiryItemIds.includes(item.id)) {
                    this.selectedInquiryItemIds.push(item.id);
                }
            } else {
                // Remove from selected IDs
                this.selectedInquiryItemIds = this.selectedInquiryItemIds.filter(id => id !== item.id);
            }
        }
    }

    // Get selected inquiry item IDs
    getSelectedInquiryItemIds = (items: InquiryListingItem[]): number[] => {
        return items.filter(item => item.item?.isSelected).map(item => item.itemId);
    }

    // Get count of selected inquiry items
    getSelectedInquiryItemsCount = (items: InquiryListingItem[]): number => {
        return this.getSelectedInquiryItemIds(items).length;
    }

    // Clear selected inquiry item IDs
    clearSelectedInquiryItemIds = () => {
        this.selectedInquiryItemIds = [];
        // Also clear the selection state in the UI
        this.inquiryList.update(list =>
            list.map(customer => ({
                ...customer,
                items: customer.items.map(item => ({
                    ...item,
                    item: item.item ? { ...item.item, isSelected: false } : item.item
                }))
            }))
        );
    }

    onCovertInquiryToSo = (modal: NgbModalRef) => {
        const customerId = this.inquiryListObj.get().customerId;
        this.modalService.close(modal);
        this.selectedInquiryItemIds = this.getSelectedInquiryItemIds(this.inquiryListObj.get().items);
        this.totalSum.set(20);
        this.utilsService.redirectTo(`/users/sales/sales-orders/new-sales-order/${customerId}`);
    }

    openConvertToCompletedModal = (item: SODraftPage, content: TemplateRef<any>) => {
        this.draftListObj.set(item);
        this.onMarkAsCompletedReqData(content);
        this.convertToCompletedForm.reset();
    }

    onConvertToCompleted = (modal: NgbModalRef) => {
        const param = {
            id: this.markAsCompletedData.get()?.dispatchDetail?.id,
        }

        this.utilsService.post(`${this.utilsService.serverVariableService.MARK_AS_COMPLETED}/${param.id}`, null, { toast: true }).pipe(
            tap(() => {
                this.modalService.close(modal);
                this.tabWiseApi();
            }),
            takeUntil(this.destroy$)
        ).subscribe()
    }

    openMarkAsCompletedModal = (item: SODraftPage, content: TemplateRef<any>) => {
        this.draftListObj.set(item);
        this.modalService.open(content);
    }

    onMarkAsCompletedReqData = (content: TemplateRef<any>) => {
        this.utilsService.get(`${this.utilsService.serverVariableService.DISPATCH_MOVE_TO_COMPLETED_REQ_DATA}?id=${this.draftListObj.get().id}`).pipe(
            tap((res: any) => {
                this.markAsCompletedData.set(res.data);
                this.modalService.open(content, { windowClass: 'modal-lg' });
            }),
            takeUntil(this.destroy$)
        ).subscribe()
    }

    openPrintLabelSlipModal = (item: SODraftPage, content: TemplateRef<any>) => {
        this.draftListObj.set(item);
        this.printLabelSlipForm.reset({
            nameOnSlip: item.customerName,
            mobileNoOnSlip: item.customerMobile || item.mobileNo
        });
        this.modalService.open(content);
    }

    onPrintLabelSlip = (modal: NgbModalRef) => {

        if (this.printLabelSlipForm.invalid) {
            this.printLabelSlipForm.markAllAsTouched();
            return;
        }

        const url = this.utilsService.serverVariableService.PRINT_PACKING_SLIP + `?id=${this.draftListObj.get().id}`;
        const fileName = 'Label Slip';

        const param = {
            id: this.draftListObj.get().id,
            customerName: this.printLabelSlipForm.value.nameOnSlip,
            customerPhone: this.printLabelSlipForm.value.mobileNoOnSlip
        }

        this.utilsService.exportReport(param, url).subscribe((data: any) => {
            saveAs(new Blob([data], { type: 'application/pdf' }), fileName);
            this.modalService.close(modal);
        });
    }

    downloadEwayBillOrLr(type: 'ewaybill' | 'lr', item: SODraftPage) {

        let url = '';
        let fileName = '';
        if (type === 'ewaybill') {
            url = this.utilsService.serverVariableService.EWAYBILL_DOWNLOAD_API + `?id=${item.id}`;
            fileName = 'EwayBill';
        } else {
            url = this.utilsService.serverVariableService.DOWNLOAD_LR_COPY + `?id=${item.id}`;
            fileName = 'LR';
        }

        this.utilsService.exportReportGetApiWithHeaders(url).subscribe((response: any) => {
            const contentType = response.headers?.get('Content-Type') || 'application/octet-stream';
            saveAs(new Blob([response.body], { type: contentType }), fileName);
        });
    }

    downloadToken = (item: SODraftPage) => {
        const url = this.utilsService.serverVariableService.DOWNLOAD_TOKEN + `?dispatchId=${item.id}`;
        const fileName = 'Token';

        this.utilsService.exportReportGetApi(url).subscribe((data: any) => {
            saveAs(new Blob([data], { type: 'application/pdf' }), fileName);
        });
    }

    getTicketsStatusByTicketTypeAndAssociatedItem = (id: number, associatedItemId: number, index: number, subIndex: number) => {

        const param = {
            ticketType: "SO",
            ticketTypeId: id,
            associateItemId: associatedItemId
        }

        this.utilsService.post(this.utilsService.serverVariableService.GET_TICKETS_STATUS_BY_TICKET_TYPE_AND_ASSOCIATED_ITEM, param).pipe(
            map((res) => res.data),
            tap((ticketData: StockShiftingTicketStatusData[]) => {
                this.draftList.updateAt(index, (item) => {
                    const updatedItems = [...item.salesOrderItems];
                    updatedItems[subIndex] = { ...updatedItems[subIndex], ticketData: ticketData };
                    return { ...item, salesOrderItems: updatedItems };
                });
            }),
            takeUntil(this.destroy$)
        ).subscribe()
    }
}


const CountdownTimeUnits: [string, number][] = [
    ['Y', 1000 * 60 * 60 * 24 * 365], // years
    ['M', 1000 * 60 * 60 * 24 * 30], // months
    ['D', 1000 * 60 * 60 * 24], // days
    ['H', 1000 * 60 * 60], // hours
    ['m', 1000 * 60], // minutes
    ['s', 1000], // seconds
    ['S', 1], // million seconds
];