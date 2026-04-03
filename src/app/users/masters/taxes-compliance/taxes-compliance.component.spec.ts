import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TaxesComplianceComponent } from './taxes-compliance.component';

describe('TaxesComplianceComponent', () => {
  let component: TaxesComplianceComponent;
  let fixture: ComponentFixture<TaxesComplianceComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TaxesComplianceComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TaxesComplianceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
