import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SalesOrdersSoCreatedComponent } from './sales-orders-so-created.component';

describe('SalesOrdersSoCreatedComponent', () => {
  let component: SalesOrdersSoCreatedComponent;
  let fixture: ComponentFixture<SalesOrdersSoCreatedComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SalesOrdersSoCreatedComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SalesOrdersSoCreatedComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
