import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { SharedModule } from "src/app/shared/shared.module";
import { RoleComponent } from "./role.component";
import { AddNewRoleComponent } from "./add-new-role/add-new-role.component";

const routes: Routes = [
  { path: '', component: RoleComponent },
  { path: 'new-role', component: AddNewRoleComponent },
  { path: 'edit-role/:id', component: AddNewRoleComponent },
];

@NgModule({
  imports: [
    CommonModule,
    SharedModule.forRoot(),
    RouterModule.forChild(routes)
  ],
  declarations: [RoleComponent, AddNewRoleComponent]
})

export class RoleModule { }
