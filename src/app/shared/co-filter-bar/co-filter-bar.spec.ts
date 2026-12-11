import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CoFilterBar } from './co-filter-bar';

describe('CoFilterBar', () => {
  let component: CoFilterBar;
  let fixture: ComponentFixture<CoFilterBar>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CoFilterBar],
    }).compileComponents();

    fixture = TestBed.createComponent(CoFilterBar);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
