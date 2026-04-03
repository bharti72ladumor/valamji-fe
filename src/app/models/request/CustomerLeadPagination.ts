export interface CustomerLeadPagination {
    searchText?: string;
    fromDate?: string;
    toDate?: string;
    dateRange?: any;
    sortColumn?: string;
    sortOrder?: string;
    pageSize?: string;
    pageNo?: number;
    totalData?: number;
}