/* tslint:disable:no-unused-variable */
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DebugElement } from '@angular/core';

import { PoLocalInTransitComponent } from './po-local-in-transit.component';

describe('PoLocalInTransitComponent', () => {
  let component: PoLocalInTransitComponent;
  let fixture: ComponentFixture<PoLocalInTransitComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ PoLocalInTransitComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PoLocalInTransitComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
