import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VirtualSctualStockComponent } from './virtual-sctual-stock.component';

describe('VirtualSctualStockComponent', () => {
  let component: VirtualSctualStockComponent;
  let fixture: ComponentFixture<VirtualSctualStockComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ VirtualSctualStockComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(VirtualSctualStockComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
