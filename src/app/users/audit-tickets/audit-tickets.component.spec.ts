import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AuditTicketsComponent } from './audit-tickets.component';

describe('AuditTicketsComponent', () => {
  let component: AuditTicketsComponent;
  let fixture: ComponentFixture<AuditTicketsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AuditTicketsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AuditTicketsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
