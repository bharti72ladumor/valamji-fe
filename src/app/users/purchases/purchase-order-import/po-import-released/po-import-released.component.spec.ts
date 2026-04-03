import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PoImportReleasedComponent } from './po-import-released.component';

describe('PoImportReleasedComponent', () => {
  let component: PoImportReleasedComponent;
  let fixture: ComponentFixture<PoImportReleasedComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PoImportReleasedComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PoImportReleasedComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
