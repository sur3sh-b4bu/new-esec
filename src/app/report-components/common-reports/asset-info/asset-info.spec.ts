import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AssetInfo } from './asset-info';

describe('AssetInfo', () => {
  let component: AssetInfo;
  let fixture: ComponentFixture<AssetInfo>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AssetInfo],
    }).compileComponents();

    fixture = TestBed.createComponent(AssetInfo);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
