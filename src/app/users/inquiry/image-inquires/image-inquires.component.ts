import { Component, inject, OnInit, ViewChild } from '@angular/core';
import { InquiryService } from '../inquiry.service';
import { DaterangepickerDirective } from 'ngx-daterangepicker-material';
import { SlickCarouselComponent } from 'ngx-slick-carousel';

@Component({
  selector: 'app-image-inquires',
  templateUrl: './image-inquires.component.html',
  styleUrls: ['./image-inquires.component.css']
})
export class ImageInquiresComponent implements OnInit {

  @ViewChild('slickModal') slickModal: SlickCarouselComponent;
  @ViewChild(DaterangepickerDirective) pickerDirective: DaterangepickerDirective;
  inquiryService = inject(InquiryService);

  inquireCardImageSlider: JQuerySlickOptions = {
    slidesToShow: 1,  
    speed: 300,
    cssEase: 'ease',
    adaptiveHeight: true,
    variableWidth: false,
    centerMode: false,
    focusOnSelect: false,
    accessibility: false,
    touchMove: true,
    swipe: true,
    draggable: true,
    slidesToScroll: 1,
    infinite: true,
    arrows: true,
    dots: true,
    prevArrow: "<button type='button' class='slick-prev'> <i class='th th-outline-arrow-left-2'></i> </button>",
    nextArrow: "<button type='button' class='slick-next'> <i class='th th-outline-arrow-right-3'></i> </button>",
    responsive: [
      {
        breakpoint: 1440,
        settings: {
          slidesToShow: 1,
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


  constructor() { }

  ngOnInit() {
  }

  open = () => {
    if (!this.pickerDirective.picker.isShown) {
      this.pickerDirective.open();
    }
  }
}
