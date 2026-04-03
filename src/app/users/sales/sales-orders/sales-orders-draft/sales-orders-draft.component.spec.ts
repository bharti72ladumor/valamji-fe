import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SalesOrdersDraftComponent } from './sales-orders-draft.component';

describe('SalesOrdersDraftComponent', () => {
  let component: SalesOrdersDraftComponent;
  let fixture: ComponentFixture<SalesOrdersDraftComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SalesOrdersDraftComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SalesOrdersDraftComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
