export interface SalesPriceMismatch {
    id: number
    salesOrderDate: string
    salesOrderNumber: string
    itemName: string
    skuId: string
    itemImage: string
    customerName: string
    averagePrice: number
    currentPrice: number
    updatedPrice: number
    mismatchPrice: number
    note: string
}

export interface CreditLimitMismatch {
    id: number
    updatedId: string
    updatedDate: string
    lastUpdatedDate: string
    customerName: string
    oldCreditLimit: number
    newCreditLimit: number
    creditReason: string
    isApproved: boolean;
    updatedBy: string
    note: string
    preUpdatedBy: CreditLimiPreUpdatedBy[]
}

export interface CreditLimiPreUpdatedBy {
    name: string
    creditLimit: number
    updatedDate: string
    isApproved: boolean
}
