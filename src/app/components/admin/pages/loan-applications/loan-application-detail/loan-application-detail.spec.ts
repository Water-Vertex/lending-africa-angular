import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LoanApplicationDetail } from './loan-application-detail';

describe('LoanApplicationDetail', () => {
  let component: LoanApplicationDetail;
  let fixture: ComponentFixture<LoanApplicationDetail>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LoanApplicationDetail],
    }).compileComponents();

    fixture = TestBed.createComponent(LoanApplicationDetail);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
