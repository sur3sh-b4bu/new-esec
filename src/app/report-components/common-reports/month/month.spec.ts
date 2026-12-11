import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { ColDef, ColGroupDef } from 'ag-grid-community';

import { Month } from './month';
import { ApiService } from '@app/core/service/api.service';
import { Gblfunction } from '@app/core/service/gblfunction.service';
import { initAgGrid } from '@app/core/service/grid.service';

describe('Month', () => {
  let component: Month;
  let fixture: ComponentFixture<Month>;
  let gbl: Gblfunction;
  let sqlCalls: string[] = [];

  const sampleRows = [
    {
      date: 'Feb-2021',
      max_qty_i: 1,
      qty_r: 0,
      qty_db: 0,
      tot_du_q: 0,
      tlh_24: 672,
      di: 0,
      de: 0,
      ad: 0,
      td: 0,
      days: 28,
      dp_days: 0,
    },
    {
      date: 'Mar-2021',
      max_qty_i: 1,
      qty_r: 0,
      qty_db: 0,
      tot_du_q: 13.1875,
      tlh_24: 744,
      di: 2,
      de: 0,
      ad: 0,
      td: 0,
      days: 31,
      dp_days: 1,
    },
  ];

  beforeEach(async () => {
    initAgGrid();
    sqlCalls = [];
    await TestBed.configureTestingModule({
      imports: [Month],
      providers: [
        {
          provide: ApiService,
          useValue: {
            httpPost: (_endPoint: string, proc: { sql?: string }) => {
              sqlCalls.push(proc?.sql || '');
              return of({ status: 'PASS', message: sampleRows });
            },
          },
        },
      ],
    }).compileComponents();

    gbl = TestBed.inject(Gblfunction);
    const tab = {
      Id: 101,
      MenuName: 'LicenseOrganization',
      subMenuName: 'Month',
      MenuIcon: '',
      software: 'RAMSIS',
      server: '28000@MSILSMES01',
      feature: 'comfort_assess_rnx',
    };
    gbl.tabarr.set([tab]);
    gbl.currenttab.set(tab);
    gbl.statusStartDate.set('2021-02-01');
    gbl.statusEndDate.set('2026-12-08');
    gbl.usagePerDay.set(10);

    fixture = TestBed.createComponent(Month);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should call r_organization_month and render FilterBar breadcrumb and rowCount', () => {
    expect(component).toBeTruthy();
    expect(sqlCalls.at(-1)).toBe(
      "call esms_m.r_organization_month('28000@MSILSMES01','comfort_assess_rnx','2021-02-01','2026-12-08','10','N')",
    );
    expect(component.rowData().length).toBe(2);
    expect(component.rowCount()).toBe('2');

    const crumbEl = fixture.nativeElement.querySelector('.breadcrumb-text') as HTMLElement | null;
    expect(crumbEl?.textContent?.trim()).toBe(
      'Month, RAMSIS, 28000@MSILSMES01, comfort_assess_rnx, 2021-02-01 To 2026-12-08',
    );
  });

  it('should define License Hours and Month colDefs cleanly', () => {
    const licGroup = component
      .colDefs()
      .find((c): c is ColGroupDef => 'children' in c && c.headerName === 'License Hours - 10 Hrs');
    expect(licGroup).toBeTruthy();
    expect(licGroup!.children.map((c) => (c as ColDef).headerName)).toEqual([
      'Used',
      'Available',
      '%',
    ]);
  });

  it('should react to FilterBar workingDays toggle and usagePerDay changes', () => {
    sqlCalls = [];
    gbl.updateActiveFilter('workingDays', false);
    gbl.usagePerDay.set(12);
    fixture.detectChanges();

    expect(sqlCalls.at(-1)).toBe(
      "call esms_m.r_organization_month('28000@MSILSMES01','comfort_assess_rnx','2021-02-01','2026-12-08','12','Y')",
    );
    const hasUpdatedHeader = component
      .colDefs()
      .some((c) => c.headerName === 'License Hours - 12 Hrs');
    expect(hasUpdatedHeader).toBe(true);
  });
});
