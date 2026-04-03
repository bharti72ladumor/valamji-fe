export interface SbtBranchStock {
    id: number;
    image: string;
    itemName: string;
    totalQty: number;
    skuId: string;
    breachQty: number;
    allWarehouseStocks: SbtWarehouse[];
    allBranches: AllBranchList[];
    branchWiseStocks: {
        branchId: number;
        branchName: string;
        totalQty: number;
        breachQty: number;
    }[]
    warehouseWiseStocks: {
        warehouseId: number;
        warehouseName: string;
        totalQty: number;
    }[]
    availableQtyModalData: AvailableQtyModalData[]
    isDataLoaded: boolean;
    itemPrice: number
}

export interface AllBranchList {
    branchName: string
    id: number
    isMainBranch: boolean
}

export interface SbtWarehouse {
    id: number
    isMainWarehouse: boolean
    warehouseName: string
}

export interface AvailableQtyModalData {
    cartonQty: number;
    looseQty: number;
    totalCartonQty: number
    totalQty: number;
    itemId: number;
    locationName: string;
    locationType: string;
    locationTypeId: number;
    marka: string;
    piecesPerCarton: number;
    warehouseId: number;
    warehouseName: string;
}

export interface SBTListingMain {
    id: number
    expectedDate: string
    status: string
    reason: string
    note: string
    isManualRaised: boolean
    branchFromId: number
    branchFromName: string
    branchToId: number
    branchToName: string
    isExpand: boolean
    isExpandItem: boolean;
    loadedChild: boolean;
    items: SBTListingItem[]
    createdDate: string,
    transferId: string
    createdBy: string,
}

export interface SBTListingItem {
    id: number
    itemType: string
    marka: any;
    reqQty: number
    reqPcsPerCarton: number
    reqTotalPcs: number
    approvedQty: number
    approvedPcsPerCarton: number
    approvedTotalPcs: number
    itemId: number
    itemName: string
    skuId: string
    originalName: string
    formattedName: string
    currentStock: number
    branchTransferAlert: number
    averagePrice: number
    importPurchaseQty: number
    importPurchaseDays: number
    importPurchaseDate: string
    importPurchaseStatus: string
    mainWarehouseAlert: number
    receivedQty: number
    receivedPcsPerCarton: number
    receivedTotalPcs: number
    diffQty: number
    diffPcsPerCarton: number
    diffTotalPcs: number
    mismatchStatus: string
    mismatchNote: string
    markaData: SBTMarkaDataOriginal[]
    ticketData: any[];
    markaDataConverted: any
    otherBranchDetails: any[]
}

export interface SBTMarkaDataOriginal {
    marka: string;
    looseQty?: number;
    cartonQty?: number;
    itemId: number;
    locationType: string;
    locationTypeId: number;
    locationName: string;
    warehouseId: number;
    warehouseName: string;
    age?: number;
    piecesPerCarton: number;
    reqQty?: number
    approveQty?: number
}

export interface SBTMarkaData {
    marka: string;
    age: number;
    totalLooseQty: number;
    totalCartonQty: number;
    piecesPerCartonFromLocation?: number;
    locations: {
        locationName: string;
        locationType: string;
        looseQty: number;
        cartonQty: number;
        age: number;
        piecesPerCarton: number;
        locationTypeId?: number;
        cartonField?: number;
        looseField?: number
        reqQty?: number
        totalPcs?: number
        approveQty?: number
    }[];
    warehouseId?: number;
    warehouseName?: string;
}