import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SalesComponent } from './sales.component';
import { RouterModule, Routes } from '@angular/router';
import { SharedModule } from 'src/app/shared/shared.module';
import { DebtorsComponent } from './debtors/debtors.component';
import { DebtorRecordPaymentComponent } from './debtors/debtor-record-payment/debtor-record-payment.component';
import { DebitNoteComponent } from './debit-note/debit-note.component';
import { NewDebitNoteComponent } from './debit-note/new-debit-note/new-debit-note.component';
import { SalesReturnsComponent } from './sales-returns/sales-returns.component';
import { NewSalesReturnComponent } from './sales-returns/new-sales-return/new-sales-return.component';
import { SalesBillsComponent } from './sales-bills/sales-bills.component';
import { NewSalesBillsComponent } from './sales-bills/new-sales-bills/new-sales-bills.component';
import { PaymentReceivedComponent } from './payment-received/payment-received.component';
import { SalesExpensesComponent } from './sales-expenses/sales-expenses.component';
import { NewSalesExpensesComponent } from './sales-expenses/new-sales-expenses/new-sales-expenses.component';
import { SalesReturnedOrdersComponent } from './sales-returns/sales-returned-orders/sales-returned-orders.component';
import { SalesReturnedComponent } from './sales-returns/sales-returned/sales-returned.component';
import { CustomerLeadComponent } from './customer-lead/customer-lead.component';

const routes: Routes = [
  { path: '', redirectTo: 'sales', pathMatch: 'full' },
  { path: 'debtors', component: DebtorsComponent },
  { path: 'debtor-record-payment', component: DebtorRecordPaymentComponent },
  { path: 'debit-note', component: DebitNoteComponent },
  { path: 'new-debit-note', component: NewDebitNoteComponent },
  { path: 'sales-orders', loadChildren: () => import('./sales-orders/sales-order.module').then(m => m.SalesOrderModule), title: 'Sales Order'  },
  { path: 'customer-lead', component: CustomerLeadComponent, title: 'Customer Lead' },
  { path: 'sales-returns', component: SalesReturnsComponent },
  { path: 'new-sales-return', component: NewSalesReturnComponent },
  { path: 'sales-bills', component: SalesBillsComponent },
  { path: 'new-sales-bills', component: NewSalesBillsComponent },
  { path: 'payment-received', component: PaymentReceivedComponent },
  { path: 'sales-expenses', component: SalesExpensesComponent },
  { path: 'new-sales-expenses', component: NewSalesExpensesComponent }
];

@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    SharedModule.forRoot()
  ],
  declarations: [SalesComponent, DebtorsComponent, DebtorRecordPaymentComponent, DebitNoteComponent, NewDebitNoteComponent,
    SalesReturnsComponent,
    NewSalesReturnComponent,
    SalesBillsComponent,
    NewSalesBillsComponent,
    PaymentReceivedComponent,
    SalesExpensesComponent,
    NewSalesExpensesComponent,
    SalesReturnedOrdersComponent,
    SalesReturnedComponent,
    CustomerLeadComponent
  ]
})
export class SalesModule { }
