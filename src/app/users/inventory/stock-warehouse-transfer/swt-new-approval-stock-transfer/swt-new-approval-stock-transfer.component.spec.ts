import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SwtNewApprovalStockTransferComponent } from './swt-new-approval-stock-transfer.component';

describe('SwtNewApprovalStockTransferComponent', () => {
  let component: SwtNewApprovalStockTransferComponent;
  let fixture: ComponentFixture<SwtNewApprovalStockTransferComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SwtNewApprovalStockTransferComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SwtNewApprovalStockTransferComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
