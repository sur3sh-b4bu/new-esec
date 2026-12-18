import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  computed,
  effect,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import * as Highcharts from 'highcharts';
import { HighchartsChartComponent } from 'highcharts-angular';
import { ApiService } from '@app/core/service/api.service';
import { Gblfunction, TAB_ID } from '@app/core/service/gblfunction.service';
import { FilterBar } from '@app/shared/filter-bar/filter-bar';

@Component({
  selector: 'app-checkout-count',
  standalone: true,
  imports: [HighchartsChartComponent, FilterBar],
  templateUrl: './checkout-count.html',
  styleUrl: './checkout-count.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CheckoutCount implements OnDestroy {
  public api = inject(ApiService);
  public gbl = inject(Gblfunction);
  private readonly tabId = inject(TAB_ID, { optional: true }) ?? this.gbl.currenttab()?.Id;
  private readonly chartBox = viewChild<ElementRef<HTMLElement>>('chartBox');
  private resizeObserver?: ResizeObserver;
  private chart?: Highcharts.Chart;
  private chartHeight = signal<number | undefined>(undefined);

  public workingDays = signal<boolean>(false);
  public rawData = signal<any[]>([]);

  private readonly tabInfo = computed(
    () => this.gbl.tabarr().find((t) => t.Id === this.tabId) ?? this.gbl.currenttab(),
  );
  public readonly software = computed(() => this.tabInfo()?.software || this.gbl.software() || '');
  public readonly server = computed(() => this.tabInfo()?.server || this.gbl.server() || '');
  public readonly feature = computed(() => this.tabInfo()?.feature || this.gbl.feature() || '');

  public readonly breadcrumb = computed(() => {
    const tab = this.tabInfo();
    return [
      'Checkout Count',
      this.software(),
      this.server(),
      this.feature(),
      tab?.division,
      tab?.department,
      tab?.groupType,
      tab?.groupName,
      `${this.gbl.statusStartDate()} To ${this.gbl.statusEndDate()}`,
      `${this.gbl.statusStartTime()} - ${this.gbl.statusEndTime()}`,
    ]
      .filter(Boolean)
      .join(', ');
  });

  constructor() {
    effect(() => this.initProcess());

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
    this.resizeObserver?.disconnect();
  }

  onChartInstance(chart: Highcharts.Chart) {
    this.chart = chart;
  }

  toggleWorkingDays() {
    this.workingDays.set(!this.workingDays());
  }

  initProcess() {
    const tab = this.tabInfo();
    const server = this.server();
    const feature = this.feature();
    if (!server || !feature) return;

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
      `r_${scope}_users_checkout_date`,
      server,
      feature,
      ...(extraArgs[scope] ?? []),
      this.gbl.statusStartDate(),
      this.gbl.statusEndDate(),
      this.gbl.statusStartTime(),
      this.gbl.statusEndTime(),
    );

    this.api.httpPost('post_view_call', args).subscribe({
      next: (result: any) => {
        this.rawData.set(Array.isArray(result?.['message']) ? result['message'] : []);
      },
      error: (err) => {
        console.error('API failed:', err);
        this.rawData.set([]);
      },
    });
  }

  chartOptions = computed<Highcharts.Options>(() => {
    const raw = this.rawData();
    const rows = this.workingDays()
      ? raw.filter((r) => String(r?.li_holi ?? r?.holi ?? '').toLowerCase() !== 'y')
      : raw;

    const holidays = new Set(
      rows
        .filter((r) => String(r?.li_holi ?? r?.holi ?? '').toLowerCase() === 'y')
        .map((r) => String(r?.date ?? r?.start_date ?? '')),
    );

    const categories = rows.map((r) => String(r?.date ?? r?.start_date ?? r?.s_date ?? ''));
    const fmtCompact = (v: number) =>
      v >= 1000 ? `${Number((v / 1000).toFixed(1))} K` : String(v);

    const series: Highcharts.SeriesOptionsType[] = [];
    series.push({
      name: 'Issued',
      type: 'line',
      yAxis: 0,
      color: '#8b3dff',
      zIndex: 5,
      lineWidth: 1,
      data: rows.map((r) => Number(r?.qty_i ?? r?.issued ?? r?.issued_max ?? 0)),
      dataLabels: {
        enabled: true,
        borderRadius: 3,
        backgroundColor: '#e1b9f2',
        y: -6,
        style: { fontSize: '11px', fontWeight: '500', color: '#000000', textOutline: 'none' },
        formatter: function (this: any) {
          const prev = this.point.index > 0 ? this.series.data[this.point.index - 1]?.y : null;
          return this.y !== prev ? Number(this.y ?? 0).toLocaleString() : null;
        },
      },
    });

    series.push({
      name: 'Count',
      type: 'column',
      yAxis: 1,
      color: '#1414e1',
      data: rows.map((r) => Number(r?.count ?? r?.checkout_count ?? r?.cnt ?? 0)),
      dataLabels: {
        enabled: true,
        style: { fontSize: '11px', fontWeight: '500', color: '#000000', textOutline: 'none' },
        formatter: function (this: any) {
          const prev = this.point.index > 0 ? this.series.data[this.point.index - 1]?.y : null;
          return this.y !== prev ? fmtCompact(Number(this.y ?? 0)) : null;
        },
      },
    });

    return {
      chart: { backgroundColor: '#ffffff', zooming: { type: 'x' }, height: this.chartHeight() },
      title: { text: undefined },
      credits: { enabled: false },
      xAxis: {
        categories,
        title: { text: undefined },
        gridLineWidth: 1,
        crosshair: { width: 1, color: '#94a3b8' },
        labels: {
          useHTML: true,
          rotation: -45,
          align: 'right',
          formatter: function () {
            const val = String(this.value ?? '');
            return holidays.has(val) ? `<span style="color: #dc2626;">${val}</span>` : val;
          },
        },
      },
      yAxis: [
        { title: { text: 'Issued' }, gridLineWidth: 1, gridLineDashStyle: 'LongDash' },
        {
          title: { text: 'Checkout Count', rotation: 270 },
          opposite: true,
          gridLineWidth: 1,
          gridLineDashStyle: 'LongDash',
        },
      ],
      plotOptions: {
        series: { groupPadding: 0.09, pointPadding: 0.09, marker: { enabled: true, symbol: 'circle', radius: 3 } },
      },
      tooltip: { shared: true },
      series,
    };
  });
}
