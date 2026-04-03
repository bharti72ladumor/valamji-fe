import { CommonModule } from '@angular/common';
import { inject, NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { DashboardComponent } from './dashboard/dashboard.component';
import { ExtraTimeRequestsComponent } from './extra-time-requests/extra-time-requests.component';
import { FindStockComponent } from './find-stock/find-stock.component';
import { PriceUpdatesComponent } from './price-updates/price-updates.component';
import { UsersComponent } from './users.component';
import { NewVirtualBillComponent } from './virtual-sctual-stock/new-virtual-bill/new-virtual-bill.component';
import { VirtualSctualStockComponent } from './virtual-sctual-stock/virtual-sctual-stock.component';
import { SharedModule } from '../shared/shared.module';
import { extraTimeResolver } from '../shared/resolvers/resolver';
import { EnumForPages } from '@enums/EnumForPages';
import { accessGuard } from '@guards/access-route.guard';

/** User Child Routes*/
const routes: Routes = [
  {
    path: '', component: UsersComponent, children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: DashboardComponent, title: 'Dashboard' },
      { path: 'masters', canActivate: [], loadChildren: () => import('./masters/masters.module').then(m => m.MastersModule) },
      { path: 'accounts', canActivate: [], loadChildren: () => import('./account-master/account-master.module').then(m => m.AccountMasterModule) },
      // Guard for page access settings
      { path: 'settings', canActivate: [accessGuard], data: { pages: [EnumForPages.VIEW_SETTING] }, loadChildren: () => import('./settings/settings.module').then(m => m.SettingsModule), title: 'Settings' },
      { path: 'find-stock', component: FindStockComponent },
      { path: 'extra-time-requests', component: ExtraTimeRequestsComponent, title: 'Extra Time Requests', resolve: { dropdown: extraTimeResolver } },
      { path: 'virtual-sctual-stock', component: VirtualSctualStockComponent },
      { path: 'new-virtual-bill', component: NewVirtualBillComponent },
      { path: 'price-updates', component: PriceUpdatesComponent },
      { path: 'user-management', canActivate: [], loadChildren: () => import('./user-management/user-management.module').then(m => m.UserManagementModule) },
      { path: 'branch-management', canActivate: [], loadChildren: () => import('./branch-management/branch-management.module').then(m => m.BranchManagementModule), title: 'Branch Management' },
      { path: 'inventory', canActivate: [], loadChildren: () => import('./inventory/inventory.module').then(m => m.InventoryModule) },
      { path: 'warehouse-management', canActivate: [], loadChildren: () => import('./warehouse-management/warehouse-management.module').then(m => m.WarehouseManagementModule), title: 'Warehouse Management' },
      { path: 'registration', canActivate: [], loadChildren: () => import('./registration/registration.module').then(m => m.RegistrationModule), title: 'Registration' },
      { path: 'purchases', canActivate: [], loadChildren: () => import('./purchases/purchases.module').then(m => m.PurchasesModule) },
      // Guard for page access audit ticket
      { path: 'audit-tickets', canActivate: [accessGuard], data: { pages: [EnumForPages.VIEW_AUDIT_TICKET] }, loadChildren: () => import('./audit-tickets/audit-tickets.module').then(m => m.AuditTicketsModule), title: 'Audit Tickets' },
      { path: 'sales', canActivate: [], loadChildren: () => import('./sales/sales.module').then(m => m.SalesModule) },
      { path: 'inquiry', canActivate: [], loadChildren: () => import('./inquiry/inquiry.module').then(m => m.InquiryModule), title: 'Inquiry' },
      { path: 'my-profile', canActivate: [], loadChildren: () => import('./my-profile/my-profile.module').then(m => m.MyProfileModule) },
      { path: 'employee-fault', canActivate: [], loadChildren: () => import('./employee-fault/employee-fault.module').then(m => m.EmployeeFaultModule) },

    ]
  }
]

@NgModule({
  imports: [
    CommonModule,
    SharedModule.forRoot(),
    RouterModule.forChild(routes)
  ],
  declarations: [DashboardComponent, UsersComponent, FindStockComponent, ExtraTimeRequestsComponent, VirtualSctualStockComponent, NewVirtualBillComponent, PriceUpdatesComponent]
})
export class UsersModule { }
