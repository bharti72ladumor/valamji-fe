export interface MismatchPagination {
    fromDate: string;
    toDate: string;
    searchText: string;
    pageNo: number;
    pageSize: string;
    totalData?: number;
    pagination?: any;
    dateRange?: any;
}