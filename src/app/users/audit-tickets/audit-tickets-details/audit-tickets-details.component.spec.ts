import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AuditTicketsDetailsComponent } from './audit-tickets-details.component';

describe('AuditTicketsDetailsComponent', () => {
  let component: AuditTicketsDetailsComponent;
  let fixture: ComponentFixture<AuditTicketsDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AuditTicketsDetailsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AuditTicketsDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
