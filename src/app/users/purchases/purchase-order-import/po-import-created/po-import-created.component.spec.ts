import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PoImportCreatedComponent } from './po-import-created.component';

describe('PoImportCreatedComponent', () => {
  let component: PoImportCreatedComponent;
  let fixture: ComponentFixture<PoImportCreatedComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PoImportCreatedComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PoImportCreatedComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
