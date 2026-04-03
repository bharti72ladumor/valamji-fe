import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { SharedModule } from "src/app/shared/shared.module";
import { PurchaseOrderImportComponent } from "./purchase-order-import.component";
import { NewPurchaseOrderImportComponent } from "./new-purchase-order-import/new-purchase-order-import.component";
import { LoadingContainerComponent } from "./loading-container/loading-container.component";
import { PoImportTempoComponent } from './po-import-tempo/po-import-tempo.component';
import { PoImportAllComponent } from "./po-import-all/po-import-all.component";
import { PoImportBreachComponent } from "./po-import-breach/po-import-breach.component";
import { PoImportCompletedComponent } from "./po-import-completed/po-import-completed.component";
import { PoImportCreatedComponent } from "./po-import-created/po-import-created.component";
import { PoImportDraftComponent } from "./po-import-draft/po-import-draft.component";
import { PoImportGrnComponent } from "./po-import-grn/po-import-grn.component";
import { PoImportLoadedComponent } from "./po-import-loaded/po-import-loaded.component";
import { PoImportReceivedChinaComponent } from "./po-import-received-china/po-import-received-china.component";
import { PoImportReleasedComponent } from "./po-import-released/po-import-released.component";
import { PoImportGrnStartComponent } from './po-import-grn-start/po-import-grn-start.component';

const routes: Routes = [
    { path: '', redirectTo: 'po-import', pathMatch: 'full' },
    { path: '', component: PurchaseOrderImportComponent },
    { path: 'new-po-import', component: NewPurchaseOrderImportComponent },
    { path: 'edit-draft/:id', component: NewPurchaseOrderImportComponent },
    { path: 'move-to-po-created/:convertToPoId', component: NewPurchaseOrderImportComponent },
    { path: 'edit-po-created/:poCreatedId', component: NewPurchaseOrderImportComponent },
    { path: 'loading-container', component: LoadingContainerComponent, title: 'Loading Container' },
    { path: 'grn-start/:id', component: PoImportGrnStartComponent },
];

@NgModule({
    imports: [
        CommonModule,
        RouterModule.forChild(routes),
        SharedModule.forRoot()
    ],
    declarations: [PurchaseOrderImportComponent, NewPurchaseOrderImportComponent, LoadingContainerComponent, PoImportTempoComponent, PoImportBreachComponent,
        PoImportAllComponent,
        PoImportDraftComponent,
        PoImportCreatedComponent,
        PoImportReceivedChinaComponent,
        PoImportLoadedComponent,
        PoImportReleasedComponent,
        PoImportGrnComponent,
        PoImportCompletedComponent,
        PoImportGrnStartComponent,
        PoImportGrnStartComponent,
    ]
})
export class PoImportModule { }
