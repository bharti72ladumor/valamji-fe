import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NotInterestedReasonComponent } from './not-interested-reason.component';

describe('NotInterestedReasonComponent', () => {
  let component: NotInterestedReasonComponent;
  let fixture: ComponentFixture<NotInterestedReasonComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [NotInterestedReasonComponent]
    });
    fixture = TestBed.createComponent(NotInterestedReasonComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
