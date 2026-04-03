/* tslint:disable:no-unused-variable */
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DebugElement } from '@angular/core';

import { LowStockOnRackComponent } from './low-stock-on-rack.component';

describe('LowStockOnRackComponent', () => {
  let component: LowStockOnRackComponent;
  let fixture: ComponentFixture<LowStockOnRackComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ LowStockOnRackComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(LowStockOnRackComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
