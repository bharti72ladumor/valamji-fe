/* tslint:disable:no-unused-variable */
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DebugElement } from '@angular/core';

import { PoLocalBreachQtyComponent } from './po-local-breach-qty.component';

describe('PoLocalBreachQtyComponent', () => {
  let component: PoLocalBreachQtyComponent;
  let fixture: ComponentFixture<PoLocalBreachQtyComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ PoLocalBreachQtyComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PoLocalBreachQtyComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
