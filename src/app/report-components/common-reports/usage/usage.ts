import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  computed,
  effect,
  inject,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import * as Highcharts from 'highcharts';
import { HighchartsChartComponent } from 'highcharts-angular';
import { ColDef, ColGroupDef } from 'ag-grid-community';
import { AgGridAngular } from 'ag-grid-angular';
import { ApiService } from '@app/core/service/api.service';
import { Gblfunction, TAB_ID } from '@app/core/service/gblfunction.service';
import { FilterBar, FilterToggleGroup } from '@app/shared/filter-bar/filter-bar';
import { Dictionary } from '@app/core/service/dictionary.service';

export type UsageTab = 'summary' | 'daywiseSummary' | 'daywiseSession' | 'matrix';
export type MatrixTab = 'division' | 'department' | 'group' | 'cluster';
export type MatrixMetric =
  'all' | 'totalHours' | 'workHours' | 'totalLicenseHours' | 'workLicenseHours';

@Component({
  selector: 'app-usage',
  standalone: true,
  imports: [FilterBar, AgGridAngular, HighchartsChartComponent],
  templateUrl: './usage.html',
  styleUrl: './usage.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})

export class Usage implements OnDestroy {
  public api = inject(ApiService);
  public gbl = inject(Gblfunction);
  public dict = inject(Dictionary);
  private readonly tabId = inject(TAB_ID, { optional: true }) ?? this.gbl.currenttab()?.Id;
  private readonly cache = new Map<string, any[]>();
  private readonly matrixBody = viewChild<ElementRef<HTMLElement>>('matrixBody');
  private readonly pieContainer = viewChild<ElementRef<HTMLElement>>('pieContainer');
  private resizeObserver?: ResizeObserver;
  private pieContainerHeight = signal<number>(0);

  public matrixLeftWidth = signal<number>(455);
  public isMatrixGridCollapsed = signal<boolean>(false);
  public userPopupGroup = signal<string | null>(null);
  public userPopupSearch = signal<string>('');

  public readonly mainTabs: { id: UsageTab; label: string }[] = [
    { id: 'summary', label: 'Summary' },
    { id: 'daywiseSummary', label: 'Daywise Summary' },
    { id: 'daywiseSession', label: 'Daywise Session' },
    { id: 'matrix', label: 'Matrix' },
  ];

  public readonly matrixTabs: { id: MatrixTab; label: string }[] = [
    { id: 'division', label: 'Division' },
    { id: 'department', label: 'Department' },
    { id: 'group', label: 'Group' },
    { id: 'cluster', label: 'Cluster' },
  ];

  public activeTab = signal<UsageTab>('summary');
  public matrixTab = signal<MatrixTab>('division');
  public matrixMetric = signal<MatrixMetric>('all');
  public workingDays = signal<boolean>(false);
  public rowData = signal<any[]>([]);

  private readonly tabInfo = computed(
    () => this.gbl.tabarr().find((t) => t.Id === this.tabId) ?? this.gbl.currenttab(),
  );
  public readonly software = computed(() => this.tabInfo()?.software || this.gbl.software() || '');
  public readonly server = computed(() => this.tabInfo()?.server || this.gbl.server() || '');
  public readonly feature = computed(() => this.tabInfo()?.feature || this.gbl.feature() || '');

  public readonly activeTabLabel = computed(
    () => this.mainTabs.find((t) => t.id === this.activeTab())?.label ?? 'Summary',
  );

  public readonly breadcrumb = computed(() =>
    [
      `Usage [${this.activeTabLabel()}]`,
      this.software(),
      this.server(),
      this.feature(),
      `${this.gbl.statusStartDate()} To ${this.gbl.statusEndDate()}`,
    ]
      .filter(Boolean)
      .join(', '),
  );

  public readonly filteredRows = computed(() => {
    const rows = this.rowData();
    if (this.activeTab() === 'summary' || !this.workingDays()) return rows;
    return rows.filter((r) => String(r?.holi ?? r?.holi_date ?? '').toUpperCase() !== 'Y');
  });

  public readonly usageColDefs = computed<ColDef[]>(() => {
    return [
      {
        headerName: this.dict.HEADER_SERIALNO,
        valueGetter: 'node.rowIndex + 1',
        width: 65,
        pinned: 'left',
        filter: false,
      },
      {
        field: 'asset_info',
        headerName: this.dict.HEADER_ASSET_INFO,
        width: 150,
        filter: 'agSetColumnFilter',
      },
      {
        groupId: 'user',
        headerName: this.dict.HEADER_USER,
        children: [
          {
            field: 'user_id',
            headerName: this.dict.HEADER_USERID,
            width: 150,
            filter: 'agNumberColumnFilter',
          },
          {
            field: 'user_name',
            headerName: this.dict.HEADER_USERNAME,
            width: 200,
            filter: 'agSetColumnFilter',
          },
          {
            field: 'region',
            headerName: this.gbl.settings()?.['LBL_REGION'] || 'Region',
            width: 150,
            filter: 'agSetColumnFilter',
          },
          {
            field: 'country',
            headerName: this.gbl.settings()?.['LBL_COUNTRY'] || 'Country',
            width: 150,
            filter: 'agSetColumnFilter',
          },
          {
            field: 'divn',
            headerName: this.gbl.settings()?.['LBL_DIVISION'] || 'Division',
            width: 150,
            filter: 'agSetColumnFilter',
          },
          {
            field: 'dept',
            headerName: this.gbl.settings()?.['LBL_DEPARTMENT'] || 'Department',
            width: 150,
            filter: 'agSetColumnFilter',
          },

          {
            field: 'section',
            headerName: this.gbl.settings()?.['LBL_SECTION'] || 'Section',
            width: 150,
            filter: 'agSetColumnFilter',
          },
          {
            field: 'rpt_id',
            headerName: this.dict.HEADER_REPORTING_ID,
            width: 150,
            filter: 'agNumberColumnFilter',
          },
          {
            field: 'city',
            headerName: this.gbl.settings()?.['LBL_CITY'] || 'City',
            width: 150,
            filter: 'agSetColumnFilter',
          },
          {
            field: 'state',
            headerName: this.gbl.settings()?.['LBL_STATE'] || 'State',
            width: 150,
            filter: 'agSetColumnFilter',
          },
          {
            field: 'bldg',
            headerName: this.gbl.settings()?.['LBL_BUILDING'] || 'Building',
            width: 150,
            filter: 'agSetColumnFilter',
          },
        ],
      },
      {
        field: 'clus',
        headerName: this.dict.HEADER_CLUSTER,
        width: 95,
        filter: 'agSetColumnFilter',
      },
      {
        headerName: this.dict.HEADER_GROUP,
        children: [
          {
            field: 'g_type',
            headerName: this.dict.HEADER_GROUPTYPE,
            width: 90,
          },
          {
            field: 'g_name',
            headerName: this.dict.HEADER_GROUPNAME,
            width: 96,
          },
        ],
      },
      {
        field: 'ver',
        headerName: this.dict.HEADER_VERSION,
        width: 67,
      },
      {
        field: 'lic_type',
        headerName: this.dict.HEADER_LICENSE_TYPE,
        width: 90,
      },
      {
        field: 'wksn',
        headerName: this.dict.HEADER_COMPUTER,
        width: 101,
      },
      ...(this.activeTab() != 'summary'
        ? [
            {
              field: 'date',
              headerName: this.dict.HEADER_DATE,
              width: 101,
            },
            {
              field: 'holi_date',
              headerName: this.dict.HEADER_HOLIDAY,
              width: 101,
            },
          ]
        : []),
      ...(this.activeTab() == 'daywiseSession'
        ? [
            {
              headerName: this.dict.HEADER_TIME,
              children: [
                {
                  field: 'i_time',
                  headerName: this.dict.HEADER_IN,
                  width: 101,
                },
                {
                  field: 'o_time',
                  headerName: this.dict.HEADER_OUT,
                  width: 101,
                },
              ],
            },
            {
              headerName: this.dict.HEADER_START,
              children: [
                {
                  field: 's_date',
                  headerName: this.dict.HEADER_DATE,
                  width: 101,
                },
                {
                  field: 's_time',
                  headerName: this.dict.HEADER_TIME,
                  width: 101,
                },
              ],
            },
            {
              field: 'qty_u',
              headerName: this.dict.HEADER_USED,
              width: 101,
            },
            {
              field: 'qty_b',
              headerName: this.dict.HEADER_BORROW,
              width: 101,
            },
          ]
        : []),
      {
        headerName: `${this.dict.HEADER_HOURS} - ${this.gbl.usagePerDay()} Hrs`,
        children: [
          {
            field: 'du',
            headerName: this.dict.HEADER_TOTAL,
            width: 90,
            filter: 'agNumberColumnFilter',
          },
          {
            field: 'du_q',
            headerName: this.dict.HEADER_PERCENTAGE,
            width: 70,
            filter: 'agNumberColumnFilter',
            valueGetter: (params: any) => {
              const du = params.data?.du;
              const countDays = params.data?.count_days || 1;
              const usagePerDay = this.gbl.usagePerDay();

              if (du == null || !countDays || !usagePerDay) {
                return null;
              }
              return (du / (countDays * usagePerDay)) * 100;
            },
            valueFormatter: this.gbl.statusPercentFormatter.bind(this.gbl),
          },
          {
            field: 'dw',
            headerName: this.dict.HEADER_WORK,
            width: 90,
            filter: 'agNumberColumnFilter',
          },
          {
            field: 'dw_q',
            headerName: this.dict.HEADER_PERCENTAGE,
            width: 70,
            filter: 'agNumberColumnFilter',
            valueGetter: (params: any) => {
              const dw = params.data?.dw;
              const countDays = params.data?.count_days || 1;
              const usagePerDay = this.gbl.usagePerDay();

              if (dw == null || !countDays || !usagePerDay) {
                return null;
              }
              return (dw / (countDays * usagePerDay)) * 100;
            },
            valueFormatter: this.gbl.statusPercentFormatter.bind(this.gbl),
          },
        ],
      },
      {
        headerName: this.dict.HEADER_LICENSE_HOURS,
        children: [
          {
            field: 'du',
            headerName: this.dict.HEADER_TOTAL,
            width: 91,
            filter: 'agNumberColumnFilter',
          },
          {
            field: 'dw',
            headerName: this.dict.HEADER_WORK,
            width: 106,
            filter: 'agNumberColumnFilter',
          },
        ],
      },
      ...(this.activeTab() === 'summary'
        ? [
            {
              headerName: this.dict.HEADER_COUNT,
              children: [
                {
                  field: 'count_days',
                  headerName: this.dict.HEADER_DAYS,
                  width: 90,
                  filter: 'agNumberColumnFilter',
                },
                {
                  field: 'session',
                  headerName: this.dict.HEADER_SESS_NAME,
                  width: 76,
                  filter: 'agNumberColumnFilter',
                },
              ],
            },
            {
              field: 'a_date',
              headerName: this.dict.HEADER_A_DATE,
              width: 123,
              filter: 'agSetColumnFilter',
              comparator: (a: any, b: any) => {
                if (!a) return -1;
                if (!b) return 1;
                return (
                  this.gbl.gblCustomNewDate(a).getTime() - this.gbl.gblCustomNewDate(b).getTime()
                );
              },
            },
          ]
        : []),
    ];
  });

  constructor() {
    effect(() => {
      const tab = this.activeTab();
      const procTab: Exclude<UsageTab, 'matrix'> = tab === 'matrix' ? 'summary' : tab;
      const server = this.gbl.esc(this.server());
      const feature = this.gbl.esc(this.feature());
      const start = this.gbl.esc(this.gbl.statusStartDate());
      const end = this.gbl.esc(this.gbl.statusEndDate());
      const isWorking = procTab === 'summary' ? (this.workingDays() ? 'N' : 'Y') : '';

      untracked(() => this.loadUsageTab(procTab, server, feature, start, end, isWorking));
    });

    effect(() => {
      const el = this.pieContainer()?.nativeElement;
      if (!el || typeof ResizeObserver === 'undefined') return;
      this.resizeObserver?.disconnect();
      this.resizeObserver = new ResizeObserver(() => {
        if (el.clientHeight > 0) this.pieContainerHeight.set(el.clientHeight);
        requestAnimationFrame(() => Highcharts.charts.forEach((c) => c?.reflow()));
      });
      this.resizeObserver.observe(el);
    });
  }

  ngOnDestroy() {
    this.resizeObserver?.disconnect();
  }

  toggleMatrixGrid() {
    this.isMatrixGridCollapsed.update((v) => !v);
  }

  onUserCellClicked(params: any) {
    const groupName = params?.data?.name;
    if (!groupName) return;
    this.userPopupSearch.set('');
    this.userPopupGroup.set(groupName);
  }

  closeUserPopup() {
    this.userPopupGroup.set(null);
    this.userPopupSearch.set('');
  }

  public readonly userPopupRows = computed(() => {
    const target = this.userPopupGroup();
    if (!target) return [];
    const field = this.matrixScopeField();
    const key = target.toUpperCase();
    return this.rowData().filter(
      (r) => (String(r?.[field] ?? '').trim() || 'Not Available').toUpperCase() === key,
    );
  });

  startResize(event: MouseEvent) {
    event.preventDefault();
    const container = this.matrixBody()?.nativeElement;
    if (!container) return;
    const startX = event.clientX;
    const startWidth = this.isMatrixGridCollapsed() ? 0 : this.matrixLeftWidth();
    const maxWidth = Math.max(240, container.clientWidth - 280);

    const onMove = (e: MouseEvent) => {
      const next = Math.min(maxWidth, Math.max(220, startWidth + (e.clientX - startX)));
      this.isMatrixGridCollapsed.set(false);
      this.matrixLeftWidth.set(next);
    };
    const onUp = () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  }

  public readonly matrixFilterGroups = computed<FilterToggleGroup[]>(() => [
    {
      options: [
        {
          label: 'Show All',
          active: this.matrixMetric() === 'all',
          onClick: () => this.matrixMetric.set('all'),
        },
        {
          label: 'Total Hours',
          active: this.matrixMetric() === 'totalHours',
          onClick: () => this.matrixMetric.set('totalHours'),
        },
        {
          label: 'Work Hours',
          active: this.matrixMetric() === 'workHours',
          onClick: () => this.matrixMetric.set('workHours'),
        },
        {
          label: 'Total License Hours',
          active: this.matrixMetric() === 'totalLicenseHours',
          onClick: () => this.matrixMetric.set('totalLicenseHours'),
        },
        {
          label: 'Work License Hours',
          active: this.matrixMetric() === 'workLicenseHours',
          onClick: () => this.matrixMetric.set('workLicenseHours'),
        },
      ],
    },
  ]);

  private readonly matrixScopeField = computed(() => {
    const map: Record<MatrixTab, string> = {
      division: 'divn',
      department: 'dept',
      group: 'g_name',
      cluster: 'clus',
    };
    return map[this.matrixTab()];
  });

  private readonly matrixSummary = computed(() => {
    const field = this.matrixScopeField();
    const groups = new Map<string, any>();
    const allUsers = new Set<string>();
    let totDu = 0;
    let totDw = 0;
    let totDuQ = 0;
    let totDwQ = 0;

    for (const r of this.rowData()) {
      const label = String(r?.[field] ?? '').trim() || 'Not Available';
      const key = label.toUpperCase();
      const du = Number(r?.du) || 0;
      const dw = Number(r?.dw) || 0;
      const duQ = Number(r?.du_q) || 0;
      const dwQ = Number(r?.dw_q) || 0;
      const uid = String(r?.user_id ?? '')
        .trim()
        .toLowerCase();

      if (uid) allUsers.add(uid);

      const entry = groups.get(key) ?? {
        name: label,
        users: new Set<string>(),
        du: 0,
        dw: 0,
        du_q: 0,
        dw_q: 0,
      };
      entry.du += du;
      entry.dw += dw;
      entry.du_q += duQ;
      entry.dw_q += dwQ;
      if (uid) entry.users.add(uid);
      groups.set(key, entry);

      totDu += du;
      totDw += dw;
      totDuQ += duQ;
      totDwQ += dwQ;
    }

    const rows = Array.from(groups.values())
      .map((g) => ({
        name: g.name,
        user: g.users.size,
        du: Number(g.du.toFixed(4)),
        p_du: totDu ? Number(((g.du / totDu) * 100).toFixed(2)) : 0,
        dw: Number(g.dw.toFixed(4)),
        p_dw: totDw ? Number(((g.dw / totDw) * 100).toFixed(2)) : 0,
        du_q: Number(g.du_q.toFixed(4)),
        p_du_q: totDuQ ? Number(((g.du_q / totDuQ) * 100).toFixed(2)) : 0,
        dw_q: Number(g.dw_q.toFixed(4)),
        p_dw_q: totDwQ ? Number(((g.dw_q / totDwQ) * 100).toFixed(2)) : 0,
      }))
      .sort((a, b) => b.user - a.user);

    return { rows, distinctUsers: allUsers.size };
  });

  public readonly matrixRows = computed(() => this.matrixSummary().rows);
  public readonly matrixDistinctUsers = computed(() => this.matrixSummary().distinctUsers);

  public readonly matrixColDefs = computed<(ColDef | ColGroupDef)[]>(() => {
    const label = this.matrixTabs.find((t) => t.id === this.matrixTab())?.label ?? 'Division';
    const fmt = (p: any) => Number(p.value).toFixed(2);

    return [
      {
        headerName: this.dict.HEADER_SERIALNO,
        valueGetter: 'node.rowIndex + 1',
        width: 55,
        filter: false,
      },
      { field: 'name', headerName: label, width: 120 },
      {
        field: 'user',
        headerName: this.dict.HEADER_USER,
        width: 65,
        filter: 'agNumberColumnFilter',
        cellStyle: { color: '#7a0cd4', textDecoration: 'underline', cursor: 'pointer' },
        onCellClicked: this.onUserCellClicked.bind(this),
      },
      {
        headerName: `Hours - ${this.gbl.usagePerDay()} Hrs`,
        children: [
          {
            field: 'du',
            headerName: this.dict.HEADER_TOTAL,
            width: 85,
            filter: 'agNumberColumnFilter',
            valueFormatter: (params: any) => this.gbl.valueFormat(params.data.du),
          },
          {
            field: 'p_du',
            headerName: 'Total (%)',
            width: 80,
            filter: 'agNumberColumnFilter',
            valueFormatter: this.gbl.statusPercentFormatter.bind(this.gbl),
          },
          {
            field: 'dw',
            headerName: this.dict.HEADER_WORK,
            width: 85,
            filter: 'agNumberColumnFilter',
            valueFormatter: (params: any) => this.gbl.valueFormat(params.data.dw),
          },
          {
            field: 'p_dw',
            headerName: 'Work (%)',
            width: 80,
            filter: 'agNumberColumnFilter',
            valueFormatter: this.gbl.statusPercentFormatter.bind(this.gbl),
          },
        ],
      },
      {
        headerName: this.dict.HEADER_LICENSE_USED,
        children: [
          {
            field: 'du',
            headerName: this.dict.HEADER_TOTAL,
            width: 85,
            filter: 'agNumberColumnFilter',
            valueFormatter: (params: any) => this.gbl.valueFormat(params.data.du),
          },
          {
            field: 'p_du',
            headerName: 'Total (%)',
            width: 80,
            filter: 'agNumberColumnFilter',
            valueFormatter: this.gbl.statusPercentFormatter.bind(this.gbl),
          },
          {
            field: 'dw',
            headerName: this.dict.HEADER_WORK,
            width: 85,
            filter: 'agNumberColumnFilter',
            valueFormatter: (params: any) => this.gbl.valueFormat(params.data.dw),
          },
          {
            field: 'p_dw',
            headerName: 'Work (%)',
            width: 80,
            filter: 'agNumberColumnFilter',
            valueFormatter: this.gbl.statusPercentFormatter.bind(this.gbl),
          },
        ],
      },
    ];
  });

  public readonly matrixCharts = computed<{ id: MatrixMetric; options: Highcharts.Options }[]>(
    () => {
      const rows = this.matrixRows();
      const selected = this.matrixMetric();
      const totalH = this.pieContainerHeight();
      const cardHeight =
        totalH > 0
          ? selected === 'all'
            ? Math.max(180, Math.floor((totalH - 8) / 2))
            : Math.max(240, totalH)
          : undefined;
      const defs: { id: MatrixMetric; title: string; pctField: string }[] = [
        { id: 'totalHours', title: 'Total Hours', pctField: 'p_du' },
        { id: 'workHours', title: 'Work Hours', pctField: 'p_dw' },
        { id: 'totalLicenseHours', title: 'Total License Hours', pctField: 'p_du_q' },
        { id: 'workLicenseHours', title: 'Work License Hours', pctField: 'p_dw_q' },
      ];

      return defs
        .filter((d) => selected === 'all' || selected === d.id)
        .map((d) => {
          const series: Highcharts.SeriesOptionsType[] = [];
          series.push({
            name: d.title,
            type: 'pie',
            data: rows
              .filter((r: any) => Number(r[d.pctField]) > 0)
              .map((r: any) => ({ name: r.name, y: Number(r[d.pctField]) })),
          });
          return {
            id: d.id,
            options: {
              chart: {
                type: 'pie',
                backgroundColor: '#ffffff',
                height: cardHeight,
                spacing: [6, 8, 6, 8],
              },
              title: { text: d.title, style: { fontSize: '12.5px', fontWeight: '600' } },
              credits: { enabled: false },
              tooltip: { pointFormat: '<b>{point.percentage:.2f}%</b>' },
              plotOptions: {
                pie: {
                  size: '78%',
                  center: ['50%', '50%'],
                  showInLegend: true,
                  dataLabels: {
                    enabled: true,
                    format: '{point.percentage:.2f} %',
                    distance: -24,
                    style: { fontSize: '10px' },
                  },
                },
              },
              legend: {
                align: 'right',
                verticalAlign: 'middle',
                layout: 'vertical',
                labelFormat: '{name}: {percentage:.2f} %',
                itemStyle: { fontSize: '10.5px', fontWeight: '500' },
              },
              series,
            },
          };
        });
    },
  );

  private getUsageSql(
    tab: Exclude<UsageTab, 'matrix'>,
    server: string,
    feature: string,
    start: string,
    end: string,
    isWorking: string,
  ): string {
    if (tab === 'daywiseSummary') {
      return `call esms_m.r_organization_usage_1('${server}','${feature}','${start}','${end}')`;
    }
    if (tab === 'daywiseSession') {
      return `call esms_m.r_organization_usage_2('${server}','${feature}','${start}','${end}')`;
    }
    return `call esms_m.r_organization_usage('${server}','${feature}','${start}','${end}','${isWorking}')`;
  }

  private loadUsageTab(
    tab: Exclude<UsageTab, 'matrix'>,
    server: string,
    feature: string,
    start: string,
    end: string,
    isWorking: string,
  ) {
    const sql = this.getUsageSql(tab, server, feature, start, end, isWorking);
    const cached = this.cache.get(sql);
    if (cached) {
      this.rowData.set(cached);
      return;
    }

    this.api.httpPost('post_view_call', { sql }).subscribe((res: any) => {
      const rows = Array.isArray(res?.message) ? res.message : [];
      this.cache.set(sql, rows);
      this.rowData.set(rows);
    });
  }
}
