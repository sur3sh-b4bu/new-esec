import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Bundle } from './bundle';

describe('Bundle', () => {
  let component: Bundle;
  let fixture: ComponentFixture<Bundle>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Bundle],
    }).compileComponents();

    fixture = TestBed.createComponent(Bundle);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
