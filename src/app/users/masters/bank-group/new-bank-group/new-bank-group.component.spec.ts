import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NewBankGroupComponent } from './new-bank-group.component';

describe('NewBankGroupComponent', () => {
  let component: NewBankGroupComponent;
  let fixture: ComponentFixture<NewBankGroupComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ NewBankGroupComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(NewBankGroupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
