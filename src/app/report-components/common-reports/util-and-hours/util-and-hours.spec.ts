import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UtilAndHours } from './util-and-hours';

describe('UtilAndHours', () => {
  let component: UtilAndHours;
  let fixture: ComponentFixture<UtilAndHours>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UtilAndHours],
    }).compileComponents();

    fixture = TestBed.createComponent(UtilAndHours);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
