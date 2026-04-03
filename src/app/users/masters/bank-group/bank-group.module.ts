import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { SharedModule } from "src/app/shared/shared.module";
import { BankGroupComponent } from "./bank-group.component";
import { NewBankGroupComponent } from "./new-bank-group/new-bank-group.component";

const routes: Routes = [
    { path: '', component: BankGroupComponent },
    { path: 'new-bank-group', component: NewBankGroupComponent},
    { path: 'edit-bank-group/:id', component: NewBankGroupComponent},
];

@NgModule({
  imports: [
    CommonModule,
    SharedModule.forRoot(),
    RouterModule.forChild(routes)
  ],
  declarations: [BankGroupComponent, NewBankGroupComponent]
})

export class BankGroupModule { }
