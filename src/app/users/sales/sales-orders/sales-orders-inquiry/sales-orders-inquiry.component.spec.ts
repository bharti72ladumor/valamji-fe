import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SalesOrdersInquiryComponent } from './sales-orders-inquiry.component';

describe('SalesOrdersInquiryComponent', () => {
  let component: SalesOrdersInquiryComponent;
  let fixture: ComponentFixture<SalesOrdersInquiryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SalesOrdersInquiryComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SalesOrdersInquiryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
