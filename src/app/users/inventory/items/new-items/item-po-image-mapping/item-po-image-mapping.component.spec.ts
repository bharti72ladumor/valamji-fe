import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ItemPoImageMappingComponent } from './item-po-image-mapping.component';

describe('ItemPoImageMappingComponent', () => {
  let component: ItemPoImageMappingComponent;
  let fixture: ComponentFixture<ItemPoImageMappingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ItemPoImageMappingComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ItemPoImageMappingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
