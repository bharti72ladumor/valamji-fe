import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ItemOtherDetailsComponent } from './item-other-details.component';

describe('ItemOtherDetailsComponent', () => {
  let component: ItemOtherDetailsComponent;
  let fixture: ComponentFixture<ItemOtherDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ItemOtherDetailsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ItemOtherDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
