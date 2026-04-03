/* tslint:disable:no-unused-variable */
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DebugElement } from '@angular/core';

import { DamageLostComponent } from './damage-lost.component';

describe('DamageLostComponent', () => {
  let component: DamageLostComponent;
  let fixture: ComponentFixture<DamageLostComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ DamageLostComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DamageLostComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
