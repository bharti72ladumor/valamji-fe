export interface StockBranchTransferSave {
    expectedDate: string;
    reasonMasterId: number;
    note: string;
    pickupPersonId: number;
    tempoNo: string;
    contactCountryExtensionId: number;
    mobileNo: string;
    isManualRaised: boolean;
    branchFromId: number;
    associateItemReqList: SBTItemSave[]
}

export interface SBTItemSave {
    itemType: string
    marka: string //comma seperated for multiple markas
    reqQty: number
    reqPcsPerCarton: number
    reqTotalPcs: number
    itemId: number
    warehouseId: number
    currentStock: number
    branchTransferAlert: number
    averagePrice: number
    importPurchaseQty: number
    importPurchaseDays: number
    importPurchaseDate: string
    importPurchaseStatus: string,
    isDataLoaded: boolean,
    isMarkaSelected: boolean,
    //
    assoItemQtyReqList: unknown
    //
    selectedWarehouseIndex?: number
    warehouseList?: unknown
    otherBranchDetails?: any[]
}