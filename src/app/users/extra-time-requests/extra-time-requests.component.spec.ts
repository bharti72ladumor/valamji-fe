import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ExtraTimeRequestsComponent } from './extra-time-requests.component';

describe('ExtraTimeRequestsComponent', () => {
  let component: ExtraTimeRequestsComponent;
  let fixture: ComponentFixture<ExtraTimeRequestsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ExtraTimeRequestsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ExtraTimeRequestsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
