import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SwtReceivedStockTransferComponent } from './swt-received-stock-transfer.component';

describe('SwtReceivedStockTransferComponent', () => {
  let component: SwtReceivedStockTransferComponent;
  let fixture: ComponentFixture<SwtReceivedStockTransferComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SwtReceivedStockTransferComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SwtReceivedStockTransferComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
