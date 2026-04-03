import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { SharedModule } from 'src/app/shared/shared.module';

const routes: Routes = [
  { path: '', redirectTo: 'users', pathMatch: 'full' },
  { path: 'users', canActivate: [], loadChildren: () => import('./user/user.module').then(m => m.UserModule), title: 'Users' },
  { path: 'roles', canActivate: [], loadChildren: () => import('./role/role.module').then(m => m.RoleModule), title: 'Roles' },
  // { path: 'users', component: UserComponent, title: 'Users' },
  // { path: 'new-user', component: AddNewUserComponent, title: 'Users' },
  // { path: 'edit-user/:id', component: AddNewUserComponent, title: 'Users' },
  // { path: 'roles', component: RoleComponent, title: 'Roles' },
  // { path: 'new-roles', component: AddNewRoleComponent, title: 'Roles' },
  // { path: 'edit-role/:id', component: AddNewRoleComponent, title: 'Roles' },
];

@NgModule({
  declarations: [],
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    SharedModule.forRoot()
  ]
})
export class UserManagementModule { }
