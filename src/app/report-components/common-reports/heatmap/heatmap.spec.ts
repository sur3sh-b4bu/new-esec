import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';

import { Heatmap } from './heatmap';
import { ApiService } from '@app/core/service/api.service';
import { Gblfunction } from '@app/core/service/gblfunction.service';
import { HEATMAP_GRID_OPTIONS, initAgGrid } from '@app/core/service/grid.service';

describe('Heatmap', () => {
  let component: Heatmap;
  let fixture: ComponentFixture<Heatmap>;
  let gbl: Gblfunction;
  let lastSql = '';

  const longHourRows = [
    { c_date: '2026-12-08', hr: 9, qty_p: 12, qty_a: 6, qty_i: 24, holi: 'N' },
    { c_date: '2026-12-08', hr: 10, qty_p: 24, qty_a: 18, qty_i: 24, holi: 'N' },
    { c_date: '2026-12-07', hr: 10, qty_p: 10, qty_a: 4, qty_i: 24, holi: 'Y' },
  ];

  beforeEach(async () => {
    initAgGrid();
    lastSql = '';
    await TestBed.configureTestingModule({
      imports: [Heatmap],
      providers: [
        {
          provide: ApiService,
          useValue: {
            httpPost: (_endPoint: string, proc: { sql?: string }) => {
              lastSql = proc?.sql || '';
              return of({ status: 'PASS', message: longHourRows });
            },
          },
        },
      ],
    }).compileComponents();

    gbl = TestBed.inject(Gblfunction);
    gbl.software.set('TCNX');
    gbl.server.set('28000@MSILGLICTCPR1');
    gbl.feature.set('NX91110');
    gbl.statusStartDate.set('2021-02-01');
    gbl.statusEndDate.set('2026-12-08');

    fixture = TestBed.createComponent(Heatmap);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should call r_organization_utilization_hour and transpose long rows by c_date', () => {
    expect(component).toBeTruthy();
    expect(component.gridOptions).toBe(HEATMAP_GRID_OPTIONS);
    expect(component.colDefs.length).toBe(25);
    expect(lastSql).toBe(
      "call esms_m.r_organization_utilization_hour('28000@MSILGLICTCPR1','NX91110','2021-02-01','2026-12-08')",
    );
    expect(component.rowData().length).toBe(2);

    const dec8 = component.sortedRows()[0];
    expect(dec8.date).toBe('2026-12-08');
    expect(component.getCellValue(dec8, 9)).toBe('6 / 24 (25%)');
    expect(component.getCellValue(dec8, 10)).toBe('18 / 24 (75%)');
    expect(component.renderHourCell(dec8, 9)).toContain('<div class="hm-top">6 / 24</div><div class="hm-pct">25%</div>');
    expect(component.getCellValue(dec8, 11)).toBe('0 / 24 (0%)');
    expect(component.getCellValue({ qty_i: 0, peak: { 0: 0 }, avg: { 0: 0 } }, 0)).toBe(0);
    expect(component.breadcrumb()).toContain('Last Issued : 24');
  });

  it('should switch between average/peak, toggle used/issued and color bands, and format percentages', () => {
    const dec8 = component.sortedRows()[0];
    component.issued.set(false);
    expect(component.getCellValue(dec8, 9)).toBe('6 (25%)');

    component.utilizationType.set('peak');
    expect(component.getCellValue(dec8, 9)).toBe('12 (50%)');
    expect(component.getCellValue(dec8, 10)).toBe('24 (100%)');
    expect(component.getCellBg(dec8, 10)).toBe('#dc2626');

    component.toggleBand(6);
    expect(component.getCellBg(dec8, 10)).toBe('transparent');
    expect(component.getCellValue(dec8, 10)).toBe(0);

    component.used.set(false);
    expect(component.getCellValue(dec8, 9)).toBe('50%');
    expect(component.getCellValue(dec8, 10)).toBe('0%');
  });

  it('should support wide-format hour columns and workingDays toggle', () => {
    const wide = component.transposeData([
      { c_date: '2026-12-09', qty_i: 20, h9: 5, h10: 15 },
    ]);
    expect(wide.length).toBe(1);
    expect(component.getHourRaw(wide[0], 9)).toBe(5);
    expect(component.getHourRaw(wide[0], 10)).toBe(15);

    expect(fixture.nativeElement.querySelectorAll('input[type="checkbox"]').length).toBe(0);

    component.workingDays.set(true);
    expect(component.sortedRows().map((r) => r.date)).toEqual(['2026-12-08']);
  });
});
