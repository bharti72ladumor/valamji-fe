export interface StockBranchApproveSave {
    id: number,
    note: string,
    pickupPersonId: number,
    tempoNo: string,
    contactCountryExtensionId: number,
    mobileNo: string,
    associateItemReqList: SBTItemApproveSave[],
    expectedDate: string
    createdDate: string
    reasonMasterId: number;
    branchFromId: number;
    pickupLocationWarehouseIds: unknown;
    branchName: string;
    branchToId: number;
}

export interface SBTItemApproveSave {
    id: number,
    itemType: string,
    marka: string,
    reqQty: number,
    reqPcsPerCarton: number,
    reqTotalPcs: number,
    itemId: number,
    itemName: string,
    skuId: string,
    originalName: string,
    formattedName: string,
    branchTransferAlert: number,
    averagePrice: number,
    currentStock: number
    mainWarehouseAlert: number
    isDataLoaded: boolean
    sendTotalPcs: number
    sendPcsPerCarton: number
    sendQty: number
    dropLocationId: number
    transferTo: number
    movementTicket: unknown
    importPurchaseQty: number
    importPurchaseDays: number
    importPurchaseDate: string
    importPurchaseStatus: string
}

export interface SBTMarkaDataApprove {
    marka: string;
    age: number;
    totalLooseQty: number;
    totalCartonQty: number;
    itemName: string
    itemType: string
    skuId: string
    formattedName: string,
    reqQty: number,
    reqPcsPerCarton: number,
    reqTotalPcs: number,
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
        transferTo?: number
        toLocationId?: number
    }[];
}

export interface SBTNonMarkaData {
    itemId: number;
    locations: {
        marka?: string;
        locationType: string;
        locationTypeId: number;
        locationName: string;
        warehouseId: number;
        warehouseName: string;
        looseQty: number;
        cartonQty: number;
        age?: number;
        piecesPerCarton?: number
        cartonField?: number
        looseField?: number
        totalPcs?: number
        toLocationId?: number
        transferTo?: number
        dropdownLocation?: any[]
    }[];
    totalLooseQty: number;
    itemName: string
    itemType: string
    skuId: string
    reqQty: number,
    reqPcsPerCarton: number,
    reqTotalPcs: number,
    totalCartonQty: number;
    formattedName: string
    marka?: string
}

export interface SBTAssoItemMovementTicket {
    qtyCarton: number,
    qtyLoose: number,
    marka: string,
    fromLocationId: number,
    fromLocationType: string,
    toLocationId: number,
    toLocationType: string,
    piecesPerCarton: number,
    itemId: number
}