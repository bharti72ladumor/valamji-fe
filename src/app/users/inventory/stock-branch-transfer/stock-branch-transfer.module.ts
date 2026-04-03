import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { SharedModule } from "src/app/shared/shared.module";
import { StockBranchTransferComponent } from "./stock-branch-transfer.component";
import { NewRequestedBySelfComponent } from "./new-requested-by-self/new-requested-by-self.component";
import { UpdatedSalePriceComponent } from "../updated-sale-price/updated-sale-price.component";
import { NewRackRefillComponent } from "./new-rack-refill/new-rack-refill.component";
import { NewApprovalStockTransferComponent } from "./new-approval-stock-transfer/new-approval-stock-transfer.component";
import { RequestedBySelfComponent } from "./requested-by-self/requested-by-self.component";
import { RequestedToUsComponent } from "./requested-to-us/requested-to-us.component";
import { BranchStockComponent } from "./branch-stock/branch-stock.component";
import { LowStockOnRackComponent } from "./low-stock-on-rack/low-stock-on-rack.component";
import { ReceivedStockTransferComponent } from "./received-stock-transfer/received-stock-transfer.component";
import { SbtService } from "./sbt.service";


const routes: Routes = [
    { path: '', component: StockBranchTransferComponent },
    { path: 'new-requested-by-self', component: NewRequestedBySelfComponent },
    { path: 'new-requested-by-self/:id', component: NewRequestedBySelfComponent },
    { path: 'received-stock-transfer/:id', component: ReceivedStockTransferComponent },
    { path: 'edit-requested-by-self/:id', component: NewRequestedBySelfComponent },
    { path: 'approve-request/:id', component: NewApprovalStockTransferComponent },
    { path: 'updated-sale-price', component: UpdatedSalePriceComponent },
    { path: 'new-rack-refill', component: NewRackRefillComponent },
];

@NgModule({
    imports: [
        CommonModule,
        SharedModule.forRoot(),
        RouterModule.forChild(routes)
    ],
    providers: [SbtService],
    declarations: [StockBranchTransferComponent, NewRequestedBySelfComponent, ReceivedStockTransferComponent, UpdatedSalePriceComponent, NewRackRefillComponent, NewApprovalStockTransferComponent, RequestedBySelfComponent, RequestedToUsComponent, BranchStockComponent, LowStockOnRackComponent]
})

export class StockBranchTransferModule { }
