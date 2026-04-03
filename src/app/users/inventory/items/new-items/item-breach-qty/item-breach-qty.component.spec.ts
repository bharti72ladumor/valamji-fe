import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ItemBreachQtyComponent } from './item-breach-qty.component';

describe('ItemBreachQtyComponent', () => {
  let component: ItemBreachQtyComponent;
  let fixture: ComponentFixture<ItemBreachQtyComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ItemBreachQtyComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ItemBreachQtyComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
