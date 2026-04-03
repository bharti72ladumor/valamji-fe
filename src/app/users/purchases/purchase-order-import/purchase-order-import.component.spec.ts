import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PurchaseOrderImportComponent } from './purchase-order-import.component';

describe('PurchaseOrderImportComponent', () => {
  let component: PurchaseOrderImportComponent;
  let fixture: ComponentFixture<PurchaseOrderImportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PurchaseOrderImportComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PurchaseOrderImportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
