import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LoanProductList } from './loan-products-list';

describe('LoanProductsList', () => {
  let component: LoanProductList;
  let fixture: ComponentFixture<LoanProductList>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LoanProductList],
    }).compileComponents();

    fixture = TestBed.createComponent(LoanProductList);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
