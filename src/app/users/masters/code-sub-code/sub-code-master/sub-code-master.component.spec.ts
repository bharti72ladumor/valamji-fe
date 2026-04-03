import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SubCodeMasterComponent } from './sub-code-master.component';

describe('SubCodeMasterComponent', () => {
  let component: SubCodeMasterComponent;
  let fixture: ComponentFixture<SubCodeMasterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SubCodeMasterComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SubCodeMasterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
