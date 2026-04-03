import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PoImportCartonMappingComponent } from './po-import-carton-mapping.component';

describe('PoImportCartonMappingComponent', () => {
  let component: PoImportCartonMappingComponent;
  let fixture: ComponentFixture<PoImportCartonMappingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PoImportCartonMappingComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PoImportCartonMappingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
