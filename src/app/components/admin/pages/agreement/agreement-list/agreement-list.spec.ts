import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AgreementList } from './agreement-list';

describe('AgreementList', () => {
  let component: AgreementList;
  let fixture: ComponentFixture<AgreementList>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AgreementList],
    }).compileComponents();

    fixture = TestBed.createComponent(AgreementList);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
