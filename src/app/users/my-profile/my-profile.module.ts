import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MyProfileComponent } from './my-profile.component';
import { RouterModule, Routes } from '@angular/router';
import { SharedModule } from 'src/app/shared/shared.module';
import { ProfileInfoComponent } from './profile-info/profile-info.component';
import { ChangePasswordComponent } from './change-password/change-password.component';


const routes: Routes = [
  { path: '', redirectTo: 'my-profile', pathMatch: 'full' },
  { path: '', component: MyProfileComponent },

];

@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    SharedModule.forRoot()
  ],
  declarations: [MyProfileComponent, ProfileInfoComponent, ChangePasswordComponent]
})
export class MyProfileModule { }
