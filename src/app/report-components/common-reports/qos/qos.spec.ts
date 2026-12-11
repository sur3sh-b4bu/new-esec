import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import * as Highcharts from 'highcharts';
import { provideHighcharts } from 'highcharts-angular';

import { Qos } from './qos';
import { ApiService } from '@app/core/service/api.service';
import { Gblfunction } from '@app/core/service/gblfunction.service';

describe('Qos', () => {
  let component: Qos;
  let fixture: ComponentFixture<Qos>;
  let gbl: Gblfunction;
  let sqlCalls: string[] = [];

  const sampleRows = [
    { used: 3 },
    { used: 1 },
    { used: 1 },
    { used: 0 },
    { used: 0 },
    { used: 0 },
    { used: 0 },
    { used: 0 },
    { used: 0 },
    { used: 0 },
  ];

  const sampleUsageRows = [
    { used: 15 },
    { used: 5 },
    { used: 0 },
    { used: 0 },
    { used: 0 },
    { used: 0 },
    { used: 0 },
    { used: 0 },
    { used: 0 },
    { used: 0 },
  ];

  beforeEach(async () => {
    sqlCalls = [];
    await TestBed.configureTestingModule({
      imports: [Qos],
      providers: [
        provideHighcharts({ instance: () => Promise.resolve(Highcharts) }),
        {
          provide: ApiService,
          useValue: {
            httpPost: (_endPoint: string, proc: { sql?: string }) => {
              const sql = proc?.sql || '';
              sqlCalls.push(sql);
              if (sql.includes('r_organization_qos_1')) {
                return of({ status: 'PASS', message: sampleUsageRows });
              }
              return of({ status: 'PASS', message: sampleRows });
            },
          },
        },
      ],
    }).compileComponents();

    gbl = TestBed.inject(Gblfunction);
    gbl.software.set('NX');
    gbl.server.set('28000@SRV');
    gbl.feature.set('nx_feat');
    gbl.statusStartDate.set('01-Jan-2025');
    gbl.statusEndDate.set('10-Jan-2025');
    gbl.statusStartTime.set('09:00');
    gbl.statusEndTime.set('18:45');
    gbl.usagePerDay.set(10);

    fixture = TestBed.createComponent(Qos);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should call QOS stored procedures and format header labels', () => {
    expect(component).toBeTruthy();
    expect(sqlCalls.some((s) => s.includes('r_organization_qos('))).toBe(true);
    expect(sqlCalls.some((s) => s.includes('r_organization_qos_1('))).toBe(true);
    expect(component.totalLabel()).toBe('Total Days : 10');
    expect(component.unusedLabel()).toBe('Unused Days : 7');
    expect(component.breadcrumb()).toContain('QOS, NX, 28000@SRV, nx_feat');
  });

  it('should compute linear/actual percentages and configure dynamic axes and marker dataLabels', () => {
    expect(component.linearData()).toEqual([
      { licUsed: 1, dayUsed: 3, percentage: 30 },
      { licUsed: 2, dayUsed: 1, percentage: 10 },
      { licUsed: 3, dayUsed: 1, percentage: 10 },
    ]);
    expect(component.actualData()).toEqual([
      { licUsed: 1, dayUsed: 3, percentage: 30 },
      { licUsed: 3, dayUsed: 1, percentage: 10 },
    ]);

    const opts = component.chartOptions();
    const yAxes = opts.yAxis as Highcharts.YAxisOptions[];
    expect(opts.chart?.height).toBeUndefined();
    expect(yAxes[0].max).toBeUndefined();
    expect(yAxes[0].endOnTick).toBe(false);
    expect(yAxes[1].max).toBeCloseTo(11, 5);
    expect(yAxes[1].endOnTick).toBe(false);

    const linePlotLabels = opts.plotOptions?.line?.dataLabels as Highcharts.DataLabelsOptions;
    expect(linePlotLabels.format).toBeUndefined();

    const daysSeries = opts.series?.[1] as Highcharts.SeriesLineOptions;
    expect((daysSeries.dataLabels as Highcharts.DataLabelsOptions).format).toBe('{point.y}');

    const markerSeries = opts.series?.find((s) => s.name === 'Percentage (90)') as Highcharts.SeriesLineOptions;
    expect(markerSeries).toBeTruthy();
    const fmt = (markerSeries.dataLabels as Highcharts.DataLabelsOptions).formatter!;
    expect(fmt.call({ y: 0 } as Highcharts.Point, {})).toBeNull();
    expect(fmt.call({ y: 10 } as Highcharts.Point, {})).toBe('2');
  });

  it('should compute linearUsageData with gbl.usagePerDay and include Usage series when enabled', () => {
    expect(component.linearUsageData()).toEqual([
      { licUsed: 1, dayUsed: 2, percentage: 20 },
      { licUsed: 2, dayUsed: 1, percentage: 10 },
    ]);

    component.hoursPerDay.set(true);
    const opts = component.chartOptions();
    expect(opts.series?.some((s) => s.name === 'Usage Percentage')).toBe(true);
    const usageMarker = opts.series?.find(
      (s) => s.name === 'Usage Percentage (90)',
    ) as Highcharts.SeriesLineOptions;
    expect(usageMarker).toBeTruthy();
    const fmt = (usageMarker.dataLabels as Highcharts.DataLabelsOptions).formatter!;
    expect(fmt.call({ y: 0 } as Highcharts.Point, {})).toBeNull();
    expect(fmt.call({ y: 10 } as Highcharts.Point, {})).toBe('2');
  });

  it('should validate bounds in setNum, interpolate in getPercentageValue, and fit polynomial', () => {
    component.setNum(component.percentageInput, '85', 0, 100);
    expect(component.percentageInput()).toBe(85);
    component.setNum(component.percentageInput, '150', 0, 100);
    expect(component.percentageInput()).toBe(85);

    const pred = component.getPercentageValue([1, 2, 3], [24.9, 6.6, 0.3], 10, 1);
    expect(pred.achievable).toBe(true);
    expect(pred.licCntText).toBe('1.8');

    const coeffs = component.fitPolynomial(
      [
        [1, 3],
        [2, 5],
        [3, 7],
      ],
      1,
    );
    expect(coeffs?.[0]).toBeCloseTo(1, 5);
    expect(coeffs?.[1]).toBeCloseTo(2, 5);
  });

  it('should pass working hours and workingDays flags when toggled', () => {
    sqlCalls = [];
    component.hoursType.set('workingHours');
    component.workingDays.set(true);
    fixture.detectChanges();

    const call = sqlCalls.find((s) => s.includes('r_organization_qos(')) || '';
    expect(call).toContain("'workingHours','Y'");
    expect(call).toContain("'09:00','18:45'");
    expect(component.breadcrumb()).toContain('09:00 - 18:45');
  });
});
