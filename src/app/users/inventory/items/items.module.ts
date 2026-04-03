import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { SharedModule } from "src/app/shared/shared.module";
import { NewItemsComponent } from "./new-items/new-items.component";
import { ItemsComponent } from "./items.component";
import { ItemBreachQtyComponent } from "./new-items/item-breach-qty/item-breach-qty.component";
import { ItemDescriptionComponent } from "./new-items/item-description/item-description.component";
import { ItemDiscountSettingComponent } from "./new-items/item-discount-setting/item-discount-setting.component";
import { ItemOtherDetailsComponent } from "./new-items/item-other-details/item-other-details.component";
import { ItemPackingInfoComponent } from "./new-items/item-packing-info/item-packing-info.component";
import { ItemPoImageMappingComponent } from "./new-items/item-po-image-mapping/item-po-image-mapping.component";
import { ItemStockComponent } from "./new-items/item-stock/item-stock.component";
import { ItemsImportComponent } from "./items-import/items-import.component";
import { ItemDetailsOverviewComponent } from "./items-details/item-details-overview/item-details-overview.component";
import { ItemDetailsStockDetailsComponent } from "./items-details/item-details-stock-details/item-details-stock-details.component";
import { ItemDetailsPurchaseHistoryComponent } from "./items-details/item-details-purchase-history/item-details-purchase-history.component";
import { ItemDetailsSuppliersComponent } from "./items-details/item-details-suppliers/item-details-suppliers.component";
import { ItemsDetailsComponent } from "./items-details/items-details.component";
import { ItemDetailsSalesHistoryComponent } from "./items-details/item-details-sales-history/item-details-sales-history.component";
import { CustomersEnquiresComponent } from "./items-details/customers-enquires/customers-enquires.component";
import { EnquiresComponent } from "./items-details/customers-enquires/enquires/enquires.component";
import { CustomersComponent } from "./items-details/customers-enquires/customers/customers.component";
import { ItemSupplierComponent } from "./new-items/item-supplier/item-supplier.component";

const routes: Routes = [
    { path: '', component: ItemsComponent },
    { path: 'new-item', component: NewItemsComponent },
    { path: 'edit-item/:id', component: NewItemsComponent },
    { path: 'inquiry-item/:inquiryId', component: NewItemsComponent },
    { path: 'import-items', component: ItemsImportComponent },
    { path: 'item-details/:id', component: ItemsDetailsComponent },
    { path: 'customers-enquires', component: CustomersEnquiresComponent },
];

@NgModule({
    imports: [
        CommonModule,
        SharedModule.forRoot(),
        RouterModule.forChild(routes)
    ],
    declarations: [ItemsComponent, NewItemsComponent, ItemBreachQtyComponent, ItemDescriptionComponent, ItemDiscountSettingComponent, ItemOtherDetailsComponent, ItemPackingInfoComponent, ItemPoImageMappingComponent, ItemStockComponent, ItemsDetailsComponent, ItemsImportComponent, ItemDetailsOverviewComponent, ItemDetailsPurchaseHistoryComponent, ItemDetailsSuppliersComponent, ItemDetailsStockDetailsComponent, ItemDetailsSalesHistoryComponent, CustomersEnquiresComponent, EnquiresComponent, CustomersComponent, ItemSupplierComponent]
})

export class ItemModule { }
