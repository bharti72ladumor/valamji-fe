import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { AccessDeniedComponent } from '@common/access-denied/access-denied.component';
import { MarkaImagePreviewComponent } from '@common/marka-image-preview/marka-image-preview.component';
import { NoRecordComponent } from '@common/no-record/no-record.component';
import { NotFoundComponent } from '@common/not-found/not-found.component';
import { SessionExpiredComponent } from '@common/session-expired/session-expired.component';
import { UnderMaintenanceComponent } from '@common/under-maintenance/under-maintenance.component';
import { AuthGuard } from '@guards/auth.guard';
import { SecureInnerPagesGuard } from '@guards/secure-inner-pages.guard';
import { ControlDemoComponent } from './shared/components/control-demo/control-demo.component';

/** Main Parent Routes*/
const routes: Routes = [
  { path: '', redirectTo: 'auth', pathMatch: 'full' },
  { path: 'auth', canActivate: [SecureInnerPagesGuard], loadChildren: () => import('./auth/auth.module').then(m => m.AuthModule) },
  { path: 'users', canActivate: [AuthGuard], loadChildren: () => import('./users/users.module').then(m => m.UsersModule) },
  { path: 'session-expired', component: SessionExpiredComponent },
  { path: 'control-demo', component: ControlDemoComponent },
  { path: 'access-denied', component: AccessDeniedComponent },
  { path: 'under-maintenance', component: UnderMaintenanceComponent },
  { path: 'no-record', component: NoRecordComponent },
  { path: 'marka-image/:linkGroupId', component: MarkaImagePreviewComponent, title: 'Marka Images' },
  { path: '**', pathMatch: 'full', component: NotFoundComponent },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule,]
})
export class AppRoutingModule { }
