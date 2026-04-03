import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { SharedModule } from "src/app/shared/shared.module";
import { AddNewBranchTransportComponent } from "./add-new-branch-transport/add-new-branch-transport.component";
import { TransportComponent } from "./transport.component";

const routes: Routes = [
    { path: '', component: TransportComponent },
    { path: 'edit-branch-transport/:id', component: AddNewBranchTransportComponent},
];

@NgModule({
  imports: [
    CommonModule,
    SharedModule.forRoot(),
    RouterModule.forChild(routes)
  ],
  declarations: [TransportComponent, AddNewBranchTransportComponent]
})

export class TransportModule { }
