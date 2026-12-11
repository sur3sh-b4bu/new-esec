import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHighcharts } from 'highcharts-angular';
import * as Highcharts from 'highcharts';
import { of } from 'rxjs';
import { vi } from 'vitest';
import { ApiService } from '@app/core/service/api.service';
import { Gblfunction } from '@app/core/service/gblfunction.service';
import { Scatter, formatMinutesToHHmm, parseTimeToMinutes } from './scatter';

describe('Scatter', () => {
  let fixture: ComponentFixture<Scatter>;
  let component: Scatter;
  let gbl: Gblfunction;
  let httpPostSpy: ReturnType<typeof vi.fn>;

  const avgResponse = {
    status: 'success',
    message: [
      {
        qty_dp: 4,
        p_dp: 80,
        qty_da: 2,
        p_da: 40,
        qty_dpm: 3,
        p_dpm: 60,
        qty_dam: 2,
        p_dam: 40,
        qty_wp: 3,
        p_wp: 60,
        qty_wa: 1,
        p_wa: 20,
        qty_wpm: 2,
        p_wpm: 40,
        qty_wam: 1,
        p_wam: 20,
      },
    ],
  };

  const scatterResponse = {
    status: 'success',
    message: [
      { c_time: '10:00', qty_u: 4, p_qty_u: 80, qty_i: 5, holi_date: 'N', qty_dp: 4, qty_wp: 3 },
      { c_time: '10:30', qty_u: 2, p_qty_u: 40, qty_i: 5, holi_date: 'Y', qty_dp: 2, qty_wp: 0 },
    ],
  };

  beforeEach(async () => {
    httpPostSpy = vi.fn((_endpoint: string, body: { sql: string }) => {
      if (body.sql.includes('r_organization_utilization_scatter_avg')) {
        return of(avgResponse);
      }
      return of(scatterResponse);
    });

    await TestBed.configureTestingModule({
      imports: [Scatter],
      providers: [
        provideHighcharts({
          instance: () => Promise.resolve(Highcharts),
        }),
        {
          provide: ApiService,
          useValue: { httpPost: httpPostSpy },
        },
      ],
    }).compileComponents();

    gbl = TestBed.inject(Gblfunction);
    gbl.statusStartDate.set('2026-01-01');
    gbl.statusEndDate.set('2026-01-31');
    gbl.statusStartTime.set('09:00');
    gbl.statusEndTime.set('18:00');
    gbl.currenttab.set({
      Id: 1,
      MenuName: 'License',
      subMenuName: 'Utilization',
      MenuIcon: '',
      software: 'MATLAB',
      server: '27000@srv1',
      feature: 'MATLAB',
    });

    fixture = TestBed.createComponent(Scatter);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('calls both scatter stored procedures and builds ISSUED, normal, and holiday series', () => {
    const calledSqls = httpPostSpy.mock.calls.map((c: any[]) => c[1].sql as string);
    expect(calledSqls.some((s) => s.includes("r_organization_utilization_scatter_avg('27000@srv1','MATLAB','2026-01-01','2026-01-31','09:00','18:00','y')"))).toBe(true);
    expect(calledSqls.some((s) => s.includes("r_organization_utilization_scatter('27000@srv1','MATLAB','2026-01-01','2026-01-31','y')"))).toBe(true);

    const options = component.chartOptions();
    const series = options.series as Highcharts.SeriesOptionsType[];
    expect(series.map((s) => s.name)).toEqual(['ISSUED', 'Working Day', 'Holiday']);

    const workingSeries = series[1] as Highcharts.SeriesScatterOptions;
    const holidaySeries = series[2] as Highcharts.SeriesScatterOptions;
    expect(workingSeries.data).toEqual([[600, 4]]);
    expect(holidaySeries.color).toBe('#ef4444');
    expect(holidaySeries.data).toEqual([[630, 2]]);
  });

  it('adds and removes yAxis plotLines when toggling sidebar metrics', () => {
    const initialPlotLines = ((component.chartOptions().yAxis as Highcharts.YAxisOptions).plotLines ?? []);
    expect(initialPlotLines.map((p) => p.id)).toEqual(['id_dp']);
    expect(initialPlotLines[0].value).toBe(4);

    component.toggleMetric('WPM');
    const updatedPlotLines = ((component.chartOptions().yAxis as Highcharts.YAxisOptions).plotLines ?? []);
    expect(updatedPlotLines.map((p) => p.id)).toEqual(['id_dp', 'id_wpm']);
    expect(updatedPlotLines[1].value).toBe(2);
  });

  it('switches to percentage mode without ISSUED line and scales Y axis 0..110', () => {
    component.plotType.set('percentage');
    fixture.detectChanges();

    const options = component.chartOptions();
    const yAxis = options.yAxis as Highcharts.YAxisOptions;
    expect(yAxis.min).toBe(0);
    expect(yAxis.max).toBe(110);

    const series = options.series as Highcharts.SeriesOptionsType[];
    expect(series.map((s) => s.name)).toEqual(['Working Day', 'Holiday']);
    expect((series[0] as Highcharts.SeriesScatterOptions).data).toEqual([[600, 80]]);
    expect((series[1] as Highcharts.SeriesScatterOptions).data).toEqual([[630, 40]]);
  });

  it('re-fetches with holiday="n" when Working Days is toggled', () => {
    httpPostSpy.mockClear();
    const toggleEl: HTMLElement = fixture.nativeElement.querySelector('.working-days-toggle');
    toggleEl.click();
    fixture.detectChanges();

    const calledSqls = httpPostSpy.mock.calls.map((c: any[]) => c[1].sql as string);
    expect(calledSqls.some((s) => s.includes("'n')"))).toBe(true);
  });

  it('emits intervalSelected when clicking a non-scatter interval button', () => {
    const emitted: string[] = [];
    component.intervalSelected.subscribe((val) => emitted.push(val));

    const buttons: NodeListOf<HTMLButtonElement> = fixture.nativeElement.querySelectorAll('.interval-item');
    const dayBtn = Array.from(buttons).find((b) => b.textContent?.trim() === 'D');
    expect(dayBtn).toBeTruthy();
    dayBtn!.click();

    expect(emitted).toEqual(['day']);
  });

  it('parses and formats HH:mm minutes accurately and guards empty counts', () => {
    expect(parseTimeToMinutes('14:30')).toBe(870);
    expect(parseTimeToMinutes('invalid')).toBeNull();
    expect(formatMinutesToHHmm(870)).toBe('14:30');
    expect(component.nonZeroDayCount()).toBe(2);
    expect(component.nonZeroWorkCount()).toBe(1);
    expect(component.dayMetricItems()[0].label).toContain('DP 4 (80%) [1/2 => 50.0%]');
  });
});
