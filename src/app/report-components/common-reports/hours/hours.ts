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
import { ColDef } from 'ag-grid-community';
import { AgGridAngular } from 'ag-grid-angular';
import { ApiService } from '@app/core/service/api.service';
import { Gblfunction, TAB_ID } from '@app/core/service/gblfunction.service';
import { FilterBar, FilterToggleGroup } from '@app/shared/filter-bar/filter-bar';
import { Dictionary } from '@app/core/service/dictionary.service';

@Component({
  selector: 'app-hours',
  imports: [HighchartsChartComponent, AgGridAngular, FilterBar],
  templateUrl: './hours.html',
  styleUrl: './hours.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Hours implements OnDestroy {
  public api = inject(ApiService);
  public gbl = inject(Gblfunction);
  public dict = inject(Dictionary);
  private readonly tabId = inject(TAB_ID, { optional: true }) ?? this.gbl.currenttab()?.Id;
  private readonly chartBox = viewChild<ElementRef<HTMLElement>>('chartBox');
  private resizeObserver?: ResizeObserver;
  private chartHeight = signal<number | undefined>(undefined);

  public readonly viewModes: ('month' | 'date')[] = ['month', 'date'];
  public viewMode = signal<'month' | 'date'>('month');
  public workingDays = signal<boolean>(false);
  public readonly filterGroups = computed<FilterToggleGroup[]>(() => [
    {
      options: this.viewModes.map((m) => ({
        label: m === 'month' ? 'Month' : 'Date',
        active: this.viewMode() === m,
        onClick: () => this.viewMode.set(m),
      })),
    },
  ]);
  public showGrid = signal<boolean>(false);
  public rowData = signal<any[]>([]);
  public loading = signal<boolean>(false);
  public readonly filteredRows = computed(() => {
    const rows = this.rowData();
    if (this.viewMode() !== 'date' || !this.workingDays()) return rows;
    return rows.filter((r) =>  r.li_holi.toUpperCase() !== 'Y');
  });

  private readonly tabInfo = computed(
    () => this.gbl.tabarr().find((t) => t.Id === this.tabId) ?? this.gbl.currenttab(),
  );
  public readonly software = computed(() => this.tabInfo()?.software || this.gbl.software() || '');
  public readonly server = computed(() => this.tabInfo()?.server || this.gbl.server() || '');
  public readonly feature = computed(() => this.tabInfo()?.feature || this.gbl.feature() || '');

  public readonly breadcrumb = computed(() => {
    const tab = this.tabInfo();
    return [
      `Hours [${this.viewMode() === 'month' ? 'Month' : 'Date'}]`,
      this.software(),
      this.server(),
      this.feature(),
      tab?.division,
      tab?.department,
      tab?.groupType,
      tab?.groupName,
      `${this.gbl.statusStartDate()} To ${this.gbl.statusEndDate()}`,
      `Hours ${this.gbl.usagePerDay() || 10}`,
    ]
      .filter(Boolean)
      .join(', ');
  });

  constructor() {
    effect(() => {
      this.gbl.statusReload();
      const mode = this.viewMode();
      const workingDays =
        mode === 'month' ? this.workingDays() : untracked(() => this.workingDays());
      this.initProcess(mode, workingDays, this.gbl.usagePerDay());
    });

    effect(() => {
      const el = this.chartBox()?.nativeElement;
      if (!el || typeof ResizeObserver === 'undefined') return;
      this.resizeObserver?.disconnect();
      this.resizeObserver = new ResizeObserver(() => {
        if (el.clientHeight > 0) this.chartHeight.set(el.clientHeight);
      });
      this.resizeObserver.observe(el);
    });
  }

  ngOnDestroy() {
    this.resizeObserver?.disconnect();
  }

  public readonly colDefs = computed<ColDef[]>(() => [
    {
      headerName: this.dict.HEADER_SERIALNO,
      valueGetter: 'node.rowIndex + 1',
      width: 65,
      pinned: 'left',
      filter: false,
    },
    {
      headerName: this.viewMode() === 'month' ? this.dict.HEADER_MONTH : this.dict.HEADER_DATE,
      field: this.viewMode() === 'month' ? 'month' : 'date',
      width: 110,
      filter: 'agSetColumnFilter',
      pinned: 'left',
    },
    ...(this.viewMode() === 'date'
      ? [
          {
            field: 'li_holi',
            headerName: this.dict.HEADER_HOLIDAY,
            width: 85,
            filter: 'agSetColumnFilter',
          },
        ]
      : []),
    {
      field: 'qty_i',
      headerName: this.dict.HEADER_ISSUED,
      width: 85,
      filter: 'agSetColumnFilter',
    },
    {
      field: 'license_hours',
      headerName: this.dict.HEADER_LICENSE_HOURS,
      width: 106,
      filter: 'agNumberColumnFilter',
    },
    {
      field: 'di',
      headerName: this.dict.HEADER_USER,
      width: 50,
      filter: 'agNumberColumnFilter',
    },
    {
      field: 'used_hours',
      headerName: this.dict.HEADER_USED_HOURS,
      width: 91,
      filter: 'agNumberColumnFilter',
    },
    {
      field: 'work_hours',
      headerName: this.dict.HEADER_WORKING_HOURS,
      width: 106,
      filter: 'agNumberColumnFilter',
    },
    {
      field: 'license_hours_used',
      headerName: this.dict.HEADER_USED_LICENSE_HOURS,
      width: 139,
      filter: 'agNumberColumnFilter',
    },
    {
      field: 'license_hours_work',
      headerName: this.dict.WORK_LICENSE_HOURS,
      width: 139,
      filter: 'agNumberColumnFilter',
    },
  ]);

  initProcess(
    mode: 'month' | 'date' = this.viewMode(),
    workingDays: boolean = this.workingDays(),
    usageHours: number = this.gbl.usagePerDay(),
  ) {
    const tab = this.tabInfo();
    const server = this.server();
    const feature = this.feature();

    if (!server || !feature) {
      this.rowData.set([]);
      return;
    }

    const common =
      mode === 'month'
        ? [
            this.gbl.statusStartDate(),
            this.gbl.statusEndDate(),
            usageHours || 10,
            workingDays ? 'N' : 'Y',
          ]
        : [this.gbl.statusStartDate(), this.gbl.statusEndDate(), usageHours || 10];
    const scope =
      tab?.scope ||
      (tab?.groupName
        ? 'group'
        : tab?.department
          ? 'department'
          : tab?.division
            ? 'division'
            : 'organization');

    const extraArgs: Record<string, unknown[]> = {
      group: [tab?.groupType ?? '', tab?.groupName ?? ''],
      division: [tab?.division ?? ''],
      department: [tab?.division ?? '', tab?.department ?? ''],
      organization: [],
    };
    const args = this.gbl.sp(
      `r_${scope}_usage_${mode}`,
      server,
      feature,
      ...(extraArgs[scope] ?? []),
      ...common,
    );
    this.loading.set(true);
    this.api.httpPost('post_view_call', args).subscribe({
      next: (result: any) => {
        this.rowData.set(result.message);
        this.loading.set(false);
      },
      error: (err) => {
        this.gbl.handleHttpError('Hours Load', err, false);
        this.loading.set(false);
      },
    });
  }

  private formatCompact(val: number | null | undefined, showZero = false): string | number {
    if (val === null || val === undefined) return '';
    if (val === 0) return showZero ? 0 : '';
    return val >= 1000 ? `${Number((val / 1000).toFixed(1))} K` : Number(val.toFixed(1));
  }

  chartOptions = computed<Highcharts.Options>(() => {
    const rows = this.filteredRows();
    const isMonth = this.viewMode() === 'month';
    const usage = Number(this.gbl.usagePerDay() || 10);
    const usedData = rows.map((r: any) =>
      Number(r.used_hours ?? r.hours_used ?? r.tot_du_q ?? r.used ?? r.val ?? 0),
    );
    const licData = rows.map((r: any) =>
      Number(
        r.license_hours ??
          r.lic_hours ??
          r.available ??
          (r.tlh_24 != null ? (Number(r.tlh_24) * usage) / 24 : 0),
      ),
    );
    const workData = rows.map((r: any) =>
      Number(
        r.work_hours ?? r.work_license_hours ?? r.work_lic_hours ?? r.tot_wu_q ?? r.qty_w ?? 0,
      ),
    );
    const fmt = this.formatCompact.bind(this);

    const series: any[] = [
      {
        name: 'License Hours',
        type: 'line',
        color: '#8b3dff',
        marker: { enabled: true, radius: 3, symbol: 'circle' },
        data: licData,
        dataLabels: {
          enabled: true,
          formatter: function (this: any) {
            return fmt(this.y, false);
          },
          backgroundColor: '#f3e8ff',
          borderColor: '#d8b4fe',
          borderRadius: 3,
          borderWidth: 1,
          color: '#7e22ce',
          style: { fontSize: '9px', fontWeight: 'bold' },
          y: -6,
        },
      },
      {
        name: 'Used License Hours',
        type: 'column',
        color: '#26c6da',
        data: usedData,
        dataLabels: {
          enabled: true,
          formatter: function (this: any) {
            return fmt(this.y, true);
          },
          style: { fontSize: '9px', fontWeight: '600', color: '#1e293b' },
        },
      },
      {
        name: 'Work License Hours',
        type: 'line',
        color: '#cbd5e1',
        visible: false,
        data: workData,
      },
    ];

    return {
      credits: { enabled: false },
      accessibility: { enabled: false },
      chart: {
        type: 'line',
        zooming: { type: 'x' },
        backgroundColor: 'transparent',
        style: { fontFamily: 'Inter, system-ui, sans-serif' },
        spacingTop: 10,
        spacingBottom: 10,
        spacingLeft: 6,
        spacingRight: 8,
        height: this.chartHeight(),
      },
      title: { text: undefined },
      xAxis: {
        categories: rows.map((x: any) => {
          if (x.li_holi) {
            return x.li_holi.toUpperCase() == 'Y'
              ? "<span style='color: red;'>" + x.date + '</span>'
              : x.date ?? x.month;
          } else {
            return x.date ?? x.month;
          }
        }),
        crosshair: { width: 1, color: '#887e7eff', dashStyle: 'Solid' },
        title: { text: isMonth ? 'Month' : 'Date', style: { fontSize: '11px', color: '#64748b' } },
        gridLineColor: '#f1f5f9',
        gridLineWidth: 1,
        lineColor: '#3b3535ff',
        lineWidth: 1,
        labels: {
          rotation: -45,
          style: { color: '#000000ff', fontSize: '10px' },
        },
      },
      yAxis: {
        title: { text: 'Hours', style: { fontSize: '11px', color: '#64748b' } },
        labels: {
          formatter: function (this: any) {
            return this.value >= 1000 ? (this.value / 1000).toLocaleString() + 'K' : this.value;
          },
          style: { color: '#000000ff', fontSize: '10px' },
        },
        lineColor: '#202023ff',
        lineWidth: 1,
        alternateGridColor: '#f6f6f6ff',
        gridLineWidth: 1,
      },
      series: series,
      plotOptions: {
        column: { borderWidth: 0 },
      },
      legend: { enabled: true },
      tooltip: {
        shared: true,
        backgroundColor: '#fff',
        style: { color: '#000' },
      },
    };
  });
}
