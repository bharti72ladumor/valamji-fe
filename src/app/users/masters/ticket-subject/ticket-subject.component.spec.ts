import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TicketSubjectComponent } from './ticket-subject.component';

describe('TicketSubjectComponent', () => {
  let component: TicketSubjectComponent;
  let fixture: ComponentFixture<TicketSubjectComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [TicketSubjectComponent]
    });
    fixture = TestBed.createComponent(TicketSubjectComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
