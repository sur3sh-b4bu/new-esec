import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CheckoutUsers } from './checkout-users';

describe('CheckoutUsers', () => {
  let component: CheckoutUsers;
  let fixture: ComponentFixture<CheckoutUsers>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CheckoutUsers],
    }).compileComponents();

    fixture = TestBed.createComponent(CheckoutUsers);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
