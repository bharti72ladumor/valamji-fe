import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PoImportGrnComponent } from './po-import-grn.component';

describe('PoImportGrnComponent', () => {
  let component: PoImportGrnComponent;
  let fixture: ComponentFixture<PoImportGrnComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PoImportGrnComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PoImportGrnComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
