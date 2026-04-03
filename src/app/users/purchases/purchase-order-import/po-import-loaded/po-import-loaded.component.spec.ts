import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PoImportLoadedComponent } from './po-import-loaded.component';

describe('PoImportLoadedComponent', () => {
  let component: PoImportLoadedComponent;
  let fixture: ComponentFixture<PoImportLoadedComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PoImportLoadedComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PoImportLoadedComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
