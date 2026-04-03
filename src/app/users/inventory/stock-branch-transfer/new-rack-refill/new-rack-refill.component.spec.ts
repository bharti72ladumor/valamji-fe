/* tslint:disable:no-unused-variable */
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DebugElement } from '@angular/core';

import { NewRackRefillComponent } from './new-rack-refill.component';

describe('NewRackRefillComponent', () => {
  let component: NewRackRefillComponent;
  let fixture: ComponentFixture<NewRackRefillComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ NewRackRefillComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(NewRackRefillComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
