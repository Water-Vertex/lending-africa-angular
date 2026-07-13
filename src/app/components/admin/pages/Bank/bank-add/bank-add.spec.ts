import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BankAdd } from './bank-add';

describe('BankAdd', () => {
  let component: BankAdd;
  let fixture: ComponentFixture<BankAdd>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BankAdd],
    }).compileComponents();

    fixture = TestBed.createComponent(BankAdd);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
