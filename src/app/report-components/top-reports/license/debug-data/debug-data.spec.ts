import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LicenseDebugData } from './debug-data';

describe('LicenseDebugData', () => {
  let component: LicenseDebugData;
  let fixture: ComponentFixture<LicenseDebugData>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LicenseDebugData],
    }).compileComponents();

    fixture = TestBed.createComponent(LicenseDebugData);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
