import { Component, Input, OnChanges, OnInit, SimpleChanges, ViewChild } from '@angular/core';
import { SlickCarouselComponent } from 'ngx-slick-carousel';
import { Item } from 'src/app/models/Item';
import { EnumForItemDetails } from 'src/app/shared/enums/EnumForItemDetails';
import { UtilsService } from 'src/app/shared/services/utils.service';

@Component({
  selector: 'app-item-details-overview',
  templateUrl: './item-details-overview.component.html',
  styleUrls: ['./item-details-overview.component.scss']
})
export class ItemDetailsOverviewComponent implements OnInit, OnChanges {

  @ViewChild('galleryOne') galleryOne: SlickCarouselComponent;

  @Input({ alias: 'itemObjDetail', required: true }) itemObjDetail: Item;
  @Input({ alias: 'selectedTab', required: true }) selectedTab: string;

  enumForTab = EnumForItemDetails

  ProductImageSlider = {
    slidesToShow: 1,
    slidesToScroll: 1,
    infinite: false,
    asNavFor: '.product-thumb-slider',
    arrows: false,
  };
  ProductThumbSlider = {
    slidesToShow: 3,
    slidesToScroll: 1,
    // centerMode: true,
    // centerPadding: '30px',
    // variableWidth: true,
    infinite: false,
    asNavFor: '.product-image-slider',
    focusOnSelect: true,
    arrows: true,
    prevArrow: "<button type='button' class='slick-prev'> <i class='th th-outline-arrow-left-2'></i> </button>",
    nextArrow: "<button type='button' class='slick-next'> <i class='th th-outline-arrow-right-3'></i> </button>",
    responsive: [
      {
        breakpoint: 1440,
        settings: {
          slidesToShow: 2,
        },
      },
      {
        breakpoint: 480,
        settings: {
          slidesToShow: 1,
        },
      },
    ],
  };

  constructor(public utilsService: UtilsService) { }

  ngOnInit(): void {
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['selectedTab'] && changes['selectedTab'].currentValue) {
      if(this.galleryOne) {
        this.galleryOne.unslick();
        this.galleryOne.initSlick();
      }
    }
  }

  trackBy(index: number): number {
    return index;
  }

}
