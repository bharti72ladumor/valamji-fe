import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddNewBranchTransportComponent } from './add-new-branch-transport.component';

describe('AddNewBranchTransportComponent', () => {
  let component: AddNewBranchTransportComponent;
  let fixture: ComponentFixture<AddNewBranchTransportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AddNewBranchTransportComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AddNewBranchTransportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
