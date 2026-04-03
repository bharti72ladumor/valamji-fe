import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AuditTicketNewComponent } from './audit-ticket-new.component';

describe('AuditTicketNewComponent', () => {
  let component: AuditTicketNewComponent;
  let fixture: ComponentFixture<AuditTicketNewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AuditTicketNewComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AuditTicketNewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
