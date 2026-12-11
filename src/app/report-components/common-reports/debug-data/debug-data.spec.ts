import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DebugData } from './debug-data';

describe('DebugData', () => {
  let component: DebugData;
  let fixture: ComponentFixture<DebugData>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DebugData],
    }).compileComponents();

    fixture = TestBed.createComponent(DebugData);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
