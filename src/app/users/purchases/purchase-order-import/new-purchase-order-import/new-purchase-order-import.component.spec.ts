import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NewPurchaseOrderImportComponent } from './new-purchase-order-import.component';

describe('NewPurchaseOrderImportComponent', () => {
  let component: NewPurchaseOrderImportComponent;
  let fixture: ComponentFixture<NewPurchaseOrderImportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ NewPurchaseOrderImportComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(NewPurchaseOrderImportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
