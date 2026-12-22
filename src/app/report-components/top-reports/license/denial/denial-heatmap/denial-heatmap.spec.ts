import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DenialHeatmap } from './denial-heatmap';

describe('DenialHeatmap', () => {
  let component: DenialHeatmap;
  let fixture: ComponentFixture<DenialHeatmap>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DenialHeatmap],
    }).compileComponents();

    fixture = TestBed.createComponent(DenialHeatmap);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
