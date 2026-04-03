import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PoImportAllComponent } from './po-import-all.component';

describe('PoImportAllComponent', () => {
  let component: PoImportAllComponent;
  let fixture: ComponentFixture<PoImportAllComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PoImportAllComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PoImportAllComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
