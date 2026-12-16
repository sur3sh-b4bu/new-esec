import { ReportDetail } from './report-detail';
import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { ApiService } from '@app/core/service/api.service';
import { LoadGrid } from './load-grid';
import { calculateRows, monthlyRows, percentileRows, treeRows } from './report-data';

describe('Report Type 1', () => {
  it('uses matching license IDs and switches between server and consolidated procedures', () => {
    const calls: string[] = [];
    const api = {
      httpPost: (_: string, args: { sql: string }) => {
        calls.push(args.sql);
        return of({ status: 'PASS', message: [{ lic_name: 'CAD', server: 'A', lic: 'F' }] });
      },
    };
    TestBed.configureTestingModule({
      imports: [LoadGrid],
      providers: [{ provide: ApiService, useValue: api }],
    });
    TestBed.overrideComponent(LoadGrid, { set: { template: '', imports: [] } });
    const fixture = TestBed.createComponent(LoadGrid);
    fixture.componentRef.setInput('parameters', [
      { server: 'A', lic: 'F' },
      { server: 'B', lic: 'G' },
    ]);
    fixture.componentRef.setInput('selectedReport', 'Utilization');
    fixture.detectChanges();
    expect(calls).toHaveLength(1);
    expect(calls[0]).toContain('utilization_c(');
    expect(calls[0]).toContain('[{"svr":"A","ftr":"F"},{"svr":"B","ftr":"G"}]');
    fixture.componentInstance.radioVal.set('consolidated');
    fixture.detectChanges();
    expect(calls[1]).toContain('utilization_p(');
    expect(calls[2]).toContain('utilization_c(');
    const rows = fixture.componentInstance.rowData();
    expect(rows.map((r) => r.path)).toEqual([['CAD'], ['CAD', 'A']]);
    fixture.componentInstance.openDetails(rows[0]);
    expect(fixture.componentInstance.detail()?.pairs).toEqual([{ svr: 'A', ftr: 'F' }]);
    fixture.componentRef.setInput('selectedReport', 'Checkout User');
    fixture.componentInstance.timed.set(true);
    fixture.detectChanges();
    expect(calls.at(-1)).toContain('checkout_user_date_time(');
    fixture.componentRef.setInput('selectedReport', 'Usage');
    fixture.componentInstance.usageMode.set('join');
    fixture.detectChanges();
    expect(calls.at(-1)).toContain('usage_join(');
  });
  it('routes heatmaps and comparisons and aligns data by date', () => {
    const calls: string[] = [];
    const api = {
      httpPost: (_: string, args: { sql: string }) => {
        calls.push(args.sql);
        const date = args.sql.includes('"B"') ? '2026-01-02' : '2026-01-01';
        return of({
          status: 'PASS',
          message: [{ date, c_date: date, c_hour: '09', qty_p: 4, p_qty_p: 50, qty_dp: 4 }],
        });
      },
    };
    TestBed.configureTestingModule({
      imports: [ReportDetail],
      providers: [{ provide: ApiService, useValue: api }],
    });
    TestBed.overrideComponent(ReportDetail, {
      set: { template: '<dialog #dialog></dialog>', imports: [] },
    });
    const fixture = TestBed.createComponent(ReportDetail);
    fixture.componentRef.setInput('detail', {
      source: 'merge_p',
      issued: 8,
      pairs: [
        { svr: 'A', ftr: 'F' },
        { svr: 'B', ftr: 'G' },
      ],
    });
    const c = fixture.componentInstance;
    fixture.nativeElement.querySelector('dialog').showModal = () => {};
    fixture.detectChanges();
    expect(calls[0]).toContain('utilization_merge_p_chart');
    c.mode.set('Heatmap');
    fixture.detectChanges();
    expect(calls[1]).toContain('utilization_merge_p_hour');
    expect(c.heat().days[0].cells[0].text).toBe('4 / 8');
    c.mode.set('Compare');
    fixture.detectChanges();
    expect(calls.filter((sql) => sql.includes('utilization_c_chart'))).toHaveLength(2);
    expect(c.chart().series).toMatchObject([{ data: [4, null] }, { data: [null, 4] }]);
  });
  it('computes weighted monthly totals from both servers', () => {
    const common = { lic_name: 'CAD', c_month: 'Jan', tlh: 24, du: 4, qty_dp: 2 };
    const rows = monthlyRows(
      [
        { ...common, server: 'A', qty_i: 2 },
        { ...common, server: 'B', qty_i: 6 },
      ],
      8,
    );
    expect(rows).toHaveLength(3);
    expect(rows[0]).toMatchObject({ Jan_peak: 50, Jan_used: 50, Jan_tlh: 16, Jan_qty_i: 8 });
  });
  it('counts all days but excludes zero usage from the percentile', () => {
    const rows = [0, 2, 4, 6].map((qty_dp) => ({ lic_name: 'CAD', server: 'A', qty_dp }));
    expect(
      percentileRows(rows, [{ lic_name: 'CAD', server: 'A', l_qty_i: 7 }], 50, true)[0],
    ).toMatchObject({
      dp: 6,
      nod: 4,
      nod_dp: 1,
      percentile_dp: 4,
      nod_percentile_dp: 2,
      l_qty_i: 7,
    });
  });
  it('keeps server and feature identifiers for merge charts', () => {
    const rows = treeRows(
      'Merge',
      [{ lic_name: 'Combined' }],
      [{ server_lic: 'A -- CAD', lic: 'F' }],
    );
    expect(rows[1]).toMatchObject({ server: 'A', lic: 'F', path: ['Combined', 'A -- CAD'] });
  });
  it('calculates hours safely for zero days and multiple checkouts', () => {
    const sample = [{ du: 4, dw: 2, qty_u: 3, count_days: 0 }];
    expect(calculateRows('Usage', sample, 8)[0]['c_du']).toBe(0);
    expect(calculateRows('Checkout User', sample, 8)[0]['lic_hrs']).toBe(12);
    expect(calculateRows('Utilization and Hours', sample, 8)[0]).toMatchObject({
      p_du: 50,
      p_dw: 25,
    });
  });
});
