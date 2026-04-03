import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ItemDetailsStockDetailsComponent } from './item-details-stock-details.component';

describe('ItemDetailsStockDetailsComponent', () => {
  let component: ItemDetailsStockDetailsComponent;
  let fixture: ComponentFixture<ItemDetailsStockDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ItemDetailsStockDetailsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ItemDetailsStockDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
