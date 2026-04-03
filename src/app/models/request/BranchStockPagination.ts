export interface BranchStockPagination {
    searchText: string;
    pageSize?: string;
    pageNo?: number;
    totalData?: number;
    pagination?: any;
    showOutOfStock: boolean;
    showLowStock: boolean;
    fromDate: string;
    toDate: string;
    dateRange: any;
    isRequestedByUs: boolean,
    branchId: number;
    itemId: number;
    branchToId: number;
    branchTransferId: number;
}