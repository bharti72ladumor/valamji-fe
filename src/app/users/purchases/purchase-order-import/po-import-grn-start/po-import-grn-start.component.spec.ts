import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PoImportGrnStartComponent } from './po-import-grn-start.component';

describe('PoImportGrnStartComponent', () => {
  let component: PoImportGrnStartComponent;
  let fixture: ComponentFixture<PoImportGrnStartComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PoImportGrnStartComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PoImportGrnStartComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
