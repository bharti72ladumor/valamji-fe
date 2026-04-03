import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AuditTicketResolvedComponent } from './audit-ticket-resolved.component';

describe('AuditTicketResolvedComponent', () => {
  let component: AuditTicketResolvedComponent;
  let fixture: ComponentFixture<AuditTicketResolvedComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AuditTicketResolvedComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AuditTicketResolvedComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
