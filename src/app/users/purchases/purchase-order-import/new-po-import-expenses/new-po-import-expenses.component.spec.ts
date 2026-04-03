import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NewPoImportExpensesComponent } from './new-po-import-expenses.component';

describe('NewPoImportExpensesComponent', () => {
  let component: NewPoImportExpensesComponent;
  let fixture: ComponentFixture<NewPoImportExpensesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ NewPoImportExpensesComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(NewPoImportExpensesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
