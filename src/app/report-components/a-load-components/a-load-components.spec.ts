import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ALoadComponents } from './a-load-components';

describe('ALoadComponents', () => {
  let component: ALoadComponents;
  let fixture: ComponentFixture<ALoadComponents>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ALoadComponents],
    }).compileComponents();

    fixture = TestBed.createComponent(ALoadComponents);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
