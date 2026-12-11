import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import * as Highcharts from 'highcharts';
import { provideHighcharts } from 'highcharts-angular';

import { Hours } from './hours';
import { ApiService } from '@app/core/service/api.service';
import { Gblfunction } from '@app/core/service/gblfunction.service';
import { initAgGrid } from '@app/core/service/grid.service';

describe('Hours', () => {
  let component: Hours;
  let fixture: ComponentFixture<Hours>;
  let lastSql = '';
  let gbl: Gblfunction;

  beforeEach(async () => {
    initAgGrid();
    lastSql = '';
    await TestBed.configureTestingModule({
      imports: [Hours],
      providers: [
        provideHighcharts({ instance: () => Promise.resolve(Highcharts) }),
        {
          provide: ApiService,
          useValue: {
            httpPost: (_endPoint: string, proc: any) => {
              lastSql = proc?.sql || '';
              return of({
                status: 'PASS',
                message: [
                  { c_month: 'Dec-2022', used_hours: 152.1, license_hours: 960, work_hours: 120 },
                  { c_month: 'Jul-2023', used_hours: 3000, license_hours: 2400, work_hours: 900 },
                ],
              });
            },
          },
        },
      ],
    }).compileComponents();

    gbl = TestBed.inject(Gblfunction);
    gbl.usagePerDay.set(10);
    gbl.statusStartDate.set('2021-01-01');
    gbl.statusEndDate.set('2026-12-08');
    const orgTab = {
      Id: 501,
      MenuName: 'LicenseOrganization',
      subMenuName: 'Hours',
      MenuIcon: '',
      software: 'NI_Package',
      server: '27003@MSILENGSAOLIC01',
      feature: 'DIAdem_CRA_PKG',
      scope: 'organization' as const,
    };
    gbl.tabarr.set([orgTab]);
    gbl.currenttab.set(orgTab);

    fixture = TestBed.createComponent(Hours);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should call r_organization_usage_month dynamically and render bottom grid toolbar', () => {
    expect(component).toBeTruthy();
    expect(lastSql).toBe(
      "call esms_m.r_organization_usage_month('27003@MSILENGSAOLIC01','DIAdem_CRA_PKG','2021-01-01','2026-12-08','10','Y')",
    );
    expect(component.breadcrumb()).toBe(
      'Hours [Month], NI_Package, 27003@MSILENGSAOLIC01, DIAdem_CRA_PKG, 2021-01-01 To 2026-12-08, Hours 10',
    );
    expect(fixture.nativeElement.querySelectorAll('input[type="checkbox"]').length).toBe(0);
    expect(fixture.nativeElement.querySelector('.grid-toolbar .show-grid-btn')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('.grid-panel.is-visible')).toBeNull();

    const btn = fixture.nativeElement.querySelector('.grid-toolbar .show-grid-btn') as HTMLElement;
    btn.click();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.grid-panel.is-visible')).toBeTruthy();
  });

  it('should call r_group_usage_month when opened from a Group tab', () => {
    lastSql = '';
    const groupTab = {
      Id: 502,
      MenuName: 'LicenseOrganization',
      subMenuName: 'Hours',
      MenuIcon: '',
      software: 'NI_Package',
      server: '27003@MSILENGSAOLIC01',
      feature: 'DIAdem_ADV_PKG',
      scope: 'group' as const,
      groupType: 'HOST_GROUP',
      groupName: '"CLTHPMU8165_GROUP"',
    };
    gbl.tabarr.set([groupTab]);
    gbl.currenttab.set(groupTab);
    const grpFixture = TestBed.createComponent(Hours);
    grpFixture.detectChanges();

    expect(lastSql).toBe(
      `call esms_m.r_group_usage_month('27003@MSILENGSAOLIC01','DIAdem_ADV_PKG','HOST_GROUP','"CLTHPMU8165_GROUP"','2021-01-01','2026-12-08','10','Y')`,
    );
  });
});
