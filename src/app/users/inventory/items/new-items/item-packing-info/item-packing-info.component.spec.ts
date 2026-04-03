import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ItemPackingInfoComponent } from './item-packing-info.component';

describe('ItemPackingInfoComponent', () => {
  let component: ItemPackingInfoComponent;
  let fixture: ComponentFixture<ItemPackingInfoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ItemPackingInfoComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ItemPackingInfoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
