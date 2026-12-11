import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import * as Highcharts from 'highcharts';
import { provideHighcharts } from 'highcharts-angular';

import { History } from './history';
import { ApiService } from '@app/core/service/api.service';
import { Gblfunction } from '@app/core/service/gblfunction.service';

describe('History', () => {
  let component: History;
  let fixture: ComponentFixture<History>;
  let gbl: Gblfunction;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [History],
      providers: [
        provideHighcharts({ instance: () => Promise.resolve(Highcharts) }),
        {
          provide: ApiService,
          useValue: { httpPost: () => of({ status: 'PASS', message: [] }) },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(History);
    component = fixture.componentInstance;
    gbl = TestBed.inject(Gblfunction);
    await fixture.whenStable();
  });

  it('should create and read global percentile', () => {
    expect(component).toBeTruthy();
    gbl.percentile.set(75);
    expect(component.gbl.percentile()).toBe(75);
  });
});
