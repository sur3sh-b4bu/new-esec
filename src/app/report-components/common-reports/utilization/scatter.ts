import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  output,
  signal,
} from '@angular/core';
import type * as Highcharts from 'highcharts';
import { HighchartsChartComponent, providePartialHighcharts } from 'highcharts-angular';
import { forkJoin } from 'rxjs';
import { ApiService } from '@app/core/service/api.service';
import { Gblfunction } from '@app/core/service/gblfunction.service';
import { FilterBar, FilterToggleGroup } from '@app/shared/filter-bar/filter-bar';

export type ScatterMetricKey = 'DP' | 'DA' | 'DPM' | 'DAM' | 'WP' | 'WA' | 'WPM' | 'WAM';

interface ScatterMetricDef {
  key: ScatterMetricKey;
  group: 'day' | 'work';
  plotLineId: string;
  qtyField: string;
  pctField: string;
  color: string;
  defaultEnabled: boolean;
}

export interface SidebarMetricItem {
  key: ScatterMetricKey;
  color: string;
  enabled: boolean;
  label: string;
}

const SCATTER_METRICS: readonly ScatterMetricDef[] = [
  { key: 'DP', group: 'day', plotLineId: 'id_dp', qtyField: 'qty_dp', pctField: 'p_dp', color: '#1414e1', defaultEnabled: true },
  { key: 'DA', group: 'day', plotLineId: 'id_da', qtyField: 'qty_da', pctField: 'p_da', color: '#5c8001', defaultEnabled: false },
  { key: 'DPM', group: 'day', plotLineId: 'id_dpm', qtyField: 'qty_dpm', pctField: 'p_dpm', color: '#ff006e', defaultEnabled: false },
  { key: 'DAM', group: 'day', plotLineId: 'id_dam', qtyField: 'qty_dam', pctField: 'p_dam', color: '#3a86ff', defaultEnabled: false },
  { key: 'WP', group: 'work', plotLineId: 'id_wp', qtyField: 'qty_wp', pctField: 'p_wp', color: '#fb6107', defaultEnabled: false },
  { key: 'WA', group: 'work', plotLineId: 'id_wa', qtyField: 'qty_wa', pctField: 'p_wa', color: '#fbb02d', defaultEnabled: false },
  { key: 'WPM', group: 'work', plotLineId: 'id_wpm', qtyField: 'qty_wpm', pctField: 'p_wpm', color: '#7a4419', defaultEnabled: false },
  { key: 'WAM', group: 'work', plotLineId: 'id_wam', qtyField: 'qty_wam', pctField: 'p_wam', color: '#7cb518', defaultEnabled: false },
];

const INTERVAL_BUTTONS = [
  { label: 'S', value: 'scatter' },
  { label: 'D', value: 'day' },
  { label: 'W', value: 'week' },
  { label: 'M', value: 'month' },
  { label: 'Q', value: 'quarter' },
  { label: 'Y', value: 'year' },
] as const;

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const;

/** Parses "HH:mm" or "HH:mm:ss" into integer minutes in [0, 1440]. */
export function parseTimeToMinutes(rawTime: unknown): number | null {
  const str = String(rawTime ?? '').trim();
  const match = /^(\d{1,2}):(\d{2})(?::\d{2})?$/.exec(str);
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (Number.isNaN(hours) || Number.isNaN(minutes) || hours < 0 || hours > 24 || minutes < 0 || minutes >= 60) {
    return null;
  }
  const total = hours * 60 + minutes;
  return total > 1440 ? null : total;
}

/** Formats integer minutes in [0, 1440] as "HH:mm". */
export function formatMinutesToHHmm(totalMinutes: number): string {
  const clamped = Math.max(0, Math.min(1440, Math.round(totalMinutes)));
  const hh = String(Math.floor(clamped / 60)).padStart(2, '0');
  const mm = String(clamped % 60).padStart(2, '0');
  return `${hh}:${mm}`;
}

/** Converts "YYYY-MM-DD" to "DD-MMM-YYYY" without local timezone shift. */
function formatDisplayDate(isoDate: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(isoDate ?? '').trim());
  if (!match) return isoDate || '';
  const monthIdx = Number(match[2]) - 1;
  const monthName = MONTHS[monthIdx] ?? match[2];
  return `${match[3]}-${monthName}-${match[1]}`;
}

