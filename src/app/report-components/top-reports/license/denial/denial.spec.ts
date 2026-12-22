import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LicenseDenial } from './denial';

describe('LicenseDenial', () => {
  let component: LicenseDenial;
  let fixture: ComponentFixture<LicenseDenial>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LicenseDenial],
    }).compileComponents();

    fixture = TestBed.createComponent(LicenseDenial);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
