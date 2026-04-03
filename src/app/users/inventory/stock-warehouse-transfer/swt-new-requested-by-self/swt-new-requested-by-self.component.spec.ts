import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SwtNewRequestedBySelfComponent } from './swt-new-requested-by-self.component';

describe('SwtNewRequestedBySelfComponent', () => {
  let component: SwtNewRequestedBySelfComponent;
  let fixture: ComponentFixture<SwtNewRequestedBySelfComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SwtNewRequestedBySelfComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SwtNewRequestedBySelfComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
