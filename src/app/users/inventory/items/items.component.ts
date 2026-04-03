import { Component, OnInit, ViewChild } from '@angular/core';
import { ItemsService } from './items.service';
import { SlickCarouselComponent } from 'ngx-slick-carousel';
import { CdkVirtualScrollViewport } from '@angular/cdk/scrolling';

declare var window: any;

@Component({
  selector: 'app-items',
  templateUrl: './items.component.html',
  styleUrls: ['./items.component.scss'],
})

export class ItemsComponent extends ItemsService implements OnInit {

  @ViewChild(CdkVirtualScrollViewport) viewPort: CdkVirtualScrollViewport;

  Option = [
    { id: 1, name: 'Select Category' },
    { id: 2, name: 'Select Category 2' },
    { id: 3, name: 'Select Category 3' },
  ];

  selectedOption: number = 1;

  ProductModalImageSlider = {
    slidesToShow: 1,
    slidesToScroll: 1,
    infinite: true,
    arrows: true,
    prevArrow: "<button type='button' class='slick-prev'> <i class='icon icon-arrow-left-2'></i> </button>",
    nextArrow: "<button type='button' class='slick-next '> <i class='icon icon-arrow-right-3'></i> </button>",
  };

  @ViewChild('galleryOne') galleryOne: SlickCarouselComponent;

  ngOnInit(): void {

    this.deleteItemModal = new window.bootstrap.Modal(
      document.getElementById('deleteItemModal')
    );

    this.productmodalSliderModal = new window.bootstrap.Modal(
      document.getElementById('productmodalSliderModal')
    );

    document.getElementById('productmodalSliderModal').addEventListener('hidden.bs.modal', () => {
      this.showSliderModal = false;
    });

    document.getElementById('productmodalSliderModal').addEventListener('shown.bs.modal', () => {
      this.galleryOne.unslick();
      this.galleryOne.initSlick();
    });

    // this.paginationRequest.searchSubject.pipe(debounceTime(300), distinctUntilChanged()).subscribe((res: string) => {
    //   this.paginationRequest.pageNo = 1;
    //   this.paginationRequest.searchText = null;
    //   this.paginationRequest.searchText = res;
    //   this.getAllItems();
    // });
    
    this.getAllItems();
    this.getHeader();
    this.getPaginationReqData();

  }
}
