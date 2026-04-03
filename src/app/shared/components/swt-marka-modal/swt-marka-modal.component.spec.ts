import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SwtMarkaModalComponent } from './swt-marka-modal.component';

describe('SwtMarkaModalComponent', () => {
  let component: SwtMarkaModalComponent;
  let fixture: ComponentFixture<SwtMarkaModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SwtMarkaModalComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SwtMarkaModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
