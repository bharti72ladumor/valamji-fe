import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { InquiryComponent } from './inquiry.component';
import { RouterModule, Routes } from '@angular/router';
import { SharedModule } from 'src/app/shared/shared.module';
import { ImageInquiresComponent } from './image-inquires/image-inquires.component';
import { MappedImagesComponent } from './mapped-images/mapped-images.component';


const routes: Routes = [
  { path: '', redirectTo: 'inquiry', pathMatch: 'full' },
  { path: '', component: InquiryComponent },
];

@NgModule({
  imports: [    
    CommonModule,
    RouterModule.forChild(routes),
    SharedModule.forRoot()
  ],
  declarations: [InquiryComponent, ImageInquiresComponent, MappedImagesComponent]
})
export class InquiryModule { }
