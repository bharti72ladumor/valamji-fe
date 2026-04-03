import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { SharedModule } from "src/app/shared/shared.module";
import { UserComponent } from "./user.component";
import { AddNewUserComponent } from "./add-new-user/add-new-user.component";

const routes: Routes = [
  { path: '', component: UserComponent },
  { path: 'new-user', component: AddNewUserComponent },
  { path: 'edit-user/:id', component: AddNewUserComponent },
];

@NgModule({
  imports: [
    CommonModule,
    SharedModule.forRoot(),
    RouterModule.forChild(routes)
  ],
  declarations: [UserComponent, AddNewUserComponent]
})

export class UserModule { }
