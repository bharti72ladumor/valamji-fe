export interface StockShiftingPagination {
    searchText: string;
    fromDate: string;
    toDate: string;
    dateRange: any;
    warehouseId: number;
    stickShiftingId: number,
    pageSize?: string;
    pageNo?: number;
    pagination?: any;
    totalData?: number;
}