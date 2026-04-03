import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SalesOrdersOtherBranchComponent } from './sales-orders-other-branch.component';

describe('SalesOrdersOtherBranchComponent', () => {
  let component: SalesOrdersOtherBranchComponent;
  let fixture: ComponentFixture<SalesOrdersOtherBranchComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SalesOrdersOtherBranchComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SalesOrdersOtherBranchComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
