import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AgreementEdit } from './agreement-edit';

describe('AgreementEdit', () => {
  let component: AgreementEdit;
  let fixture: ComponentFixture<AgreementEdit>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AgreementEdit],
    }).compileComponents();

    fixture = TestBed.createComponent(AgreementEdit);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
