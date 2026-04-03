import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GstSlabComponent } from './gst-slab.component';

describe('GstSlabComponent', () => {
  let component: GstSlabComponent;
  let fixture: ComponentFixture<GstSlabComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ GstSlabComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(GstSlabComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
