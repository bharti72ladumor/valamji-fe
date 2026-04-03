/* tslint:disable:no-unused-variable */
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DebugElement } from '@angular/core';

import { NewAisleComponent } from './new-aisle.component';

describe('NewAisleComponent', () => {
  let component: NewAisleComponent;
  let fixture: ComponentFixture<NewAisleComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ NewAisleComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(NewAisleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
