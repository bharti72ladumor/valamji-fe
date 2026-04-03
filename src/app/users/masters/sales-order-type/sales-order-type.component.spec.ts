import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SalesOrderTypeComponent } from './sales-order-type.component';

describe('SalesOrderTypeComponent', () => {
  let component: SalesOrderTypeComponent;
  let fixture: ComponentFixture<SalesOrderTypeComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [SalesOrderTypeComponent]
    });
    fixture = TestBed.createComponent(SalesOrderTypeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
