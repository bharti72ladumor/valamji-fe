import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NewSalesBillsComponent } from './new-sales-bills.component';

describe('NewSalesBillsComponent', () => {
  let component: NewSalesBillsComponent;
  let fixture: ComponentFixture<NewSalesBillsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ NewSalesBillsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(NewSalesBillsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
