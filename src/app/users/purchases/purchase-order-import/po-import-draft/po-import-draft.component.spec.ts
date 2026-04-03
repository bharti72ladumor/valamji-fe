import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PoImportDraftComponent } from './po-import-draft.component';

describe('PoImportDraftComponent', () => {
  let component: PoImportDraftComponent;
  let fixture: ComponentFixture<PoImportDraftComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PoImportDraftComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PoImportDraftComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
