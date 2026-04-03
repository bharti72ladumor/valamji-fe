import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PoImportGrnListComponent } from './po-import-grn-list.component';

describe('PoImportGrnListComponent', () => {
  let component: PoImportGrnListComponent;
  let fixture: ComponentFixture<PoImportGrnListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PoImportGrnListComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PoImportGrnListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
