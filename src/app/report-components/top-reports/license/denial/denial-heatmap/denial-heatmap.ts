import {
  ChangeDetectionStrategy,
  Component,
  OnDestroy,
  computed,
  effect,
  inject,
  signal,
  untracked,
} from '@angular/core';
import { Subscription } from 'rxjs';
import { ColDef, GridApi, GridReadyEvent } from 'ag-grid-community';
import { AgGridAngular } from 'ag-grid-angular';
import { ApiService } from '@app/core/service/api.service';
import { Gblfunction, TAB_ID } from '@app/core/service/gblfunction.service';
import { FilterBar } from '@app/shared/filter-bar/filter-bar';

@Component({
  selector: 'app-denial-heatmap',
  imports: [AgGridAngular, FilterBar],
  templateUrl: './denial-heatmap.html',
  styleUrl: './denial-heatmap.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DenialHeatmap implements OnDestroy {
  public api = inject(ApiService);
  public gbl = inject(Gblfunction);
  private readonly tabId = inject(TAB_ID, { optional: true }) ?? this.gbl.currenttab()?.Id;
  private activeSub?: Subscription;

  private readonly tabInfo = computed(
    () => this.gbl.tabarr().find((t) => t.Id === this.tabId) ?? this.gbl.currenttab(),
  );

  public gridApi = signal<GridApi | null>(null);
  public rawRows = signal<any[]>([]);
  public isLoading = signal<boolean>(false);
  public threshold = signal<number>(5);
  public workingDays = signal<boolean>(false);

  public readonly server = computed(() => this.tabInfo()?.server || '');
  public readonly feature = computed(() => this.tabInfo()?.feature || '');
  public readonly subMenuName = computed(() => this.tabInfo()?.subMenuName || '');

  public readonly breadcrumb = computed(() => {
    return [
      'Heatmap',
      this.server(),
      this.feature(),
      `${this.gbl.fmtDate(this.gbl.statusStartDate())} To ${this.gbl.fmtDate(this.gbl.statusEndDate())}`,
    ]
      .filter(Boolean)
      .join(', ');
  });

  public readonly pivotedRows = computed(() => {
    const rows = this.rawRows();
    const onlyWork = this.workingDays();
    const map = new Map<string, any>();

    for (const r of rows) {
      const isHoli = String(r?.holi_date ?? '').toLowerCase() === 'y';
      if (onlyWork && isHoli) continue;
      const dateKey = String(r?.c_date ?? '');
      if (!dateKey) continue;

      if (!map.has(dateKey)) {
        map.set(dateKey, { c_date: dateKey, holi_date: isHoli ? 'y' : 'n' });
      }
      const entry = map.get(dateKey);
      const hr = String(Number(r?.c_hour ?? 0));
      const di = Number(r?.di ?? 0);
      const dc = Number(r?.dc ?? 0);
      const td = Number(r?.td ?? 0);
      entry[`h_${hr}`] = `${di} - ${dc} - ${td}`;
      entry[`pct_${hr}`] = di !== 0 ? (td / di) * 100 : 0;
    }

    return Array.from(map.values()).sort((a, b) => this.gbl.dateComparator(b.c_date, a.c_date));
  });

  public readonly colDefs = computed<ColDef[]>(() => {
    const th = this.threshold();
    const dateCol: ColDef = {
      field: 'c_date',
      headerName: 'Date',
      width: 110,
      pinned: 'left',
      filter: 'agSetColumnFilter',
      comparator: this.gbl.dateComparator,
      cellStyle: (params: any) =>
        params.data?.holi_date === 'y' ? { backgroundColor: '#FAA0A0' } : null,
    };

    const hourCols: ColDef[] = Array.from({ length: 24 }, (_, h) => ({
      field: `h_${h}`,
      headerName: String(h),
      width: 82,
      filter: false,
      valueGetter: (params: any) => params.data?.[`h_${h}`] ?? '0 - 0 - 0',
      cellStyle: (params: any): any => {
        const pct = Number(params.data?.[`pct_${h}`] ?? 0);
        return pct > th
          ? { backgroundColor: '#ef4444', color: '#ffffff', textAlign: 'center' }
          : { textAlign: 'center' };
      },
    }));

    return [dateCol, ...hourCols];
  });

  constructor() {
    effect(() => {
      this.gbl.statusReload();
      const server = this.server();
      const feature = this.feature();
      const start = this.gbl.statusStartDate();
      const end = this.gbl.statusEndDate();
      untracked(() => this.initProcess(server, feature, start, end));
    });
  }

  ngOnDestroy() {
    this.activeSub?.unsubscribe();
  }

  onGridReady(event: GridReadyEvent) {
    this.gridApi.set(event.api);
  }

  initProcess(server: string, feature: string, start: string, end: string) {
    this.activeSub?.unsubscribe();
    this.rawRows.set([]);
    if (!server || !feature) return;

    this.isLoading.set(true);
    const sql = `call esms_m.r_denial_grid_hour('${this.gbl.esc(server)}','${this.gbl.esc(feature)}','${this.gbl.esc(start)}','${this.gbl.esc(end)}');`;

    this.activeSub = this.api.httpPost('post_view_call', { sql }).subscribe({
      next: (res: any) => {
        if (res.status === 'PASS') {
          this.rawRows.set(res.message);
        } else {
          this.rawRows.set([]);
        }
        this.isLoading.set(false);
      },
      error: (err: any) => {
        console.error('API failed:', err);
        this.rawRows.set([]);
        this.isLoading.set(false);
      },
    });
  }
}
