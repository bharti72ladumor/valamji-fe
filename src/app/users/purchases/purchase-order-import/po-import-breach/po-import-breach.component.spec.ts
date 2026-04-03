import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PoImportBreachComponent } from './po-import-breach.component';

describe('PoImportBreachComponent', () => {
  let component: PoImportBreachComponent;
  let fixture: ComponentFixture<PoImportBreachComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PoImportBreachComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PoImportBreachComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
