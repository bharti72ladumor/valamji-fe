import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SalesOrdersPackingComponent } from './sales-orders-packing.component';

describe('SalesOrdersPackingComponent', () => {
  let component: SalesOrdersPackingComponent;
  let fixture: ComponentFixture<SalesOrdersPackingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SalesOrdersPackingComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SalesOrdersPackingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
