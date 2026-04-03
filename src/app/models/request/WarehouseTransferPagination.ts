export interface WarehouseTransferPagination {
    searchText: string;
    fromDate: string;
    toDate: string;
    dateRange: any;
    warehouseId: number;
    warehouseTransferId: number;
    warehouseToId: number;
    isRequestedByUs: boolean,
    pageSize?: string;
    pageNo?: number;
    pagination?: any;
    totalData?: number;
}