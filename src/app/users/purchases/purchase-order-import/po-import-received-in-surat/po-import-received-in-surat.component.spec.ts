import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PoImportReceivedInSuratComponent } from './po-import-received-in-surat.component';

describe('PoImportReceivedInSuratComponent', () => {
  let component: PoImportReceivedInSuratComponent;
  let fixture: ComponentFixture<PoImportReceivedInSuratComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PoImportReceivedInSuratComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PoImportReceivedInSuratComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
