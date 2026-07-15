import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LoanInquiresList } from './loan-inquires-list';

describe('LoanInquiresList', () => {
  let component: LoanInquiresList;
  let fixture: ComponentFixture<LoanInquiresList>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LoanInquiresList],
    }).compileComponents();

    fixture = TestBed.createComponent(LoanInquiresList);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
