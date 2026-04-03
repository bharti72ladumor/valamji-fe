import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NewAuditTicketsComponent } from './new-audit-tickets.component';

describe('NewAuditTicketsComponent', () => {
  let component: NewAuditTicketsComponent;
  let fixture: ComponentFixture<NewAuditTicketsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ NewAuditTicketsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(NewAuditTicketsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
