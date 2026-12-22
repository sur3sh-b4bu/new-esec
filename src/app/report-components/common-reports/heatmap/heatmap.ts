import {
  ChangeDetectionStrategy,
  Component,
  OnDestroy,
  computed,
  effect,
  inject,
  input,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subscription } from 'rxjs';
import { AgGridAngular } from 'ag-grid-angular';
import { ColDef, GridApi } from 'ag-grid-community';
import { ApiService } from '@app/core/service/api.service';
import { Gblfunction } from '@app/core/service/gblfunction.service';
import { HEATMAP_GRID_OPTIONS } from '@app/core/service/grid.service';
import { FilterBar, FilterToggleGroup } from '@app/shared/filter-bar/filter-bar';

@Component({
  selector: 'app-heatmap',
  imports: [CommonModule, AgGridAngular, FilterBar],
  templateUrl: './heatmap.html',
  styleUrl: './heatmap.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Heatmap implements OnDestroy {
  public api = inject(ApiService);
  public gbl = inject(Gblfunction);
  private activeSub?: Subscription;
  public gridApi = signal<GridApi | null>(null);
  public readonly gridOptions = HEATMAP_GRID_OPTIONS;

  public utilizationType = signal<'peak' | 'average'>('average');
  public used = signal<boolean>(true);
  public issued = signal<boolean>(true);
  public workingDays = signal<boolean>(false);
  public sortAsc = signal<boolean>(false);
  public hiddenBands = signal<Set<number>>(new Set());

  public readonly utilizationModes: ('peak' | 'average')[] = ['peak', 'average'];
  public readonly toggleItems = [
    { label: 'Used', sig: this.used },
    { label: 'Issued', sig: this.issued },
    { label: 'Working Days', sig: this.workingDays },
  ];
  public readonly filterGroups = computed<FilterToggleGroup[]>(() => [
    {
      title: 'Utilization',
      options: this.utilizationModes.map((m) => ({
        label: m === 'peak' ? 'Peak' : 'Average',
        active: this.utilizationType() === m,
        onClick: () => this.utilizationType.set(m),
      })),
    },
    {
      options: this.toggleItems.map((t) => ({
        label: t.label,
        active: t.sig(),
        onClick: () => t.sig.set(!t.sig()),
      })),
    },
  ]);
  public readonly bands = [
    { key: 'HEATMAP_0_50',  label: '0% - 50%',  min: 0.01,  max: 50,       cls: 'c-0-50',  bg: '#7dd3fc', text: '#0f172a' },
    { key: 'HEATMAP_50_60', label: '50% - 60%', min: 50.01, max: 60,       cls: 'c-50-60', bg: '#38bdf8', text: '#0f172a' },
    { key: 'HEATMAP_60_70', label: '60% - 70%', min: 60.01, max: 70,       cls: 'c-60-70', bg: '#86efac', text: '#0f172a' },
    { key: 'HEATMAP_70_80', label: '70% - 80%', min: 70.01, max: 80,       cls: 'c-70-80', bg: '#fef08a', text: '#0f172a' },
    { key: 'HEATMAP_80_90', label: '80% - 90%', min: 80.01, max: 90,       cls: 'c-80-90', bg: '#fed7aa', text: '#0f172a' },
    { key: 'HEATMAP_90_99', label: '90% - 99%', min: 90.01, max: 99.99,    cls: 'c-90-99', bg: '#ff8a8a', text: '#0f172a' },
    { key: 'HEATMAP_100',   label: '100%',      min: 100,   max: Infinity, cls: 'c-100',   bg: '#dc2626', text: '#ffffff' },
  ];

  public inputRowData = input<any[] | null>(null, { alias: 'rowData' });
  public inputBreadcrumb = input<string | null>(null, { alias: 'breadcrumb' });
  public rowData = signal<any[]>([]);
  public loading = signal<boolean>(false);
  public readonly hours: number[] = Array.from({ length: 24 }, (_, i) => i);
  public colDefs: ColDef[] = [
    {
      field: 'date',
      headerName: 'Date',
      pinned: 'left',
      width: 105,
      sortable: true,
      comparator: (a: string, b: string) =>
        (this.gbl.gblCustomNewDate(a).getTime() || 0) -
        (this.gbl.gblCustomNewDate(b).getTime() || 0),
      cellStyle: (params: any) =>
        this.isHoliday(params.data)
          ? { backgroundColor: '#fecaca', color: '#991b1b', fontWeight: '600', justifyContent: 'flex-start', paddingLeft: '10px' }
          : { backgroundColor: '#ffffff', color: '#334155', fontWeight: '500', justifyContent: 'flex-start', paddingLeft: '10px' },
    },
    ...this.hours.map((hour): ColDef => ({
      headerName: String(hour),
      colId: `h_${hour}`,
      flex: 1,
      minWidth: 52,
      valueGetter: (params: any) => this.getCellValue(params.data, hour),
      cellRenderer: (params: any) => this.renderHourCell(params.data, hour),
      cellStyle: (params: any) => ({
        backgroundColor: this.getCellBg(params.data, hour),
        color: this.getCellText(params.data, hour),
      }),
    })),
  ];

  public lastIssued = computed(() => {
    const rows = this.rowData();
    for (let i = rows.length - 1; i >= 0; i--) {
      const val = Number(rows[i]?.qty_i) || 0;
      if (val > 0) return val;
    }
    return 0;
  });

  public breadcrumb = computed(() => {
    const ext = this.inputBreadcrumb();
    if (ext !== null) return `${ext}, Last Issued : ${this.lastIssued()}`;
    return [
      'Heatmap',
      this.gbl.activeSoftware(),
      this.gbl.activeServer(),
      this.gbl.activeFeature(),
      `${this.gbl.statusStartDate()} To ${this.gbl.statusEndDate()}`,
      `Last Issued : ${this.lastIssued()}`,
    ]
      .filter(Boolean)
      .join(', ');
  });

  constructor() {
    effect(() => {
      this.initProcess();
    });

    effect(() => {
      this.utilizationType();
      this.used();
      this.issued();
      this.hiddenBands();
      this.gridApi()?.refreshCells({ force: true });
    });
  }

  ngOnDestroy(): void {
    this.activeSub?.unsubscribe();
    this.gridApi()?.destroy();
  }

  initProcess() {
    const ext = this.inputRowData();
    if (ext !== null) {
      this.activeSub?.unsubscribe();
      this.rowData.set(this.transposeData(ext));
      return;
    }

    const server = this.gbl.activeServer();
    const feature = this.gbl.activeFeature();
    const startDate = this.gbl.statusStartDate();
    const endDate = this.gbl.statusEndDate();
    this.gbl.statusReload();

    this.activeSub?.unsubscribe();
    if (!server || !feature) {
      this.rowData.set([]);
      return;
    }

    const args = this.gbl.sp('r_organization_utilization_hour', server, feature, startDate, endDate);

    this.loading.set(true);
    this.activeSub = this.api.httpPost('post_view_call', args).subscribe({
      next: (result: any) => {
        const data = result.message;
        this.rowData.set(this.transposeData(data));
        this.loading.set(false);
      },
      error: (err) => {
        this.gbl.handleHttpError('Heatmap Load', err, false);
        this.loading.set(false);
      },
    });
  }

  toggleBand(i: number) {
    this.hiddenBands.update((s) => {
      const next = new Set(s);
      next.has(i) ? next.delete(i) : next.add(i);
      return next;
    });
  }

  public sortedRows = computed(() => {
    const list = this.workingDays()
      ? this.rowData().filter((row) => !this.isHoliday(row))
      : [...this.rowData()];
    const asc = this.sortAsc();
    return [...list].sort((a, b) => {
      const da = this.gbl.gblCustomNewDate(a.date).getTime() || 0;
      const db = this.gbl.gblCustomNewDate(b.date).getTime() || 0;
      return asc ? da - db : db - da;
    });
  });

  isHoliday(row: any): boolean {
    if (!row) return false;
    if (row.holi && String(row.holi).toUpperCase() === 'Y') return true;
    if (row.is_holiday === true || row.is_holiday === 1) return true;
    if (row.date) {
      const d = this.gbl.gblCustomNewDate(row.date);
      if (!isNaN(d.getTime())) {
        const day = d.getDay();
        return day === 0 || day === 6;
      }
    }
    return false;
  }

  getHourRaw(row: any, hour: number): number {
    if (!row) return 0;
    const modeMap = this.utilizationType() === 'peak' ? row?.peak : row?.avg;
    const val = modeMap?.[hour] ?? row?.[hour] ?? row?.[String(hour)];
    return Number(val) || 0;
  }

  private getHourPct(row: any, hour: number, raw: number, issued: number): number {
    const pctMap = this.utilizationType() === 'peak' ? row?.peakPct : row?.avgPct;
    if (pctMap?.[hour] !== undefined && pctMap?.[hour] !== null) {
      return Number(pctMap[hour]) || 0;
    }
    return raw > 0 && issued > 0 ? (raw / issued) * 100 : 0;
  }

  private getIssued(row: any, hour?: number): number {
    if (hour !== undefined && row?.issuedByHour?.[hour] !== undefined) {
      return Number(row.issuedByHour[hour]) || 0;
    }
    return Number(row?.qty_i ?? this.lastIssued()) || 0;
  }

  private bandInfo(row: any, hour: number) {
    const raw = this.getHourRaw(row, hour);
    const issued = this.getIssued(row, hour);
    const pct = this.getHourPct(row, hour, raw, issued);
    if ((raw <= 0 && pct <= 0) || (issued <= 0 && pct <= 0)) {
      return { idx: -1, raw, issued, pct: 0, hidden: false };
    }
    const idx = this.bands.findIndex((b) => pct >= b.min && pct <= b.max);
    return { idx, raw, issued, pct, hidden: idx >= 0 && this.hiddenBands().has(idx) };
  }

  private getCellParts(row: any, hour: number): { top: string; pct: string } {
    const { raw, issued, pct, hidden } = this.bandInfo(row, hour);
    const val = hidden ? 0 : raw;
    const pctText = `${Math.round(hidden ? 0 : pct)}%`;

    if (hidden || issued <= 0) {
      return { top: !this.used() && !this.issued() ? '0%' : '0', pct: '' };
    }
    if (!this.used() && !this.issued()) {
      return { top: pctText, pct: '' };
    }

    const usedStr = String(this.gbl.valueFormat(val));
    const issuedStr = String(this.gbl.valueFormat(issued));
    const top =
      this.used() && this.issued()
        ? `${usedStr} / ${issuedStr}`
        : this.used()
          ? usedStr
          : issuedStr;
    return { top, pct: pctText };
  }

  getCellValue(row: any, hour: number): string | number {
    const { top, pct } = this.getCellParts(row, hour);
    if (!pct) return top === '0' ? 0 : top;
    return `${top} (${pct})`;
  }

  renderHourCell(row: any, hour: number): string {
    const { top, pct } = this.getCellParts(row, hour);
    if (!pct) return top;
    return `<div class="hm-cell"><div class="hm-top">${top}</div><div class="hm-pct">${pct}</div></div>`;
  }

  getCellBg(row: any, hour: number): string {
    const { idx, hidden } = this.bandInfo(row, hour);
    return idx < 0 || hidden ? 'transparent' : this.gbl.settings()[this.bands[idx].key] || this.bands[idx].bg;
  }

  getCellText(row: any, hour: number): string {
    const { idx, hidden } = this.bandInfo(row, hour);
    return idx < 0 || hidden ? '#334155' : this.bands[idx].text;
  }

  transposeData(rows: any[]): any[] {
    if (!Array.isArray(rows) || !rows.length) return [];

    const byDate = new Map<string, any>();

    for (const r of rows) {
      const date = String(r?.c_date ?? r?.date ?? r?.s_date ?? '').trim();
      if (!date) continue;

      let entry = byDate.get(date);
      if (!entry) {
        entry = {
          date,
          holi: r?.holi ?? r?.holi_date ?? r?.holiday ?? '',
          is_holiday: r?.is_holiday,
          qty_i: Number(r?.qty_i ?? r?.issued ?? r?.max_qty_i ?? 0) || 0,
          issuedByHour: {} as Record<number, number>,
          peak: {} as Record<number, number>,
          avg: {} as Record<number, number>,
          peakPct: {} as Record<number, number>,
          avgPct: {} as Record<number, number>,
        };
        byDate.set(date, entry);
      } else {
        const issued = Number(r?.qty_i ?? r?.issued ?? r?.max_qty_i ?? 0) || 0;
        if (issued > entry.qty_i) entry.qty_i = issued;
        if (!entry.holi && (r?.holi ?? r?.holi_date ?? r?.holiday)) {
          entry.holi = r.holi ?? r.holi_date ?? r.holiday;
        }
      }

      const rawHr = r?.hr ?? r?.hour ?? r?.c_hour ?? r?.hh ?? r?.hour_no ?? r?.c_time ?? r?.time;
      if (rawHr !== undefined && rawHr !== null && rawHr !== '') {
        const h = Number.isFinite(Number(rawHr)) ? Number(rawHr) : parseInt(String(rawHr), 10);
        if (h >= 0 && h <= 23) {
          const fallbackVal = r?.qty_u ?? r?.used ?? r?.val ?? r?.qty;
          const peakVal = r?.qty_p ?? r?.qty_dp ?? r?.dp ?? r?.peak ?? fallbackVal;
          const avgVal = r?.qty_a ?? r?.qty_da ?? r?.avg ?? r?.average ?? fallbackVal;
          const peakPctVal = r?.p_qty_p ?? r?.p_dp;
          const avgPctVal = r?.p_qty_a ?? r?.p_avg ?? r?.p_da;
          const hrIssued = r?.qty_i ?? r?.issued ?? r?.max_qty_i;
          if (hrIssued !== undefined && hrIssued !== null) entry.issuedByHour[h] = Number(hrIssued) || 0;
          if (peakVal !== undefined && peakVal !== null) entry.peak[h] = Number(peakVal) || 0;
          if (avgVal !== undefined && avgVal !== null) entry.avg[h] = Number(avgVal) || 0;
          if (peakPctVal !== undefined && peakPctVal !== null) entry.peakPct[h] = Number(peakPctVal) || 0;
          if (avgPctVal !== undefined && avgPctVal !== null) entry.avgPct[h] = Number(avgPctVal) || 0;
        }
        continue;
      }

      const rowType = String(r?.type ?? '').toLowerCase();
      for (const h of this.hours) {
        const base =
          r?.[h] ??
          r?.[String(h)] ??
          r?.[`h${h}`] ??
          r?.[`h_${h}`] ??
          r?.[`hr_${h}`] ??
          r?.[`hour${h}`] ??
          r?.[`qty_${h}`];
        const peakVal =
          r?.[`p_${h}`] ?? r?.[`peak_${h}`] ?? r?.[`dp_${h}`] ?? (rowType.includes('avg') ? undefined : base);
        const avgVal =
          r?.[`a_${h}`] ?? r?.[`avg_${h}`] ?? r?.[`da_${h}`] ?? (rowType.includes('peak') || rowType.includes('dp') ? undefined : base);
        if (peakVal !== undefined && peakVal !== null) entry.peak[h] = Number(peakVal) || 0;
        if (avgVal !== undefined && avgVal !== null) entry.avg[h] = Number(avgVal) || 0;
      }
    }

    return Array.from(byDate.values()).map((entry) => {
      const modeMap = this.utilizationType() === 'peak' ? entry.peak : entry.avg;
      for (const h of this.hours) {
        entry[h] = modeMap[h] ?? 0;
      }
      return entry;
    });
  }
}
