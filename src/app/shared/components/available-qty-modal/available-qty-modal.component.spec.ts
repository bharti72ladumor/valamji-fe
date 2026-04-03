import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AvailableQtyModalComponent } from './available-qty-modal.component';

describe('AvailableQtyModalComponent', () => {
  let component: AvailableQtyModalComponent;
  let fixture: ComponentFixture<AvailableQtyModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AvailableQtyModalComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AvailableQtyModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
