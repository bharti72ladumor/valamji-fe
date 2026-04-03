import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SalesOrdersStockCheckComponent } from './sales-orders-stock-check.component';

describe('SalesOrdersStockCheckComponent', () => {
  let component: SalesOrdersStockCheckComponent;
  let fixture: ComponentFixture<SalesOrdersStockCheckComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SalesOrdersStockCheckComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SalesOrdersStockCheckComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
