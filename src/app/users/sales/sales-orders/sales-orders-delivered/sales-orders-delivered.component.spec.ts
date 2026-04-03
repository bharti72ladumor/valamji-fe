import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SalesOrdersDeliveredComponent } from './sales-orders-delivered.component';

describe('SalesOrdersDeliveredComponent', () => {
  let component: SalesOrdersDeliveredComponent;
  let fixture: ComponentFixture<SalesOrdersDeliveredComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SalesOrdersDeliveredComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SalesOrdersDeliveredComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
