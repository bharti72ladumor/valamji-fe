import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SalesExpensesComponent } from './sales-expenses.component';

describe('SalesExpensesComponent', () => {
  let component: SalesExpensesComponent;
  let fixture: ComponentFixture<SalesExpensesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SalesExpensesComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SalesExpensesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
