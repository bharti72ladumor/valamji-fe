import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SalesOrdersShippedComponent } from './sales-orders-shipped.component';

describe('SalesOrdersShippedComponent', () => {
  let component: SalesOrdersShippedComponent;
  let fixture: ComponentFixture<SalesOrdersShippedComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SalesOrdersShippedComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SalesOrdersShippedComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
