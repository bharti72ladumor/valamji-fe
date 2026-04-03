import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PoImportTempoComponent } from './po-import-tempo.component';

describe('PoImportTempoComponent', () => {
  let component: PoImportTempoComponent;
  let fixture: ComponentFixture<PoImportTempoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PoImportTempoComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PoImportTempoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
