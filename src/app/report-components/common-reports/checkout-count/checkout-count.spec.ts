import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CheckoutCount } from './checkout-count';

describe('CheckoutCount', () => {
  let component: CheckoutCount;
  let fixture: ComponentFixture<CheckoutCount>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CheckoutCount],
    }).compileComponents();

    fixture = TestBed.createComponent(CheckoutCount);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
