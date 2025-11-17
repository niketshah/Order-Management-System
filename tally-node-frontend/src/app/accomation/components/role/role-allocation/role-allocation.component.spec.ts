import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RoleAllocationComponent } from './role-allocation.component';

describe('RoleAllocationComponent', () => {
  let component: RoleAllocationComponent;
  let fixture: ComponentFixture<RoleAllocationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RoleAllocationComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(RoleAllocationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
