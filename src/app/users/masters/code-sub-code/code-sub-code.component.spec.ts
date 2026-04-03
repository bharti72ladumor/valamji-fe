import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CodeSubCodeComponent } from './code-sub-code.component';

describe('CodeSubCodeComponent', () => {
  let component: CodeSubCodeComponent;
  let fixture: ComponentFixture<CodeSubCodeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CodeSubCodeComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CodeSubCodeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
