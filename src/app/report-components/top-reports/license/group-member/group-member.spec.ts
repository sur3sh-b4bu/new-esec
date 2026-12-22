import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LicenseGroupMember } from './group-member';

describe('LicenseGroupMember', () => {
  let component: LicenseGroupMember;
  let fixture: ComponentFixture<LicenseGroupMember>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LicenseGroupMember],
    }).compileComponents();

    fixture = TestBed.createComponent(LicenseGroupMember);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
