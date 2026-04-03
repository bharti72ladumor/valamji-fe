import { ComponentFixture, TestBed } from '@angular/core/testing';

import { QcChecklistComponent } from './qc-checklist.component';

describe('QcChecklistComponent', () => {
  let component: QcChecklistComponent;
  let fixture: ComponentFixture<QcChecklistComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [QcChecklistComponent]
    });
    fixture = TestBed.createComponent(QcChecklistComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
