import { CountdownConfig } from "ngx-countdown"
import { SaveResMarkaWise } from "./SalesOrder"
import { StockShiftingTicketStatusData } from "./StockShiftingList"

export interface SODraftPage {
    id: number
    mobileNo: string
    deliveryType: any;
    notes: string
    orderStatus: string
    holdTill?: string
    holdDuration?: number
    salesOrderItems: SalesOrderItemDraftListing[]
    paymentTerms?: string
    customerName: string
    customerMobile: string
    deliveryDateTime?: string
    isExpand: boolean
    salesOrderNo: string
    allCartonCnt: number
    allCartonQty: number
    allLooseCnt: number
    allOrderedQty: number
    paymentTermsName: string
    allTotalAmt: number
    allTotalFinalAmt: number
    holdReason: string,
    config: CountdownConfig,
    availableBalance: number
    allDiscountAmt: number
    dueAmount: number
    customerCreditLimit: number
    customerId: number

    deliveryId: number
    dispatchId: number
    totalAmount: number
    paid: number
    shippingAddress: string
    amountCollectOnDelivery: number
    deliveryBy: string
    status: string
    customerPickupWarehouseId: number
    lrCopyUrl: string
    ticketId: number
    ewayBill: {
        formattedName: string
        originalName: string
        id: number
    }
    creditAmount: number
    lrCopy: {
        formattedName: string
        originalName: string
        id: number
    }
    dispatchDate: string
}

export interface SalesOrderItemDraftListing {
    id: number
    salesOrderId: number
    orderUnit: any;
    orderQty: number
    totalQty: number
    rate: number
    totalAmount: number
    finalAmount: number
    note: string
    orderStatus: string
    itemInfo: {
        displayName: string
        id: number
        image: string
        itemName: string
        skuId: string
        itemId: number
        itemImage: string
        itemSkuId: string
    },
    requestedQty: number
    offeredPrice: number
    repackingAmount: number
    shrinkPackingAmount: number
    requestedPrice: number
    gstTaxName: any
    averagePriceWithGST: number
    averagePriceWithoutGST: number
    discountPercent: number
    discountAmount: number
    isMarkaSelected: boolean
    totalCarton: number
    totalCartonQty: number
    totalLoose: number
    totalOrderQty: number
    lastCartonSellingPrice: number,
    markaQtyOutput: SaveResMarkaWise[]
    gstamount: number
    totalWithGSTAmount: number
    inquiryQuantity : number
    salesExecutivePrice: number
    customerRequestedPrice: number
    salesManagerPrice: number
    salesOrderNo: string

    ticketData: StockShiftingTicketStatusData[]

    totalCtnQty: number;
    cartonQty: number;
    soBillNo: string;
    looseQty: number;
    soitemId: number;
    totalWithGstAmount: number;
    gstAmount: number;
    taxRate: number;
    isSelected?: boolean;
    holdDuration?: number;
    config?: CountdownConfig;
}