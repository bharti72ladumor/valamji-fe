import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ItemDetailsSuppliersComponent } from './item-details-suppliers.component';

describe('ItemDetailsSuppliersComponent', () => {
  let component: ItemDetailsSuppliersComponent;
  let fixture: ComponentFixture<ItemDetailsSuppliersComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ItemDetailsSuppliersComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ItemDetailsSuppliersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
