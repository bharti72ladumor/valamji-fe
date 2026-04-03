import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NewProformaInvoiceComponent } from './new-proforma-invoice.component';

describe('NewProformaInvoiceComponent', () => {
  let component: NewProformaInvoiceComponent;
  let fixture: ComponentFixture<NewProformaInvoiceComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ NewProformaInvoiceComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(NewProformaInvoiceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
