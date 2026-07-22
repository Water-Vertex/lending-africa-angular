import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LoanApplicationsList } from './loan-applications-list';

describe('LoanApplicationsList', () => {
  let component: LoanApplicationsList;
  let fixture: ComponentFixture<LoanApplicationsList>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LoanApplicationsList],
    }).compileComponents();

    fixture = TestBed.createComponent(LoanApplicationsList);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
