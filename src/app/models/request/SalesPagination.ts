export interface SalesPagination {
    searchText: string;
    fromDate: string;
    toDate: string;
    dateRange: any;
    customerId: number;
    inquiryType: number;
    showOnlyHold: boolean;
    deliveryType?: string;
    transportId?: number;
    courierId?: number;
    travellerId?: number;
    pageSize?: string;
    pageNo?: number;
    totalData?: number;
    orderStatus?: string;
}