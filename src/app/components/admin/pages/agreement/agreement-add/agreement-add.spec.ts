import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AgreementAdd } from './agreement-add';

describe('AgreementAdd', () => {
  let component: AgreementAdd;
  let fixture: ComponentFixture<AgreementAdd>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AgreementAdd],
    }).compileComponents();

    fixture = TestBed.createComponent(AgreementAdd);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
