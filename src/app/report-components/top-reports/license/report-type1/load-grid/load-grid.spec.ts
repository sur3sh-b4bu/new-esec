import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LoadGrid } from './load-grid';

describe('LoadGrid', () => {
  let component: LoadGrid;
  let fixture: ComponentFixture<LoadGrid>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LoadGrid],
    }).compileComponents();

    fixture = TestBed.createComponent(LoadGrid);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
