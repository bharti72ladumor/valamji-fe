import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ItemDetailsSalesHistoryComponent } from './item-details-sales-history.component';

describe('ItemDetailsSalesHistoryComponent', () => {
  let component: ItemDetailsSalesHistoryComponent;
  let fixture: ComponentFixture<ItemDetailsSalesHistoryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ItemDetailsSalesHistoryComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ItemDetailsSalesHistoryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
