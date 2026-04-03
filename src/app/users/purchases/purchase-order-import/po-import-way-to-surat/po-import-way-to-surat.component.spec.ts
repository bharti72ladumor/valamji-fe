import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PoImportWayToSuratComponent } from './po-import-way-to-surat.component';

describe('PoImportWayToSuratComponent', () => {
  let component: PoImportWayToSuratComponent;
  let fixture: ComponentFixture<PoImportWayToSuratComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PoImportWayToSuratComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PoImportWayToSuratComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
