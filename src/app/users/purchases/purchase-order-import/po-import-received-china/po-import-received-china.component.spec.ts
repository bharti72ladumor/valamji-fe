import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PoImportReceivedChinaComponent } from './po-import-received-china.component';

describe('PoImportReceivedChinaComponent', () => {
  let component: PoImportReceivedChinaComponent;
  let fixture: ComponentFixture<PoImportReceivedChinaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PoImportReceivedChinaComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PoImportReceivedChinaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
