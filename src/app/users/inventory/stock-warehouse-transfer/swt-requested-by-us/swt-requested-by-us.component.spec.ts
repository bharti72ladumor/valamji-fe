import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SwtRequestedByUsComponent } from './swt-requested-by-us.component';

describe('SwtRequestedByUsComponent', () => {
  let component: SwtRequestedByUsComponent;
  let fixture: ComponentFixture<SwtRequestedByUsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SwtRequestedByUsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SwtRequestedByUsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
