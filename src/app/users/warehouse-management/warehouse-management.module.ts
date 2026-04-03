import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { WarehouseManagementComponent } from './warehouse-management.component';
import { RouterModule, Routes } from '@angular/router';
import { WarehouseListComponent } from './warehouse-list/warehouse-list.component';
import { SharedModule } from 'src/app/shared/shared.module';
import { WarehouseDetailsComponent } from './warehouse-details/warehouse-details.component';
import { WarehouseOverviewComponent } from './warehouse-overview/warehouse-overview.component';
import { WarehouseAisleRacksComponent } from './warehouse-aisle-racks/warehouse-aisle-racks.component';
import { WarehouseDropOffLocationsComponent } from './warehouse-drop-off-locations/warehouse-drop-off-locations.component';
import { NewRackComponent } from './new-rack/new-rack.component';
import { NewAisleComponent } from './new-aisle/new-aisle.component';
import { WarehouseAddEditComponent } from './warehouse-add-edit/warehouse-add-edit.component';


const routes: Routes = [
  { path: '', redirectTo: 'warehouse-management', pathMatch: 'full' },
  { path: '', component: WarehouseListComponent },
  { path: 'warehouse-details/:id', component: WarehouseDetailsComponent },
  { path: 'warehouse-details/:id/new-aisle', component: NewAisleComponent },
  { path: 'warehouse-details/:id/edit-aisle/:aisleId', component: NewAisleComponent },
  { path: 'warehouse-details/:id/aisle/:aisleId/new-rack', component: NewRackComponent },
  { path: 'warehouse-details/:id/aisle/:aisleId/edit-rack/:rackId', component: NewRackComponent },
  // { path: 'new-aisle', component: NewAisleComponent },
  // { path: 'new-rack', component: NewRackComponent },
];



@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    SharedModule.forRoot()
  ],
  declarations: [WarehouseManagementComponent, WarehouseListComponent, WarehouseDetailsComponent, WarehouseOverviewComponent, WarehouseAisleRacksComponent, WarehouseDropOffLocationsComponent, NewRackComponent, NewAisleComponent, WarehouseAddEditComponent]
})
export class WarehouseManagementModule { }
