import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ItemDiscountSettingComponent } from './item-discount-setting.component';

describe('ItemDiscountSettingComponent', () => {
  let component: ItemDiscountSettingComponent;
  let fixture: ComponentFixture<ItemDiscountSettingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ItemDiscountSettingComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ItemDiscountSettingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
