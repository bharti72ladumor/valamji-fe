import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ItemDetailsPurchaseHistoryComponent } from './item-details-purchase-history.component';

describe('ItemDetailsPurchaseHistoryComponent', () => {
  let component: ItemDetailsPurchaseHistoryComponent;
  let fixture: ComponentFixture<ItemDetailsPurchaseHistoryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ItemDetailsPurchaseHistoryComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ItemDetailsPurchaseHistoryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
