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
import { ColDef, ColGroupDef, GridApi, GridReadyEvent } from 'ag-grid-community';
import { AgGridAngular } from 'ag-grid-angular';
import { ApiService } from '@app/core/service/api.service';
import { Dictionary } from '@app/core/service/dictionary.service';
import { Gblfunction, TAB_ID } from '@app/core/service/gblfunction.service';
import { FilterBar } from '@app/shared/filter-bar/filter-bar';

@Component({
  selector: 'app-borrow-detail',
  imports: [AgGridAngular, FilterBar],
  templateUrl: './borrow-detail.html',
  styleUrl: './borrow-detail.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BorrowDetail implements OnDestroy {
  public api = inject(ApiService);
  public gbl = inject(Gblfunction);
  public dict = inject(Dictionary);
  private readonly tabId = inject(TAB_ID, { optional: true }) ?? this.gbl.currenttab()?.Id;
  private activeSub?: Subscription;

  public tabState = computed(() => this.gbl.getTabState(this.tabId));
  private readonly tabInfo = computed(
    () => this.gbl.tabarr().find((t) => t.Id === this.tabId) ?? this.gbl.currenttab(),
  );

  public gridApi = signal<GridApi | null>(null);
  public rowData = signal<any[]>([]);
  public isLoading = signal<boolean>(false);

  public readonly userId = computed(() => this.tabInfo()?.subMenuName || '');
  public readonly software = computed(() => this.tabInfo()?.software || '');
  public readonly server = computed(() => this.tabInfo()?.server || '');
  public readonly feature = computed(() => this.tabInfo()?.feature || '');

  public readonly breadcrumb = computed(() =>
    [
      'Date',
      this.software(),
      this.server(),
      this.feature(),
      `${this.gbl.fmtDate(this.gbl.statusStartDate())} To ${this.gbl.fmtDate(this.gbl.statusEndDate())}`,
    ]
      .filter(Boolean)
      .join(', '),
  );

  public readonly filteredRowData = computed(() => {
    const rows = this.rowData();
    const search = this.tabState().searchText?.trim().toLowerCase();
    if (!search) return rows;
    return rows.filter((item) =>
      Object.values(item).some(
        (val) => val !== null && val !== undefined && String(val).toLowerCase().includes(search),
      ),
    );
  });

  public readonly colDefs = computed<(ColDef | ColGroupDef)[]>(() => [
    {
      headerName: this.dict.HEADER_SERIALNO,
      valueGetter: 'node.rowIndex + 1',
      width: 60,
      pinned: 'left',
      filter: false,
    },
    { field: 'wksn', headerName: this.dict.HEADER_COMPUTER, width: 140, filter: 'agSetColumnFilter' },
    { field: 'qty_u', headerName: this.dict.HEADER_USED, width: 90, filter: 'agNumberColumnFilter' },
    {
      headerName: this.dict.HEADER_START,
      children: [
        {
          field: 's_date',
          headerName: this.dict.HEADER_DATE,
          width: 110,
          filter: 'agSetColumnFilter',
          comparator: this.gbl.dateComparator,
        },
        { field: 's_time', headerName: this.dict.HEADER_TIME, width: 100, filter: 'agSetColumnFilter' },
      ],
    },
    {
      headerName: this.dict.HEADER_UPDATED,
      children: [
        {
          field: 'u_date',
          headerName: this.dict.HEADER_DATE,
          width: 110,
          filter: 'agSetColumnFilter',
          comparator: this.gbl.dateComparator,
        },
        { field: 'u_time', headerName: this.dict.HEADER_TIME, width: 100, filter: 'agSetColumnFilter' },
      ],
    },
    { field: 'du', headerName: this.dict.HEADER_HOURS_USED, width: 110, filter: 'agNumberColumnFilter' },
  ]);

  constructor() {
    effect(() => {
      this.gbl.statusReload();
      const userId = this.userId();
      const server = this.server();
      const feature = this.feature();
      const start = this.gbl.statusStartDate();
      const end = this.gbl.statusEndDate();
      untracked(() => this.initProcess(userId, server, feature, start, end));
    });
  }

  ngOnDestroy() {
    this.activeSub?.unsubscribe();
  }

  onGridReady(event: GridReadyEvent) {
    this.gridApi.set(event.api);
  }

  initProcess(userId: string, server: string, feature: string, start: string, end: string) {
    this.activeSub?.unsubscribe();
    this.rowData.set([]);
    if (!userId || !server || !feature) return;

    this.isLoading.set(true);
    const sql = `call esms_m.r_borrow_grid_date('${this.gbl.esc(userId)}','${this.gbl.esc(server)}','${this.gbl.esc(feature)}','${this.gbl.esc(start)}', '${this.gbl.esc(end)}');`;

    this.activeSub = this.api.httpPost('post_view_call', { sql }).subscribe({
      next: (res: any) => {
        this.rowData.set(res.message);
        this.isLoading.set(false);
      },
      error: (err) => {
        console.error('API failed:', err);
        this.rowData.set([]);
        this.isLoading.set(false);
      },
    });
  }
}
