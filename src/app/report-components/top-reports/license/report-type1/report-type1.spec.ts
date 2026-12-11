import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ReportType1 } from './report-type1';

describe('ReportType1', () => {
  let component: ReportType1;
  let fixture: ComponentFixture<ReportType1>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ReportType1],
    }).compileComponents();

    fixture = TestBed.createComponent(ReportType1);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
