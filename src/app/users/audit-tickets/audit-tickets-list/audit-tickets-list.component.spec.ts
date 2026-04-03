import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AuditTicketsListComponent } from './audit-tickets-list.component';

describe('AuditTicketsListComponent', () => {
  let component: AuditTicketsListComponent;
  let fixture: ComponentFixture<AuditTicketsListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AuditTicketsListComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AuditTicketsListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
