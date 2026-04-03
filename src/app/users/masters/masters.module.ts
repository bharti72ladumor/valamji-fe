import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { CodeMasterComponent } from './code-sub-code/code-master/code-master.component';
import { CodeSubCodeComponent } from './code-sub-code/code-sub-code.component';
import { SubCodeMasterComponent } from './code-sub-code/sub-code-master/sub-code-master.component';
import { ColorComponent } from './color/color.component';
import { CourierCompanyComponent } from './courier-company/courier-company.component';
import { CurrencyComponent } from './currency/currency.component';
import { DepartmentComponent } from './department/department.component';
import { ExpenseTypeComponent } from './expense-type/expense-type.component';
import { HsnCodeComponent } from './hsn-code/hsn-code.component';
import { ImporterComponent } from './importer/importer.component';
import { LevelComponent } from './level/level.component';
import { CityComponent } from './location/city/city.component';
import { CountryComponent } from './location/country/country.component';
import { LocationComponent } from './location/location.component';
import { StateComponent } from './location/state/state.component';
import { MarketTypesComponent } from './market-types/market-types.component';
import { MastersComponent } from './masters.component';
import { NotInterestedReasonComponent } from './not-interested-reason/not-interested-reason.component';
import { PackingTypeComponent } from './packing-type/packing-type.component';
import { PaymentTermsComponent } from './payment-terms/payment-terms.component';
import { PaymentTypeComponent } from './payment-type/payment-type.component';
import { QcChecklistComponent } from './qc-checklist/qc-checklist.component';
import { SalesOrderTypeComponent } from './sales-order-type/sales-order-type.component';
import { SeasonComponent } from './season/season.component';
import { SizeComponent } from './size/size.component';
import { GstSlabComponent } from './taxes-compliance/gst-slab/gst-slab.component';
import { OtherTaxComponent } from './taxes-compliance/other-tax/other-tax.component';
import { TaxesComplianceComponent } from './taxes-compliance/taxes-compliance.component';
import { TicketSubjectComponent } from './ticket-subject/ticket-subject.component';
import { TravellerComponent } from './traveller/traveller.component';
import { UnitComponent } from './unit/unit.component';
import { SharedModule } from 'src/app/shared/shared.module';

const routes: Routes = [
  { path: '', redirectTo: 'color', pathMatch: 'full' },
  { path: 'color', component: ColorComponent, title: 'Color Master' },
  { path: 'unit', component: UnitComponent, title: 'Unit Master' },
  { path: 'size', component: SizeComponent, title: 'Size Master' },
  { path: 'hsn-code', component: HsnCodeComponent, title: 'HSN Code Master' },
  { path: 'packing-type', component: PackingTypeComponent, title: 'Packing Type Master' },
  { path: 'taxes-compliance', component: TaxesComplianceComponent, title: 'Taxes Compliance Master' },
  { path: 'bank-group', loadChildren: () => import('./bank-group/bank-group.module').then(m => m.BankGroupModule), title: 'Bank Group Master' },
  { path: 'courier-company', component: CourierCompanyComponent, title: 'Courier Company Master' },
  { path: 'ticket-subject', component: TicketSubjectComponent, title: 'Ticket Subject Master' },
  { path: 'market-types', component: MarketTypesComponent, title: 'Market Type Master' },
  { path: 'payment-terms', component: PaymentTermsComponent, title: 'Payment Terms Master' },
  { path: 'payment-type', component: PaymentTypeComponent, title: 'Payment Type Master' },
  { path: 'currency', component: CurrencyComponent, title: 'Currency Master' },
  { path: 'transporter', loadChildren: () => import('./transport/transport.module').then(m => m.TransportModule), title: 'Transport Master' },
  { path: 'traveller', component: TravellerComponent, title: 'Traveller Master' },
  { path: 'reason', component: NotInterestedReasonComponent, title: 'Reason Master' },
  { path: 'importer', component: ImporterComponent, title: 'Importer Master' },
  { path: 'qc-checklist', component: QcChecklistComponent, title: 'QC Checklist Master' },
  { path: 'season', component: SeasonComponent, title: 'Season Master' },
  { path: 'sales-order-type', component: SalesOrderTypeComponent, title: 'Sales Order Type Master' },
  { path: 'department', component: DepartmentComponent, title: 'Department Master' },
  { path: 'level', component: LevelComponent, title: 'Level Master' },
  { path: 'location', component: LocationComponent, title: 'Location Master' },
  { path: 'expense-type', component: ExpenseTypeComponent,  title: 'Expense Type Master' },
  { path: 'code-sub-code', component: CodeSubCodeComponent, title: 'Code Master' },
]

@NgModule({
  imports: [
    CommonModule,
    SharedModule.forRoot(),
    RouterModule.forChild(routes)
  ],
  declarations: [MastersComponent, ColorComponent, SizeComponent, UnitComponent, HsnCodeComponent, PackingTypeComponent, TaxesComplianceComponent, CourierCompanyComponent, TicketSubjectComponent, MarketTypesComponent, PaymentTermsComponent, PaymentTypeComponent, CurrencyComponent, TravellerComponent, NotInterestedReasonComponent, ImporterComponent, QcChecklistComponent, SeasonComponent, SalesOrderTypeComponent, DepartmentComponent, LevelComponent, LocationComponent, CityComponent, CountryComponent, StateComponent, OtherTaxComponent, GstSlabComponent, ExpenseTypeComponent, CodeMasterComponent, SubCodeMasterComponent, CodeSubCodeComponent]
})

export class MastersModule { }