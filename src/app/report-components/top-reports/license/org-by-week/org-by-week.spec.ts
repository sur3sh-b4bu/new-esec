import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OrgByWeek } from './org-by-week';

describe('OrgByWeek', () => {
  let component: OrgByWeek;
  let fixture: ComponentFixture<OrgByWeek>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OrgByWeek],
    }).compileComponents();

    fixture = TestBed.createComponent(OrgByWeek);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
