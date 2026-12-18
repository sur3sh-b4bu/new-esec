import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Qos } from './qos';

describe('Qos', () => {
  let component: Qos;
  let fixture: ComponentFixture<Qos>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Qos],
    }).compileComponents();

    fixture = TestBed.createComponent(Qos);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
