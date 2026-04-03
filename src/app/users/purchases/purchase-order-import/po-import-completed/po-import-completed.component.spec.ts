import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PoImportCompletedComponent } from './po-import-completed.component';

describe('PoImportCompletedComponent', () => {
  let component: PoImportCompletedComponent;
  let fixture: ComponentFixture<PoImportCompletedComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PoImportCompletedComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PoImportCompletedComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
