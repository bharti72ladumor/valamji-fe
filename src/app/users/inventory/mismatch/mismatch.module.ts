import { RouterModule, Routes } from "@angular/router";
import { MismatchComponent } from "./mismatch.component";
import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";
import { SharedModule } from "src/app/shared/shared.module";
import { MismatchService } from "./mismatch.service";
import { MismatchListComponent } from "./mismatch-list/mismatch-list.component";

const routes: Routes = [
    { path: '', component: MismatchComponent },
]

@NgModule({
  declarations: [
    MismatchComponent,
    MismatchListComponent,
  ],
  imports: [
    CommonModule,
    SharedModule.forRoot(),
    RouterModule.forChild(routes)
  ],
  providers: [MismatchService],
})
export class MismatchModule { }