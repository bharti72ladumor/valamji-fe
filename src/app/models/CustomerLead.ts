export interface CustomerLead {
    id: number;
    isSelected: boolean;
    firstName: string;
    middleName: string;
    lastName: string;
    email: string;
    countryId: number;
    phone: string;
    isActive: boolean;
    fullName: string;
    leadCreateDate: string;
    countryExtension: string;
    inquiryCount: number;
    itemCount : number;
}