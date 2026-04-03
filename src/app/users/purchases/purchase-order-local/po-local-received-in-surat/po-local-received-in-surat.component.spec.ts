/* tslint:disable:no-unused-variable */
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DebugElement } from '@angular/core';

import { PoLocalReceivedInSuratComponent } from './po-local-received-in-surat.component';

describe('PoLocalReceivedInSuratComponent', () => {
  let component: PoLocalReceivedInSuratComponent;
  let fixture: ComponentFixture<PoLocalReceivedInSuratComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ PoLocalReceivedInSuratComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PoLocalReceivedInSuratComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
