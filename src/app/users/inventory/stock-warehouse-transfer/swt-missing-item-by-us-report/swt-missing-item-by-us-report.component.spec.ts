import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SwtMissingItemByUsReportComponent } from './swt-missing-item-by-us-report.component';

describe('SwtMissingItemByUsReportComponent', () => {
  let component: SwtMissingItemByUsReportComponent;
  let fixture: ComponentFixture<SwtMissingItemByUsReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SwtMissingItemByUsReportComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SwtMissingItemByUsReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
