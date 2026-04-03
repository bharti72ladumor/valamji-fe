import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SalesOrdersCompletedComponent } from './sales-orders-completed.component';

describe('SalesOrdersCompletedComponent', () => {
  let component: SalesOrdersCompletedComponent;
  let fixture: ComponentFixture<SalesOrdersCompletedComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SalesOrdersCompletedComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SalesOrdersCompletedComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
