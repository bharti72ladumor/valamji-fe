import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AuditTicketDeletedComponent } from './audit-ticket-deleted.component';

describe('AuditTicketDeletedComponent', () => {
  let component: AuditTicketDeletedComponent;
  let fixture: ComponentFixture<AuditTicketDeletedComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AuditTicketDeletedComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AuditTicketDeletedComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
