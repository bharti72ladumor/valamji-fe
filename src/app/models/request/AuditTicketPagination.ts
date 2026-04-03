export interface AuditTicketPagination {
    searchById: string;
    ticketSubject: string;
    assignTo: number;
    ticketType: string;
    subjectStatus: string;
    pageNumber: number;
    pageSize: string;
    fromDate: string;
    toDate: string;
    totalData: number;
    dateRange: any;
    pagination: any;
    markAsResolved: boolean;
}
