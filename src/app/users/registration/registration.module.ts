import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RegistrationComponent } from './registration.component';
import { RouterModule, Routes } from '@angular/router';
import { RegistrationListComponent } from './registration-list/registration-list.component';
import { SharedModule } from 'src/app/shared/shared.module';
import { NewRegistrationComponent } from './new-registration/new-registration.component';
import { RegistrationCustomerDetailsComponent } from './new-registration/registration-customer-details/registration-customer-details.component';
import { RegistrationSupplierComponent } from './new-registration/registration-supplier/registration-supplier.component';
import { RegistrationAssociatedItemsComponent } from './new-registration/registration-associated-items/registration-associated-items.component';
import { RegistrationOtherDetailsComponent } from './new-registration/registration-other-details/registration-other-details.component';
import { RegistrationGstComponent } from './new-registration/registration-gst/registration-gst.component';
import { RegistrationShippingAddressComponent } from './new-registration/registration-shipping-address/registration-shipping-address.component';
import { RegistrationContactPersonComponent } from './new-registration/registration-contact-person/registration-contact-person.component';
import { RegistrationBankDetailsComponent } from './new-registration/registration-bank-details/registration-bank-details.component';
import { RegistrationRemarksDetailsComponent } from './new-registration/registration-remarks-details/registration-remarks-details.component';
import { RegistrationDetailsComponent } from './registration-details/registration-details.component';
import { RegistrationDetailsOverviewComponent } from './registration-details/registration-details-overview/registration-details-overview.component';
import { RegistrationDetailsPurchaseHistoryComponent } from './registration-details/registration-details-purchase-history/registration-details-purchase-history.component';
import { RegistrationDetailsBillsComponent } from './registration-details/registration-details-bills/registration-details-bills.component';
import { RegistrationDetailsPaymentsComponent } from './registration-details/registration-details-payments/registration-details-payments.component';
import { RegistrationDetailsItemsComponent } from './registration-details/registration-details-items/registration-details-items.component';

const routes: Routes = [
  { path: '', redirectTo: 'registration', pathMatch: 'full' },
  { path: '', component: RegistrationListComponent },
  { path: 'new-registration', component: NewRegistrationComponent },
  { path: 'edit-registration/:id', component: NewRegistrationComponent },
  { path: 'registration-details/:id/:isActive', component: RegistrationDetailsComponent },
];

@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    SharedModule.forRoot()
  ],
  declarations: [RegistrationComponent, RegistrationListComponent, NewRegistrationComponent, RegistrationCustomerDetailsComponent, RegistrationSupplierComponent,RegistrationAssociatedItemsComponent, RegistrationOtherDetailsComponent, RegistrationGstComponent, RegistrationShippingAddressComponent, RegistrationContactPersonComponent, RegistrationBankDetailsComponent,RegistrationRemarksDetailsComponent,RegistrationDetailsComponent, RegistrationDetailsOverviewComponent, RegistrationDetailsPurchaseHistoryComponent, RegistrationDetailsBillsComponent, RegistrationDetailsPaymentsComponent,RegistrationDetailsItemsComponent ]
})
export class RegistrationModule { }
