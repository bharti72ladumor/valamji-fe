import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NewSalesOrderComponent } from './new-sales-order.component';

describe('NewSalesOrderComponent', () => {
  let component: NewSalesOrderComponent;
  let fixture: ComponentFixture<NewSalesOrderComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ NewSalesOrderComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(NewSalesOrderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
