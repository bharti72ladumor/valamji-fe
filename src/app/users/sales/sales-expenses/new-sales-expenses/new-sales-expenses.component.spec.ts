import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NewSalesExpensesComponent } from './new-sales-expenses.component';

describe('NewSalesExpensesComponent', () => {
  let component: NewSalesExpensesComponent;
  let fixture: ComponentFixture<NewSalesExpensesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ NewSalesExpensesComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(NewSalesExpensesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
