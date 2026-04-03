import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { SharedModule } from "src/app/shared/shared.module";
import { ItemGroupsComponent } from "./item-groups.component";
import { NewItemGroupComponent } from "./new-item-group/new-item-group.component";
import { AssociatedItemsComponent } from "./new-item-group/associated-items/associated-items.component";

const routes: Routes = [
  { path: '', component: ItemGroupsComponent },
  { path: 'new-item-group', component: NewItemGroupComponent },
  { path: 'edit-item-group/:id', component: NewItemGroupComponent },
];

@NgModule({
  imports: [
    CommonModule,
    SharedModule.forRoot(),
    RouterModule.forChild(routes)
  ],
  declarations: [ItemGroupsComponent, NewItemGroupComponent, AssociatedItemsComponent]
})

export class ItemGroupsModule { }
