import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BankEdit } from './bank-edit';

describe('BankEdit', () => {
  let component: BankEdit;
  let fixture: ComponentFixture<BankEdit>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BankEdit],
    }).compileComponents();

    fixture = TestBed.createComponent(BankEdit);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
