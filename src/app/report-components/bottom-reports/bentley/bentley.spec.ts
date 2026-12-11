import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Bentley } from './bentley';

describe('Bentley', () => {
  let component: Bentley;
  let fixture: ComponentFixture<Bentley>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Bentley],
    }).compileComponents();

    fixture = TestBed.createComponent(Bentley);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
