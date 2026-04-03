import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SalesOrdersProformaInvoiceComponent } from './sales-orders-proforma-invoice.component';

describe('SalesOrdersProformaInvoiceComponent', () => {
  let component: SalesOrdersProformaInvoiceComponent;
  let fixture: ComponentFixture<SalesOrdersProformaInvoiceComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SalesOrdersProformaInvoiceComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SalesOrdersProformaInvoiceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
