import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ComputerDetail } from './computer-detail';

describe('ComputerDetail', () => {
  let component: ComputerDetail;
  let fixture: ComponentFixture<ComputerDetail>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ComputerDetail],
    }).compileComponents();

    fixture = TestBed.createComponent(ComputerDetail);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
