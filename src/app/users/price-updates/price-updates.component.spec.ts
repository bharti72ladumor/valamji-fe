import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PriceUpdatesComponent } from './price-updates.component';

describe('PriceUpdatesComponent', () => {
  let component: PriceUpdatesComponent;
  let fixture: ComponentFixture<PriceUpdatesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PriceUpdatesComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PriceUpdatesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
