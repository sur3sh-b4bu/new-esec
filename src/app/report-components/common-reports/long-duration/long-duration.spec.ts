import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LongDuration } from './long-duration';

describe('LongDuration', () => {
  let component: LongDuration;
  let fixture: ComponentFixture<LongDuration>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LongDuration],
    }).compileComponents();

    fixture = TestBed.createComponent(LongDuration);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
