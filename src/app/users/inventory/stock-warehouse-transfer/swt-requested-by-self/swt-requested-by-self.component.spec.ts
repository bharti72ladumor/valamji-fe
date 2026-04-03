import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SwtRequestedBySelfComponent } from './swt-requested-by-self.component';

describe('SwtRequestedBySelfComponent', () => {
  let component: SwtRequestedBySelfComponent;
  let fixture: ComponentFixture<SwtRequestedBySelfComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SwtRequestedBySelfComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SwtRequestedBySelfComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
