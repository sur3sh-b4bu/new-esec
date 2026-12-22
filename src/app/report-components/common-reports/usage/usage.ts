import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  computed,
  effect,
  inject,
  input,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { Subscription } from 'rxjs';
import * as Highcharts from 'highcharts';
import { HighchartsChartComponent } from 'highcharts-angular';
import { ColDef, ColGroupDef } from 'ag-grid-community';
import { AgGridAngular } from 'ag-grid-angular';
import { ApiService } from '@app/core/service/api.service';
import { Gblfunction, TAB_ID } from '@app/core/service/gblfunction.service';
import { FilterBar, FilterToggleGroup } from '@app/shared/filter-bar/filter-bar';
import { Dictionary } from '@app/core/service/dictionary.service';

export type UsageTab =
  | 'summary'
  | 'daywiseSummary'
  | 'daywiseSession'
  | 'matrix'
  | 'matrix1'
  | 'matrix2'
  | 'matrix3';
export type MatrixTab = 'division' | 'department' | 'group' | 'cluster';
export type MatrixMetric =
  'all' | 'totalHours' | 'workHours' | 'totalLicenseHours' | 'workLicenseHours';
export type UsageType = 'Svr-Ftr' | 'Ftr' | 'Join';

@Component({
  selector: 'app-usage',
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
  public reportRows = input<any[] | null>(null);
  public readonly isRpt1 = computed(() => this.reportRows() !== null);
  private readonly cache = new Map<string, any[]>();
  private lastReloadState = this.gbl.statusReload();
  private activeSub?: Subscription;
  private readonly matrixBody = viewChild<ElementRef<HTMLElement>>('matrixBody');
  private readonly pieContainer = viewChild<ElementRef<HTMLElement>>('pieContainer');
  private resizeObserver?: ResizeObserver;
  private pieContainerHeight = signal<number>(0);

  public matrixLeftWidth = signal<number>(455);
  public isMatrixGridCollapsed = signal<boolean>(false);
  public userPopupTarget = signal<{
    title: string;
    tab: UsageTab;
    sw?: string;
    server?: string;
    lic?: string;
    scopeVal: string;
  } | null>(null);
  public userPopupSearch = signal<string>('');

  public selectedType = signal<UsageType>('Svr-Ftr');

  public readonly mainTabs = computed<{ id: UsageTab; label: string }[]>(() => {
    if (!this.isRpt1()) {
      return [
        { id: 'summary', label: 'Summary' },
        { id: 'daywiseSummary', label: 'Daywise Summary' },
        { id: 'daywiseSession', label: 'Daywise Session' },
        { id: 'matrix', label: 'Matrix' },
      ];
    }
    if (this.selectedType() !== 'Svr-Ftr') {
      return [{ id: 'summary', label: 'Summary' }];
    }
    return [
      { id: 'summary', label: 'Summary' },
      { id: 'daywiseSummary', label: 'Daywise Summary' },
      { id: 'daywiseSession', label: 'Daywise Session' },
      { id: 'matrix1', label: 'Matrix Sw Svr Ftr' },
      { id: 'matrix2', label: 'Matrix Sw Svr' },
      { id: 'matrix3', label: 'Matrix Sw' },
    ];
  });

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
  public loading = signal<boolean>(false);

  public readonly isMatrixTab = computed(() =>
    ['matrix', 'matrix1', 'matrix2', 'matrix3'].includes(this.activeTab()),
  );

  private readonly tabInfo = computed(
    () => this.gbl.tabarr().find((t) => t.Id === this.tabId) ?? this.gbl.currenttab(),
  );
  public readonly software = computed(() => this.tabInfo()?.software || this.gbl.software() || '');
  public readonly server = computed(() => this.tabInfo()?.server || this.gbl.server() || '');
  public readonly feature = computed(() => this.tabInfo()?.feature || this.gbl.feature() || '');

  public readonly activeTabLabel = computed(
    () => this.mainTabs().find((t) => t.id === this.activeTab())?.label ?? 'Summary',
  );

  public readonly breadcrumb = computed(() => {
    if (this.isRpt1()) {
      const title =
        this.activeTab() === 'summary' || this.isMatrixTab() ? 'Usage' : this.activeTabLabel();
      return [
        this.selectedType(),
        title,
        `${this.gbl.fmtDate(this.gbl.statusStartDate())} To ${this.gbl.fmtDate(this.gbl.statusEndDate())}`,
      ].join(', ');
    }

    return [
      `Usage [${this.activeTabLabel()}]`,
      this.software(),
      this.server(),
      this.feature(),
      `${this.gbl.statusStartDate()} To ${this.gbl.statusEndDate()}`,
    ]
      .filter(Boolean)
      .join(', ');
  });

  public readonly summaryToggleGroups = computed<FilterToggleGroup[]>(() =>
    this.isRpt1() && this.activeTab() === 'summary'
      ? [
          {
            options: (['Svr-Ftr', 'Ftr', 'Join'] as const).map((label) => ({
              label,
              active: this.selectedType() === label,
              onClick: () => this.selectedType.set(label),
            })),
          },
        ]
      : [],
  );

  public readonly filteredRows = computed(() => {
    const rows = this.rowData();
    if (this.isRpt1() || this.activeTab() === 'summary' || !this.workingDays()) return rows;
    return rows.filter((r) => String(r?.holi ?? r?.holi_date ?? '').toUpperCase() !== 'Y');
  });

  public readonly summaryDistinctUsers = computed(() => {
    const users = new Set(
      this.filteredRows()
        .map((r) => String(r?.user_id ?? '').trim().toLowerCase())
        .filter(Boolean),
    );
    return users.size;
  });

  public readonly usageColDefs = computed<(ColDef | ColGroupDef)[]>(() => {
    const rpt1 = this.isRpt1();
    const tab = this.activeTab();
    const selType = this.selectedType();
    const isSummary = tab === 'summary' || this.isMatrixTab();
    const hideForJoin = rpt1 && isSummary && selType === 'Join';
    const showServer = rpt1 && (!isSummary || selType === 'Svr-Ftr');
    const daysHeader =
      rpt1 && isSummary && selType !== 'Svr-Ftr'
        ? this.dict.HEADER_LICENSE_DAYS
        : this.dict.HEADER_DAYS;
    const fmt = (p: any) => (p.value != null && p.value !== '' ? this.gbl.valueFormat(p.value) : '');

    return [
      {
        headerName: this.dict.HEADER_SERIALNO,
        valueGetter: 'node.rowIndex + 1',
        width: 65,
        pinned: 'left',
        filter: false,
      },
      ...(rpt1
        ? [
            ...(!hideForJoin
              ? [{ field: 'sw', headerName: this.dict.HEADER_SOFTWARE, width: 100 }]
              : []),
            ...(showServer
              ? [
                  { field: 'server', headerName: this.dict.HEADER_SERVER, width: 150 },
                  {
                    field: 'location',
                    headerName: this.dict.HEADER_LOCATION,
                    width: 100,
                    hide: true,
                  },
                ]
              : []),
            ...(!hideForJoin
              ? [
                  { field: 'lic', headerName: this.dict.HEADER_LICENSE, width: 150, hide: true },
                  { field: 'lic_name', headerName: this.dict.HEADER_FEATURE, width: 150 },
                ]
              : []),
          ]
        : []),
      ...(!hideForJoin
        ? [
            {
              field: 'asset_info',
              headerName: this.dict.HEADER_ASSET_INFO,
              width: 150,
              filter: 'agSetColumnFilter',
              hide: rpt1,
            },
          ]
        : []),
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
            valueFormatter: fmt,
          },
          {
            field: 'p_du',
            headerName: this.dict.HEADER_PERCENTAGE,
            width: 75,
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
            valueFormatter: fmt,
          },
          {
            field: 'p_dw',
            headerName: this.dict.HEADER_PERCENTAGE,
            width: 75,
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
            field: 'du_q',
            headerName: this.dict.HEADER_TOTAL,
            width: 91,
            filter: 'agNumberColumnFilter',
            valueGetter: (params: any) =>
              params.data?.du_q ??
              (this.activeTab() === 'daywiseSession'
                ? Number(params.data?.du || 0) * Number(params.data?.qty_u || 0)
                : null),
            valueFormatter: fmt,
          },
          {
            field: 'dw_q',
            headerName: this.dict.HEADER_WORK,
            width: 106,
            filter: 'agNumberColumnFilter',
            valueGetter: (params: any) =>
              params.data?.dw_q ??
              (this.activeTab() === 'daywiseSession'
                ? Number(params.data?.dw || 0) * Number(params.data?.qty_u || 0)
                : null),
            valueFormatter: fmt,
          },
        ],
      },
      ...(this.activeTab() === 'summary' || this.isMatrixTab()
        ? [
            {
              headerName: this.dict.HEADER_COUNT,
              children: [
                {
                  field: 'count_days',
                  headerName: daysHeader,
                  width: 95,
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
      const reload = this.gbl.statusReload();
      if (reload !== this.lastReloadState) {
        this.lastReloadState = reload;
        this.cache.clear();
      }
      const tab = this.activeTab();
      const procTab: 'summary' | 'daywiseSummary' | 'daywiseSession' =
        tab === 'matrix' || tab === 'matrix1' || tab === 'matrix2' || tab === 'matrix3'
          ? 'summary'
          : tab;
      const rptRows = this.reportRows();
      const selType = this.selectedType();
      const server = this.gbl.esc(this.server());
      const feature = this.gbl.esc(this.feature());
      const start = this.gbl.esc(this.gbl.statusStartDate());
      const end = this.gbl.esc(this.gbl.statusEndDate());
      const working = this.workingDays();
      const isWorking =
        rptRows !== null ? (working ? '' : 'Y') : procTab === 'summary' ? (working ? 'N' : 'Y') : '';

      untracked(() =>
        this.loadUsageTab(procTab, rptRows, selType, server, feature, start, end, isWorking),
      );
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
    this.activeSub?.unsubscribe();
    this.resizeObserver?.disconnect();
  }

  toggleMatrixGrid() {
    this.isMatrixGridCollapsed.update((v) => !v);
  }

  onUserCellClicked(params: any) {
    const d = params?.data;
    if (!d?.scopeVal) return;
    const tab = this.activeTab();
    const parts =
      tab === 'matrix1'
        ? [d.sw, d.server, d.lic, d.scopeVal]
        : tab === 'matrix2'
          ? [d.sw, d.server, d.scopeVal]
          : tab === 'matrix3'
            ? [d.sw, d.scopeVal]
            : [d.scopeVal];

    this.userPopupSearch.set('');
    this.userPopupTarget.set({
      title: parts.filter(Boolean).join(', '),
      tab,
      sw: d.sw,
      server: d.server,
      lic: d.lic,
      scopeVal: d.scopeVal,
    });
  }

  closeUserPopup() {
    this.userPopupTarget.set(null);
    this.userPopupSearch.set('');
  }

  public readonly userPopupRows = computed(() => {
    const target = this.userPopupTarget();
    if (!target) return [];
    const field = this.matrixScopeField();
    const key = target.scopeVal.toUpperCase();
    return this.rowData().filter((r) => {
      if (this.scopeDisplay(r, field).toUpperCase() !== key) return false;
      if (target.tab === 'matrix1') {
        return r?.sw === target.sw && r?.server === target.server && r?.lic === target.lic;
      }
      if (target.tab === 'matrix2') {
        return r?.sw === target.sw && r?.server === target.server;
      }
      if (target.tab === 'matrix3') {
        return r?.sw === target.sw;
      }
      return true;
    });
  });

  public readonly userPopupDistinctCount = computed(() => {
    const users = new Set(
      this.userPopupRows()
        .map((r) => String(r?.user_id ?? '').trim().toLowerCase())
        .filter(Boolean),
    );
    return users.size;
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

  public readonly matrixFilterGroups = computed<FilterToggleGroup[]>(() =>
    this.isRpt1()
      ? []
      : [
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
        ],
  );

  private readonly matrixScopeField = computed(() => {
    const map: Record<MatrixTab, string> = {
      division: 'divn',
      department: 'dept',
      group: 'g_name',
      cluster: 'clus',
    };
    return map[this.matrixTab()];
  });

  private scopeDisplay(row: any, field: string): string {
    const base = String(row?.[field] ?? '').trim();
    if (field === 'dept' && base && row?.['dept_name']) {
      return `${base} (${row['dept_name']})`;
    }
    return base || 'Not Available';
  }

  private matrixKeys(tab: UsageTab, row: any, scopeVal: string) {
    const sw = String(row?.sw ?? '').trim().toUpperCase();
    const svr = String(row?.server ?? '').trim().toUpperCase();
    const lic = String(row?.lic ?? '').trim().toUpperCase();
    const val = scopeVal.trim().toUpperCase();

    if (tab === 'matrix1') {
      return {
        groupKey: JSON.stringify([sw, svr, lic, val]),
        denomKey: JSON.stringify([sw, svr, lic]),
      };
    }
    if (tab === 'matrix2') {
      return {
        groupKey: JSON.stringify([sw, svr, val]),
        denomKey: JSON.stringify([sw, svr]),
      };
    }
    if (tab === 'matrix3') {
      return {
        groupKey: JSON.stringify([sw, val]),
        denomKey: sw,
      };
    }
    return { groupKey: val, denomKey: 'ALL' };
  }

  private readonly matrixSummary = computed(() => {
    const tab = this.activeTab();
    const field = this.matrixScopeField();
    const groups = new Map<string, any>();
    const totals = new Map<string, { du: number; dw: number; du_q: number; dw_q: number }>();
    const allUsers = new Set<string>();

    for (const r of this.rowData()) {
      const scopeVal = this.scopeDisplay(r, field);
      const { groupKey, denomKey } = this.matrixKeys(tab, r, scopeVal);
      const du = Number(r?.du) || 0;
      const dw = Number(r?.dw) || 0;
      const duQ = Number(r?.du_q) || 0;
      const dwQ = Number(r?.dw_q) || 0;
      const uid = String(r?.user_id ?? '')
        .trim()
        .toLowerCase();

      if (uid) allUsers.add(uid);

      const entry = groups.get(groupKey) ?? {
        denomKey,
        name: scopeVal,
        scopeVal,
        sw: String(r?.sw ?? ''),
        server: String(r?.server ?? ''),
        lic: String(r?.lic ?? ''),
        lic_name: String(r?.lic_name ?? ''),
        divn: String(r?.divn ?? '').trim() || 'Not Available',
        dept: scopeVal,
        g_type: String(r?.g_type ?? ''),
        g_name: scopeVal,
        clus: scopeVal,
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
      groups.set(groupKey, entry);

      const t = totals.get(denomKey) ?? { du: 0, dw: 0, du_q: 0, dw_q: 0 };
      t.du += du;
      t.dw += dw;
      t.du_q += duQ;
      t.dw_q += dwQ;
      totals.set(denomKey, t);
    }

    const rows = Array.from(groups.values())
      .map((g) => {
        const t = totals.get(g.denomKey) ?? { du: 0, dw: 0, du_q: 0, dw_q: 0 };
        return {
          name: g.name,
          scopeVal: g.scopeVal,
          sw: g.sw,
          server: g.server,
          lic: g.lic,
          lic_name: g.lic_name,
          divn: g.divn,
          dept: g.dept,
          g_type: g.g_type,
          g_name: g.g_name,
          clus: g.clus,
          user: g.users.size,
          du: Number(g.du.toFixed(4)),
          p_du: t.du ? Number(((g.du / t.du) * 100).toFixed(2)) : 0,
          dw: Number(g.dw.toFixed(4)),
          p_dw: t.dw ? Number(((g.dw / t.dw) * 100).toFixed(2)) : 0,
          du_q: Number(g.du_q.toFixed(4)),
          p_du_q: t.du_q ? Number(((g.du_q / t.du_q) * 100).toFixed(2)) : 0,
          dw_q: Number(g.dw_q.toFixed(4)),
          p_dw_q: t.dw_q ? Number(((g.dw_q / t.dw_q) * 100).toFixed(2)) : 0,
        };
      })
      .sort((a, b) => b.user - a.user);

    return { rows, distinctUsers: allUsers.size };
  });

  public readonly matrixRows = computed(() => this.matrixSummary().rows);
  public readonly matrixDistinctUsers = computed(() => this.matrixSummary().distinctUsers);

  public readonly matrixColDefs = computed<(ColDef | ColGroupDef)[]>(() => {
    const tab = this.activeTab();
    const mTab = this.matrixTab();
    const label = this.matrixTabs.find((t) => t.id === mTab)?.label ?? 'Division';
    const rpt1 = this.isRpt1();

    const rpt1Cols: (ColDef | ColGroupDef)[] = [
      { field: 'sw', headerName: this.dict.HEADER_SOFTWARE, width: 100 },
      ...(tab === 'matrix1' || tab === 'matrix2'
        ? [{ field: 'server', headerName: this.dict.HEADER_SERVER, width: 150 }]
        : []),
      ...(tab === 'matrix1'
        ? [
            { field: 'lic', headerName: this.dict.HEADER_LICENSE, width: 150, hide: true },
            { field: 'lic_name', headerName: this.dict.HEADER_FEATURE, width: 150 },
          ]
        : []),
      ...(mTab === 'division'
        ? [{ field: 'divn', headerName: this.gbl.settings()?.['LBL_DIVISION'] || 'Division', width: 150 }]
        : mTab === 'department'
          ? [
              { field: 'divn', headerName: this.gbl.settings()?.['LBL_DIVISION'] || 'Division', width: 150 },
              { field: 'dept', headerName: this.gbl.settings()?.['LBL_DEPARTMENT'] || 'Department', width: 150 },
            ]
          : mTab === 'group'
            ? [
                {
                  headerName: this.dict.HEADER_GROUP,
                  children: [
                    { field: 'g_type', headerName: this.dict.HEADER_GROUPTYPE, width: 130 },
                    { field: 'g_name', headerName: this.dict.HEADER_GROUPNAME, width: 170 },
                  ],
                },
              ]
            : [{ field: 'clus', headerName: this.dict.HEADER_CLUSTER, width: 150 }]),
    ];

    return [
      {
        headerName: this.dict.HEADER_SERIALNO,
        valueGetter: 'node.rowIndex + 1',
        width: 55,
        filter: false,
      },
      ...(rpt1 ? rpt1Cols : [{ field: 'name', headerName: label, width: 120 }]),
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
        headerName: this.dict.HEADER_LICENSE_HOURS,
        children: [
          {
            field: 'du_q',
            headerName: this.dict.HEADER_TOTAL,
            width: 90,
            filter: 'agNumberColumnFilter',
            valueFormatter: (params: any) => this.gbl.valueFormat(params.data.du_q),
          },
          {
            field: 'p_du_q',
            headerName: 'Total (%)',
            width: 80,
            filter: 'agNumberColumnFilter',
            valueFormatter: this.gbl.statusPercentFormatter.bind(this.gbl),
          },
          {
            field: 'dw_q',
            headerName: this.dict.HEADER_WORK,
            width: 90,
            filter: 'agNumberColumnFilter',
            valueFormatter: (params: any) => this.gbl.valueFormat(params.data.dw_q),
          },
          {
            field: 'p_dw_q',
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
    tab: 'summary' | 'daywiseSummary' | 'daywiseSession',
    rptRows: any[] | null,
    selType: UsageType,
    server: string,
    feature: string,
    start: string,
    end: string,
    isWorking: string,
  ): string {
    if (rptRows !== null) {
      const jsonParam = this.gbl.esc(JSON.stringify(rptRows));
      if (tab === 'daywiseSummary') {
        return `call esms_m.r_report_view_1_usage_svr_ftr_1('${start}','${end}','${jsonParam}','${isWorking}')`;
      }
      if (tab === 'daywiseSession') {
        return `call esms_m.r_report_view_1_usage_svr_ftr_2('${start}','${end}','${jsonParam}','${isWorking}')`;
      }
      const proc =
        selType === 'Ftr'
          ? 'r_report_view_1_usage_ftr'
          : selType === 'Join'
            ? 'r_report_view_1_usage_join'
            : 'r_report_view_1_usage_svr_ftr';
      return `call esms_m.${proc}('${start}','${end}','${jsonParam}','${isWorking}')`;
    }

    if (tab === 'daywiseSummary') {
      return `call esms_m.r_organization_usage_1('${server}','${feature}','${start}','${end}')`;
    }
    if (tab === 'daywiseSession') {
      return `call esms_m.r_organization_usage_2('${server}','${feature}','${start}','${end}')`;
    }
    return `call esms_m.r_organization_usage('${server}','${feature}','${start}','${end}','${isWorking}')`;
  }

  private loadUsageTab(
    tab: 'summary' | 'daywiseSummary' | 'daywiseSession',
    rptRows: any[] | null,
    selType: UsageType,
    server: string,
    feature: string,
    start: string,
    end: string,
    isWorking: string,
  ) {
    this.activeSub?.unsubscribe();
    if (rptRows !== null && !rptRows.length) {
      this.rowData.set([]);
      return;
    }

    const sql = this.getUsageSql(tab, rptRows, selType, server, feature, start, end, isWorking);
    const cached = this.cache.get(sql);
    if (cached) {
      this.rowData.set(cached);
      return;
    }

    this.rowData.set([]);
    this.loading.set(true);
    this.activeSub = this.api.httpPost('post_view_call', { sql }).subscribe({
      next: (res: any) => {
        const rows = res.message;
        this.cache.set(sql, rows);
        this.rowData.set(rows);
        this.loading.set(false);
      },
      error: (err) => {
        console.error('API failed:', err);
        this.rowData.set([]);
        this.loading.set(false);
      },
    });
  }
}
