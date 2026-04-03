import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CustomersEnquiresComponent } from './customers-enquires.component';

describe('CustomersEnquiresComponent', () => {
  let component: CustomersEnquiresComponent;
  let fixture: ComponentFixture<CustomersEnquiresComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CustomersEnquiresComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CustomersEnquiresComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
