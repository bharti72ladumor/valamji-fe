export interface ImagesInquiryPagination {
    searchText: string;
    fromDate: string;
    toDate: string;
    dateRange: any;
    pageSize?: string;
    pageNo?: number;
    totalData?: number;
    pagination?: any;
    isShowCustomer: boolean
}