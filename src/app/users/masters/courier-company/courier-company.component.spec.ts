import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CourierCompanyComponent } from './courier-company.component';

describe('CourierCompanyComponent', () => {
  let component: CourierCompanyComponent;
  let fixture: ComponentFixture<CourierCompanyComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [CourierCompanyComponent]
    });
    fixture = TestBed.createComponent(CourierCompanyComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