function buildMetricLabel(
  def: ScatterMetricDef,
  avg: Record<string, any> | null,
  nonZeroRows: any[],
  formatNumber: (v: number) => string,
): string {
  const denom = nonZeroRows.length;
  if (denom === 0 || !avg) return def.key;
  const qty = Number(avg[def.qtyField]) || 0;
  const pct = Number(avg[def.pctField]) || 0;
  const aboveCount = nonZeroRows.reduce((count, row) => count + ((Number(row?.qty_u) || 0) >= qty ? 1 : 0), 0);
  const abovePct = ((aboveCount / denom) * 100).toFixed(1);
  return `${def.key} ${formatNumber(qty)} (${pct}%) [${aboveCount}/${denom} => ${abovePct}%]`;
}

@Component({
  selector: 'app-scatter',
  imports: [HighchartsChartComponent, FilterBar],
  providers: [
    providePartialHighcharts({
      modules: () => [import('highcharts/modules/boost')],
    }),
  ],
  templateUrl: './scatter.html',
  styleUrl: './scatter.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Scatter {
  private readonly api = inject(ApiService);
  public readonly gbl = inject(Gblfunction);

  public readonly intervals = INTERVAL_BUTTONS;
  public readonly intervalSelected = output<string>();

  public readonly plotType = signal<'value' | 'percentage'>('value');
  public readonly plotGroups = computed<FilterToggleGroup[]>(() => [
    {
      title: 'Plot',
      options: [
        { label: 'Value', active: this.plotType() === 'value', onClick: () => this.plotType.set('value') },
        { label: 'Percentage', active: this.plotType() === 'percentage', onClick: () => this.plotType.set('percentage') },
      ],
    },
  ]);
  public readonly workingDaysOnly = signal<boolean>(false);
  public readonly showIssued = signal<boolean>(true);
  public readonly enabledMetrics = signal<Record<ScatterMetricKey, boolean>>({
    DP: true,
    DA: false,
    DPM: false,
    DAM: false,
    WP: false,
    WA: false,
    WPM: false,
    WAM: false,
  });

  public readonly avgStats = signal<Record<string, any> | null>(null);
  public readonly scatterRows = signal<any[]>([]);
  public readonly loading = signal<boolean>(false);
  private readonly manualReload = signal<number>(0);

  public readonly software = computed(() => this.gbl.currenttab()?.software || this.gbl.software() || '');
  public readonly server = computed(() => this.gbl.currenttab()?.server || this.gbl.server() || '');
  public readonly feature = computed(() => this.gbl.currenttab()?.feature || this.gbl.feature() || '');

  public readonly totalRowCount = computed(() => this.scatterRows().length);
  public readonly nonZeroDayRows = computed(() =>
    this.scatterRows().filter((row) => Number(row?.qty_dp) !== 0),
  );
  public readonly nonZeroWorkRows = computed(() =>
    this.scatterRows().filter((row) => Number(row?.qty_wp) !== 0),
  );
  public readonly nonZeroDayCount = computed(() => this.nonZeroDayRows().length);
  public readonly nonZeroWorkCount = computed(() => this.nonZeroWorkRows().length);

  public readonly lastIssued = computed(() => {
    const rows = this.scatterRows();
    return rows.length > 0 ? Number(rows[rows.length - 1]?.qty_i) || 0 : 0;
  });

  public readonly breadcrumb = computed(() => {
    const parts = [
      'Scatter',
      'Date',
      this.software(),
      this.server(),
      this.feature(),
      `${formatDisplayDate(this.gbl.statusStartDate())} To ${formatDisplayDate(this.gbl.statusEndDate())}`,
      `${this.gbl.statusStartTime()} - ${this.gbl.statusEndTime()}`,
      `Last Issued : ${this.lastIssued()}`,
    ].filter(Boolean);
    return parts.join(', ');
  });

  public readonly dayMetricItems = computed<SidebarMetricItem[]>(() => this.buildSidebarGroup('day'));
  public readonly workMetricItems = computed<SidebarMetricItem[]>(() => this.buildSidebarGroup('work'));

  public readonly chartOptions = computed<Highcharts.Options>(() => {
    const rows = this.scatterRows();
    const avg = this.avgStats();
    const isPct = this.plotType() === 'percentage';
    const enabled = this.enabledMetrics();
    const normalPoints: [number, number][] = [];
    const holidayPoints: [number, number][] = [];
    // Aggregate max issued capacity per minute to prevent cross-day vertical zig-zags on the reference line.
    const issuedByMinute = new Map<number, number>();

    for (const row of rows) {
      const minutes = parseTimeToMinutes(row?.c_time);
      if (minutes === null) continue;
      const value = Number(isPct ? row?.p_qty_u : row?.qty_u) || 0;
      const isHoliday = String(row?.holi_date ?? '').trim().toUpperCase() === 'Y';
      if (isHoliday) {
        holidayPoints.push([minutes, value]);
      } else {
        normalPoints.push([minutes, value]);
      }
      if (!isPct) {
        const qtyI = Number(row?.qty_i) || 0;
        const prev = issuedByMinute.get(minutes);
        if (prev === undefined || qtyI > prev) {
          issuedByMinute.set(minutes, qtyI);
        }
      }
    }

    const byXAsc = (a: [number, number], b: [number, number]) => a[0] - b[0] || a[1] - b[1];
    normalPoints.sort(byXAsc);
    holidayPoints.sort(byXAsc);

    const series: Highcharts.SeriesOptionsType[] = [];

    if (!isPct && this.showIssued() && issuedByMinute.size > 0) {
      const issuedPoints = Array.from(issuedByMinute.entries()).sort((a, b) => a[0] - b[0]);
      series.push({
        name: 'ISSUED',
        type: 'line',
        color: '#a855f7',
        lineWidth: 1.5,
        zIndex: 4,
        marker: { enabled: false },
        data: issuedPoints,
      });
    }

    series.push({
      name: 'Working Day',
      type: 'scatter',
      color: '#007285',
      boostThreshold: 1,
      marker: { enabled: true, symbol: 'circle', radius: 1.5 },
      data: normalPoints,
    });

    if (holidayPoints.length > 0) {
      series.push({
        name: 'Holiday',
        type: 'scatter',
        color: '#ef4444',
        boostThreshold: 1,
        marker: { enabled: true, symbol: 'circle', radius: 1.5 },
        data: holidayPoints,
      });
    }

    const plotLines: Highcharts.YAxisPlotLinesOptions[] = [];
    if (avg) {
      for (const def of SCATTER_METRICS) {
        if (!enabled[def.key]) continue;
        const val = Number(isPct ? avg[def.pctField] : avg[def.qtyField]) || 0;
        plotLines.push({
          id: def.plotLineId,
          value: val,
          color: def.color,
          width: 2,
          zIndex: 6,
          label: {
            text: def.key,
            align: 'left',
            x: 6,
            y: -4,
            style: { fontSize: '10px', fontWeight: '600', color: def.color },
          },
        });
      }
    }

    const self = this;
    return {
      credits: { enabled: false },
      accessibility: { enabled: false },
      boost: {
        useGPUTranslations: true,
        usePreAllocated: true,
      },
      chart: {
        zooming: { type: 'x' },
        panning: { enabled: true },
        panKey: 'shift',
        backgroundColor: 'transparent',
      },
      title: { text: undefined },
      xAxis: {
        min: 0,
        max: 1440,
        tickInterval: 30,
        startOnTick: true,
        endOnTick: true,
        crosshair: { width: 1, color: '#887e7eff' },
        lineColor: '#202023ff',
        lineWidth: 1,
        labels: {
          rotation: -45,
          style: { color: '#000000', fontSize: '10px' },
          formatter: function () {
            return formatMinutesToHHmm(Number(this.value));
          },
        },
      },
      yAxis: {
        title: { text: 'Utilization' },
        min: isPct ? 0 : undefined,
        max: isPct ? 110 : undefined,
        tickInterval: isPct ? 10 : undefined,
        plotLines,
        gridLineWidth: 1,
        gridLineDashStyle: 'LongDash',
        alternateGridColor: '#fbfbfb',
        lineColor: '#202023ff',
        lineWidth: 1,
        labels: {
          style: { color: '#000000', fontSize: '10px' },
          formatter: function () {
            const num = Number(this.value);
            return isPct ? `${num}%` : self.formatStatValue(num);
          },
        },
      },
      plotOptions: {
        scatter: {
          marker: {
            radius: 1.5,
            states: {
              hover: { enabled: true, radiusPlus: 2 },
            },
          },
        },
      },
      legend: {
        enabled: true,
        align: 'right',
        verticalAlign: 'top',
        floating: true,
        itemStyle: { fontSize: '11px', fontWeight: '500', color: '#334155' },
      },
      tooltip: {
        shared: false,
        useHTML: true,
        backgroundColor: '#ffffff',
        style: { color: '#1e293b', fontSize: '11px' },
        formatter: function () {
          const timeLabel = formatMinutesToHHmm(Number(this.x ?? 0));
          const yVal = Number(this.y ?? 0);
          const formattedY = isPct
            ? `${yVal.toFixed(1)}%`
            : self.formatStatValue(yVal);
          return (
            `<div><b>${this.series?.name ?? ''}</b></div>` +
            `<div>Time: <b>${timeLabel}</b></div>` +
            `<div>Value: <b>${formattedY}</b></div>`
          );
        },
      },
      series,
    };
  });

  constructor() {
    effect((onCleanup) => {
      const server = this.gbl.esc(this.server());
      const feature = this.gbl.esc(this.feature());
      const startDate = this.gbl.esc(this.gbl.statusStartDate());
      const endDate = this.gbl.esc(this.gbl.statusEndDate());
      const startTime = this.gbl.esc(this.gbl.statusStartTime());
      const endTime = this.gbl.esc(this.gbl.statusEndTime());
      const holiday = this.workingDaysOnly() ? 'n' : 'y';
      this.gbl.statusReload();
      this.manualReload();

      if (!server || !feature) {
        this.avgStats.set(null);
        this.scatterRows.set([]);
        this.loading.set(false);
        return;
      }

      const avgSql = `call esms_m.r_organization_utilization_scatter_avg('${server}','${feature}','${startDate}','${endDate}','${startTime}','${endTime}','${holiday}')`;
      const scatterSql = `call esms_m.r_organization_utilization_scatter('${server}','${feature}','${startDate}','${endDate}','${holiday}')`;

      this.loading.set(true);
      const sub = forkJoin({
        avgRes: this.api.httpPost<any>('post_view_call', { sql: avgSql }),
        scatterRes: this.api.httpPost<any>('post_view_call', { sql: scatterSql }),
      }).subscribe({
        next: ({ avgRes, scatterRes }) => {
          const avgRow = Array.isArray(avgRes?.message) ? (avgRes.message[0] ?? null) : null;
          const rows = Array.isArray(scatterRes?.message) ? scatterRes.message : [];
          this.avgStats.set(avgRow);
          this.scatterRows.set(rows);
          this.loading.set(false);
        },
        error: (err) => {
          this.gbl.handleHttpError('Scatter data load failed', err, false);
          this.avgStats.set(null);
          this.scatterRows.set([]);
          this.loading.set(false);
        },
      });

      onCleanup(() => sub.unsubscribe());
    });
  }

  public selectInterval(value: string): void {
    if (value === 'scatter') {
      this.reload();
      return;
    }
    this.intervalSelected.emit(value);
  }

  public toggleMetric(key: ScatterMetricKey): void {
    this.enabledMetrics.update((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  }

  public toggleIssued(): void {
    this.showIssued.update((prev) => !prev);
  }

  public reload(): void {
    this.manualReload.update((n) => n + 1);
  }

  private buildSidebarGroup(group: 'day' | 'work'): SidebarMetricItem[] {
    const enabled = this.enabledMetrics();
    const avg = this.avgStats();
    const rows = group === 'day' ? this.nonZeroDayRows() : this.nonZeroWorkRows();
    return SCATTER_METRICS.filter((def) => def.group === group).map((def) => ({
      key: def.key,
      color: def.color,
      enabled: enabled[def.key],
      label: buildMetricLabel(def, avg, rows, (v) => this.formatStatValue(v)),
    }));
  }

  private formatStatValue(val: number): string {
    if (!Number.isFinite(val)) return '';
    return String(this.gbl.valueFormat(val));
  }
}
