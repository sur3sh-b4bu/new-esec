import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Denial } from './denial';

describe('Denial', () => {
  let component: Denial;
  let fixture: ComponentFixture<Denial>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Denial],
    }).compileComponents();

    fixture = TestBed.createComponent(Denial);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
