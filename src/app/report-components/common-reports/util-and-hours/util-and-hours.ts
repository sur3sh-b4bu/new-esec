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
  viewChild,
} from '@angular/core';
import { Subscription } from 'rxjs';
import * as Highcharts from 'highcharts';
import { HighchartsChartComponent } from 'highcharts-angular';
import { ColDef, ColGroupDef } from 'ag-grid-community';
import { AgGridAngular } from 'ag-grid-angular';
import { ApiService } from '@app/core/service/api.service';
import { Dictionary } from '@app/core/service/dictionary.service';
import { Gblfunction, TAB_ID } from '@app/core/service/gblfunction.service';
import { FilterBar, FilterToggleGroup } from '@app/shared/filter-bar/filter-bar';

type GroupScope = 'divn' | 'dept' | 'g_name';

@Component({
  selector: 'app-util-and-hours',
  imports: [FilterBar, AgGridAngular, HighchartsChartComponent],
  templateUrl: './util-and-hours.html',
  styleUrl: './util-and-hours.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UtilAndHours implements OnDestroy {
  public api = inject(ApiService);
  public gbl = inject(Gblfunction);
  public dict = inject(Dictionary);
  private readonly tabId = inject(TAB_ID, { optional: true }) ?? this.gbl.currenttab()?.Id;
  public reportRows = input<any[] | null>(null);
  private readonly contentBody = viewChild<ElementRef<HTMLElement>>('contentBody');
  private readonly chartBox = viewChild<ElementRef<HTMLElement>>('chartBox');
  private resizeObserver?: ResizeObserver;
  private gridSub?: Subscription;
  private chartSub?: Subscription;
  private chart?: Highcharts.Chart;
  private chartHeight = signal<number | undefined>(undefined);

  public leftWidth = signal<number>(295);
  public isGridCollapsed = signal<boolean>(false);
  public userPopupGroup = signal<string | null>(null);
  public userPopupSearch = signal<string>('');

  public viewMode = signal<'month' | 'date'>('month');
  public hoursType = signal<'24hours' | 'workingHours'>('24hours');
  public workingDays = signal<boolean>(false);
  public newCalculation = signal<boolean>(false);
  public showMonthDays = signal<boolean>(false);
  public groupScope = signal<GroupScope>('divn');

  public masterGridRows = signal<any[]>([]);
  public loading = signal<boolean>(false);
  public chartRows = signal<any[]>([]);

  private readonly tabInfo = computed(
    () => this.gbl.tabarr().find((t) => t.Id === this.tabId) ?? this.gbl.currenttab(),
  );
  public readonly software = computed(() => this.tabInfo()?.software || this.gbl.software() || '');
  public readonly server = computed(() => this.tabInfo()?.server || this.gbl.server() || '');
  public readonly feature = computed(() => this.tabInfo()?.feature || this.gbl.feature() || '');

  public readonly breadcrumb = computed(() => {
    const title = `Utilization and Hours (${this.viewMode() === 'month' ? 'Month' : 'Date'})`;
    const isRpt1 = this.reportRows() !== null;
    const range = isRpt1
      ? `${this.gbl.fmtDate(this.gbl.statusStartDate())} To ${this.gbl.fmtDate(this.gbl.statusEndDate())}`
      : `${this.gbl.statusStartDate()} To ${this.gbl.statusEndDate()}`;

    return (isRpt1 ? [title, range] : [title, this.software(), this.server(), this.feature(), range])
      .filter(Boolean)
      .join(', ');
  });

  public readonly filterGroups = computed<FilterToggleGroup[]>(() => {
    const extraOptions = [
      ...(this.reportRows() === null
        ? [
            {
              label: 'New Calculation',
              active: this.newCalculation(),
              onClick: () => this.newCalculation.set(!this.newCalculation()),
            },
          ]
        : []),
      ...(this.viewMode() === 'month'
        ? [
            {
              label: 'Show Month Days',
              active: this.showMonthDays(),
              onClick: () => this.showMonthDays.set(!this.showMonthDays()),
            },
          ]
        : []),
    ];

    return [
      {
        options: [
          {
            label: 'Month',
            active: this.viewMode() === 'month',
            onClick: () => this.viewMode.set('month'),
          },
          {
            label: 'Date',
            active: this.viewMode() === 'date',
            onClick: () => this.viewMode.set('date'),
          },
        ],
      },
      {
        options: [
          {
            label: '24 Hours',
            active: this.hoursType() === '24hours',
            onClick: () => this.hoursType.set('24hours'),
          },
          {
            label: `Working Hours Usage ${this.gbl.statusStartTime()} - ${this.gbl.statusEndTime()}`,
            active: this.hoursType() === 'workingHours',
            onClick: () => this.hoursType.set('workingHours'),
          },
        ],
      },
      ...(extraOptions.length ? [{ options: extraOptions }] : []),
    ];
  });

  public readonly groupTabs: { id: GroupScope; label: string }[] = [
    { id: 'divn', label: 'Division' },
    { id: 'dept', label: 'Department' },
    { id: 'g_name', label: 'Group' },
  ];

  constructor() {
    effect(() => this.initGrid());
    effect(() => this.initChart());

    effect(() => {
      const el = this.chartBox()?.nativeElement;
      if (!el || typeof ResizeObserver === 'undefined') return;
      this.resizeObserver?.disconnect();
      this.resizeObserver = new ResizeObserver(() => {
        if (el.clientHeight > 0) this.chartHeight.set(el.clientHeight);
        requestAnimationFrame(() => this.chart?.reflow());
      });
      this.resizeObserver.observe(el);
    });
  }

  ngOnDestroy() {
    this.gridSub?.unsubscribe();
    this.chartSub?.unsubscribe();
    this.resizeObserver?.disconnect();
  }

  onChartInstance(chart: Highcharts.Chart) {
    this.chart = chart;
  }

  toggleGrid() {
    this.isGridCollapsed.update((v) => !v);
  }

  startResize(event: MouseEvent) {
    event.preventDefault();
    const container = this.contentBody()?.nativeElement;
    if (!container) return;
    const startX = event.clientX;
    const startWidth = this.isGridCollapsed() ? 0 : this.leftWidth();
    const maxWidth = Math.max(240, container.clientWidth - 360);

    const onMove = (e: MouseEvent) => {
      const next = Math.min(maxWidth, Math.max(200, startWidth + (e.clientX - startX)));
      this.isGridCollapsed.set(false);
      this.leftWidth.set(next);
    };
    const onUp = () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  }

  initGrid() {
    this.gbl.statusReload();
    const start = this.gbl.esc(this.gbl.statusStartDate());
    const end = this.gbl.esc(this.gbl.statusEndDate());
    const isWorking = this.workingDays() ? 'N' : 'Y';
    const hoursFlag = this.hoursType() === 'workingHours' ? 'W' : '';
    const rptRows = this.reportRows();

    this.gridSub?.unsubscribe();
    this.masterGridRows.set([]);
    if (rptRows !== null && !rptRows.length) return;

    const sql = rptRows?.length
      ? `call esms_m.r_report_view_1_usage_utilization_date_2('${start}','${end}','${this.gbl.esc(JSON.stringify(rptRows))}','${hoursFlag}','${isWorking}')`
      : `call esms_m.r_organization_usage_utilization_date_2('${this.gbl.esc(this.server())}','${this.gbl.esc(this.feature())}','${start}','${end}','${isWorking}')`;

    this.loading.set(true);
    this.gridSub = this.api.httpPost('post_view_call', { sql }).subscribe({
      next: (res: any) => {
        this.masterGridRows.set(res.message);
        this.loading.set(false);
      },
      error: (err) => {
        console.error('API failed:', err);
        this.masterGridRows.set([]);
        this.loading.set(false);
      },
    });
  }

  initChart() {
    this.gbl.statusReload();
    const start = this.gbl.esc(this.gbl.statusStartDate());
    const end = this.gbl.esc(this.gbl.statusEndDate());
    const isWorking = this.workingDays() ? 'N' : 'Y';
    const hoursFlag = this.hoursType() === 'workingHours' ? 'W' : '';
    const rptRows = this.reportRows();

    this.chartSub?.unsubscribe();
    this.chartRows.set([]);
    if (rptRows !== null && !rptRows.length) return;

    const sql = rptRows?.length
      ? `call esms_m.${this.viewMode() === 'date' ? 'r_report_view_1_usage_utilization_date_1' : 'r_report_view_1_usage_utilization_month_1'}('${start}','${end}','${this.gbl.esc(JSON.stringify(rptRows))}','${hoursFlag}','${isWorking}')`
      : `call esms_m.${
          this.viewMode() === 'date'
            ? 'r_organization_usage_utilization_date_1'
            : this.newCalculation()
              ? 'r_organization_usage_utilization_month_2'
              : 'r_organization_usage_utilization_month_1'
        }('${this.gbl.esc(this.server())}','${this.gbl.esc(this.feature())}','${start}','${end}','${hoursFlag}','${isWorking}')`;

    this.chartSub = this.api.httpPost('post_view_call', { sql }).subscribe({
      next: (res: any) => {
        this.chartRows.set(res.message);
      },
      error: (err) => {
        console.error('API failed:', err);
        this.chartRows.set([]);
      },
    });
  }

  private readonly groupedGrid = computed(() => {
    const scope = this.groupScope();
    const map = new Map<string, any>();
    const allUsers = new Set<string>();
    let totDuQ = 0;
    let totDwQ = 0;

    for (const r of this.masterGridRows()) {
      const displayKey = String(r?.[scope] ?? '').trim() || 'Not Available';
      const key = displayKey.toUpperCase();
      const duQ = Number(r?.du_q) || 0;
      const dwQ = Number(r?.dw_q) || 0;
      const uid = String(r?.user_id ?? '')
        .trim()
        .toLowerCase();

      if (uid) allUsers.add(uid);

      const item = map.get(key) ?? {
        divnDeptGrp: displayKey,
        divn: String(r?.divn ?? '').trim() || 'Not Available',
        du_q: 0,
        dw_q: 0,
        users: new Set<string>(),
      };
      item.du_q += duQ;
      item.dw_q += dwQ;
      if (uid) item.users.add(uid);
      map.set(key, item);

      totDuQ += duQ;
      totDwQ += dwQ;
    }

    const rows = Array.from(map.values())
      .map((item) => ({
        divnDeptGrp: item.divnDeptGrp,
        divn: item.divn,
        user: item.users.size,
        du_q: Number(item.du_q.toFixed(2)),
        dw_q: Number(item.dw_q.toFixed(2)),
        p_du_q: totDuQ ? Number(((item.du_q / totDuQ) * 100).toFixed(2)) : 0,
        p_dw_q: totDwQ ? Number(((item.dw_q / totDwQ) * 100).toFixed(2)) : 0,
      }))
      .sort((a, b) => b.user - a.user);

    return { rows, distinctUsers: allUsers.size };
  });

  public readonly groupRows = computed(() => this.groupedGrid().rows);
  public readonly distinctUsers = computed(() => this.groupedGrid().distinctUsers);

  public readonly groupColDefs = computed<(ColDef | ColGroupDef)[]>(() => {
    const scope = this.groupScope();
    const isWork = this.hoursType() === 'workingHours';

    return [
      {
        headerName: this.dict.HEADER_SERIALNO,
        valueGetter: 'node.rowIndex + 1',
        width: 52,
        filter: false,
      },
      ...(scope === 'dept' ? [{ field: 'divn', headerName: 'Division', width: 90 }] : []),
      {
        field: 'divnDeptGrp',
        headerName:
          scope === 'dept'
            ? 'Department'
            : scope === 'g_name'
              ? this.dict.HEADER_GROUP
              : 'Division',
        width: scope === 'dept' ? 90 : 125,
      },
      {
        field: 'user',
        headerName: this.dict.HEADER_USER,
        width: 58,
        filter: 'agNumberColumnFilter',
        cellClass: 'ag-right-aligned-cell',
        cellStyle: { color: '#7a0cd4', textDecoration: 'underline', cursor: 'pointer' },
        onCellClicked: this.onUserCellClicked.bind(this),
      },
      {
        headerName: this.dict.HEADER_LICENSE_HOURS,
        children: [
          {
            field: isWork ? 'p_dw_q' : 'p_du_q',
            headerName: `${isWork ? this.dict.HEADER_WORK : this.dict.HEADER_TOTAL} (${this.dict.HEADER_PERCENTAGE})`,
            width: 85,
            filter: 'agNumberColumnFilter',
            cellClass: 'ag-right-aligned-cell',
            valueFormatter: this.gbl.statusPercentFormatter.bind(this.gbl),
          },
        ],
      },
    ];
  });

  public readonly workingTimeLabel = computed(() =>
    this.hoursType() === 'workingHours'
      ? `${this.gbl.statusStartTime()} to ${this.gbl.statusEndTime()}`
      : '00:00 to 24:00',
  );

  public readonly popupColDefs = computed<(ColDef | ColGroupDef)[]>(() => {
    const fmt = (p: any) => (p.value != null && p.value !== '' ? this.gbl.valueFormat(p.value) : '');
    return [
      { headerName: this.dict.HEADER_SERIALNO, valueGetter: 'node.rowIndex + 1', width: 55, pinned: 'left', filter: false },
      { field: 'sw', headerName: this.dict.HEADER_SOFTWARE, width: 85 },
      { field: 'server', headerName: this.dict.HEADER_SERVER, width: 140 },
      { field: 'lic_name', headerName: this.dict.HEADER_FEATURE, width: 130 },
      {
        headerName: this.dict.HEADER_USER,
        children: [
          { field: 'user_id', headerName: this.dict.HEADER_USERID, width: 80, filter: 'agNumberColumnFilter' },
          { field: 'user_name', headerName: this.dict.HEADER_USERNAME, width: 150 },
        ],
      },
      { field: 'ver', headerName: this.dict.HEADER_VERSION, width: 80 },
      { field: 'wksn', headerName: this.dict.HEADER_COMPUTER, width: 115 },
      {
        headerName: `${this.dict.HEADER_HOURS} - ${this.gbl.usagePerDay()} Hrs`,
        children: [
          { field: 'du', headerName: this.dict.HEADER_TOTAL, width: 85, filter: 'agNumberColumnFilter', valueFormatter: fmt },
          { field: 'p_du', headerName: this.dict.HEADER_PERCENTAGE, width: 75, filter: 'agNumberColumnFilter', valueFormatter: this.gbl.statusPercentFormatter.bind(this.gbl) },
          { field: 'dw', headerName: this.dict.HEADER_WORK, width: 85, filter: 'agNumberColumnFilter', valueFormatter: fmt },
          { field: 'p_dw', headerName: this.dict.HEADER_PERCENTAGE, width: 75, filter: 'agNumberColumnFilter', valueFormatter: this.gbl.statusPercentFormatter.bind(this.gbl) },
        ],
      },
      {
        headerName: this.dict.HEADER_LICENSE_HOURS,
        children: [
          { field: 'du_q', headerName: this.dict.HEADER_TOTAL, width: 90, filter: 'agNumberColumnFilter', valueFormatter: fmt },
          { field: 'dw_q', headerName: this.dict.HEADER_WORK, width: 90, filter: 'agNumberColumnFilter', valueFormatter: fmt },
        ],
      },
      {
        headerName: 'Count',
        children: [
          { field: 'count_days', headerName: this.dict.HEADER_DAYS, width: 75, filter: 'agNumberColumnFilter' },
          { field: 'session', headerName: this.dict.HEADER_SESSION, width: 80, filter: 'agNumberColumnFilter' },
        ],
      },
    ];
  });

  public readonly userPopupRows = computed(() => {
    const target = this.userPopupGroup();
    if (!target) return [];
    const scope = this.groupScope();
    const key = target.toUpperCase();
    const usage = Number(this.gbl.usagePerDay() || 10);
    const list =
      target === 'ALL'
        ? this.masterGridRows()
        : this.masterGridRows().filter(
            (r) => (String(r?.[scope] ?? '').trim() || 'Not Available').toUpperCase() === key,
          );

    return list.map((r) => {
      const denom = (Number(r?.count_days) || 0) * usage;
      return {
        ...r,
        p_du: denom ? Number((((Number(r?.du) || 0) / denom) * 100).toFixed(1)) : 0,
        p_dw: denom ? Number((((Number(r?.dw) || 0) / denom) * 100).toFixed(1)) : 0,
      };
    });
  });

  public readonly userPopupDistinctCount = computed(() => {
    const users = new Set(
      this.userPopupRows().map((r) => String(r?.user_id ?? '').trim().toLowerCase()).filter(Boolean),
    );
    return users.size;
  });

  onUserCellClicked(params: any) {
    const name = params?.data?.divnDeptGrp;
    if (!name) return;
    this.userPopupSearch.set('');
    this.userPopupGroup.set(name);
  }

  openAllUsersPopup() {
    this.userPopupSearch.set('');
    this.userPopupGroup.set('ALL');
  }

  closeUserPopup() {
    this.userPopupGroup.set(null);
    this.userPopupSearch.set('');
  }

  private readonly filteredChartRows = computed(() => {
    const raw = this.chartRows();
    if (this.viewMode() === 'date' && this.workingDays()) {
      return raw.filter((r) => String(r?.li_holi ?? '').toLowerCase() !== 'y');
    }
    return raw;
  });

  public readonly summaryStats = computed(() => {
    const rows = this.filteredChartRows();
    const len = rows.length;
    const sum = (key: string) => rows.reduce((acc, r) => acc + (Number(r?.[key]) || 0), 0);

    const licHrs = sum('license_hours');
    const utilHrs = sum('used_hours');
    const utilPctRows = rows.filter((r) => Number(r?.p_used_hours) > 0);
    const utilPctSum = utilPctRows.reduce((acc, r) => acc + Number(r.p_used_hours), 0);

    return {
      periodLabel: this.viewMode() === 'date' ? 'Days Considered' : 'Months Considered',
      periodsCount: len,
      workPeak: len ? Number((sum('p_wp') / len).toFixed(2)) : 0,
      dayPeak: len ? Number((sum('p_dp') / len).toFixed(2)) : 0,
      utilHrs: len ? Number((utilHrs / len).toFixed(3)) : 0,
      utilPct: utilPctRows.length ? Number((utilPctSum / utilPctRows.length).toFixed(2)) : 0,
      totalLicHrs: Number(licHrs.toFixed(3)),
      totalUtilHrs: Number(utilHrs.toFixed(3)),
      totalUtilPct: licHrs ? Number(((utilHrs / licHrs) * 100).toFixed(2)) : 0,
    };
  });

  public readonly chartOptions = computed<Highcharts.Options>(() => {
    const rows = this.filteredChartRows();
    const isDate = this.viewMode() === 'date';

    const categories = rows.map((r) => {
      if (isDate) return String(r?.date ?? '');
      const m = String(r?.c_month ?? '');
      return this.showMonthDays() && r?.count_days !== undefined ? `${m} (${r.count_days})` : m;
    });

    const fmt = (val: number) =>
      val >= 1000 ? `${Number((val / 1000).toFixed(1))} K` : `${Number(val.toFixed(1))}`;

    const series: Highcharts.SeriesOptionsType[] = [];
    const seriesConfig = [
      {
        name: 'Utilized Hours',
        field: 'used_hours',
        type: 'column',
        yAxis: 0,
        color: '#46C2CB',
        visible: true,
        bg: '',
      },
      {
        name: 'Utilized Hours (%)',
        field: 'p_used_hours',
        type: 'line',
        yAxis: 1,
        color: '#FF5733',
        visible: true,
        bg: 'rgba(255, 87, 51, 0.3)',
      },
      {
        name: 'Work Peak (%)',
        field: 'p_wp',
        type: 'line',
        yAxis: 1,
        color: '#ea580c',
        visible: false,
        bg: 'rgba(255, 69, 0, 0.3)',
      },
      {
        name: 'Day Peak (%)',
        field: 'p_dp',
        type: 'line',
        yAxis: 1,
        color: '#1414e1',
        visible: false,
        bg: 'rgba(20, 20, 225, 0.3)',
      },
      {
        name: 'Available Hours',
        field: 'license_hours',
        type: 'line',
        yAxis: 0,
        color: '#0000FF',
        visible: true,
        bg: 'rgba(0, 0, 255, 0.3)',
      },
    ] as const;

    for (const s of seriesConfig) {
      series.push({
        name: s.name,
        type: s.type,
        yAxis: s.yAxis,
        color: s.color,
        visible: s.visible,
        dataLabels: {
          enabled: true,
          borderRadius: 3,
          backgroundColor: s.bg || undefined,
          y: s.bg ? -6 : 0,
          style: { fontSize: '11px', fontWeight: '500', color: '#000000', textOutline: 'none' },
          formatter: function (this: any) {
            const idx = this.point.index;
            const prev = idx > 0 ? this.series.data[idx - 1]?.y : null;
            return this.y !== prev ? fmt(Number(this.y ?? 0)) : null;
          },
        },
        data: rows.map((r) => Number(r?.[s.field]) || 0),
      } as Highcharts.SeriesOptionsType);
    }

    return {
      chart: { backgroundColor: '#ffffff', height: this.chartHeight() },
      title: { text: undefined },
      credits: { enabled: false },
      xAxis: { categories, title: { text: isDate ? 'Date' : 'Month' }, gridLineWidth: 1 },
      yAxis: [
        { title: { text: 'Hours' }, min: 0 },
        {
          title: { text: 'Percentage' },
          min: 0,
          max: 100,
          opposite: true,
          labels: { format: '{value}%' },
        },
      ],
      tooltip: { shared: true },
      series,
    };
  });
}
