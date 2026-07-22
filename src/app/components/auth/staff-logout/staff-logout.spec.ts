import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StaffLogout } from './staff-logout';

describe('StaffLogout', () => {
  let component: StaffLogout;
  let fixture: ComponentFixture<StaffLogout>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StaffLogout],
    }).compileComponents();

    fixture = TestBed.createComponent(StaffLogout);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
