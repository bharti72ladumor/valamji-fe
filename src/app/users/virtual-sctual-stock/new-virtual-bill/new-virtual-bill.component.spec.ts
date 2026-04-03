import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NewVirtualBillComponent } from './new-virtual-bill.component';

describe('NewVirtualBillComponent', () => {
  let component: NewVirtualBillComponent;
  let fixture: ComponentFixture<NewVirtualBillComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ NewVirtualBillComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(NewVirtualBillComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
