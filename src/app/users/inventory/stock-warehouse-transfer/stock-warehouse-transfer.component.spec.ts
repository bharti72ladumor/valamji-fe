import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StockWarehouseTransferComponent } from './stock-warehouse-transfer.component';

describe('StockWarehouseTransferComponent', () => {
  let component: StockWarehouseTransferComponent;
  let fixture: ComponentFixture<StockWarehouseTransferComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ StockWarehouseTransferComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(StockWarehouseTransferComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
