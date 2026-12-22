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
  selector: 'app-computer-detail',
  imports: [AgGridAngular, FilterBar],
  templateUrl: './computer-detail.html',
  styleUrl: './computer-detail.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ComputerDetail implements OnDestroy {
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

  public readonly wksn = computed(() => this.tabInfo()?.subMenuName || '');
  public readonly server = computed(() => this.tabInfo()?.server || '');
  public readonly feature = computed(() => this.tabInfo()?.feature || '');
  public readonly mode = computed(() => (this.tabInfo()?.scope === 'Denied' ? 'Denied' : 'Access'));

  public readonly breadcrumb = computed(() =>
    [
      this.mode(),
      this.wksn(),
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

  public readonly colDefs = computed<(ColDef | ColGroupDef)[]>(() => {
    const isAccess = this.mode() === 'Access';
    return [
      {
        headerName: this.dict.HEADER_SERIALNO,
        valueGetter: 'node.rowIndex + 1',
        width: 60,
        pinned: 'left',
        filter: false,
      },
      {
        groupId: 'user',
        headerName: this.dict.HEADER_USER,
        children: [
          { field: 'user_id', headerName: this.dict.HEADER_USERID, width: 100 },
          { field: 'user_name', headerName: this.dict.HEADER_USERNAME, width: 130 },
          {
            field: 'region',
            headerName: this.gbl.settings()?.['LBL_REGION'] || 'Region',
            width: 100,
            hide: true,
          },
          {
            field: 'country',
            headerName: this.gbl.settings()?.['LBL_COUNTRY'] || 'Country',
            width: 150,
            hide: true,
          },
          {
            field: 'divn',
            headerName: this.gbl.settings()?.['LBL_DIVISION'] || 'Division',
            width: 150,
            hide: true,
          },
          {
            field: 'dept',
            headerName: this.gbl.settings()?.['LBL_DEPARTMENT'] || 'Department',
            width: 150,
            hide: true,
          },
          {
            field: 'section',
            headerName: this.gbl.settings()?.['LBL_SECTION'] || 'Section',
            width: 150,
            hide: true,
          },
          { field: 'rpt_id', headerName: this.dict.HEADER_REPORTING_ID, width: 150, hide: true },
          {
            field: 'city',
            headerName: this.gbl.settings()?.['LBL_CITY'] || 'City',
            width: 150,
            hide: true,
          },
          {
            field: 'state',
            headerName: this.gbl.settings()?.['LBL_STATE'] || 'State',
            width: 150,
            hide: true,
          },
          {
            field: 'bldg',
            headerName: this.gbl.settings()?.['LBL_BUILDING'] || 'Building',
            width: 150,
            hide: true,
          },
        ],
      },
      {
        headerName: this.dict.HEADER_START,
        children: [
          {
            field: 's_date',
            headerName: this.dict.HEADER_DATE,
            width: 100,
            filter: 'agSetColumnFilter',
            comparator: this.gbl.dateComparator,
          },
          { field: 's_time', headerName: this.dict.HEADER_TIME, width: 100, filter: 'agSetColumnFilter' },
        ],
      },
      ...(isAccess
        ? [
            { field: 'qty_u', headerName: this.dict.HEADER_USED, width: 90, filter: 'agNumberColumnFilter' },
            { field: 'qty_b', headerName: this.dict.HEADER_BORROW, width: 90, filter: 'agNumberColumnFilter' },
            {
              headerName: this.dict.HEADER_UPDATED,
              children: [
                {
                  field: 'u_date',
                  headerName: this.dict.HEADER_DATE,
                  width: 100,
                  filter: 'agSetColumnFilter',
                  comparator: this.gbl.dateComparator,
                },
                { field: 'u_time', headerName: this.dict.HEADER_TIME, width: 100, filter: 'agSetColumnFilter' },
              ],
            },
            { field: 'du', headerName: this.dict.HEADER_HOURS_USED, width: 110, filter: 'agNumberColumnFilter' },
          ]
        : [{ field: 'data', headerName: this.dict.HEADER_DATA, width: 400 }]),
    ];
  });

  constructor() {
    effect(() => {
      this.gbl.statusReload();
      const mode = this.mode();
      const wksn = this.wksn();
      const server = this.server();
      const feature = this.feature();
      const start = this.gbl.statusStartDate();
      const end = this.gbl.statusEndDate();
      untracked(() => this.initProcess(mode, server, feature, start, end, wksn));
    });
  }

  ngOnDestroy() {
    this.activeSub?.unsubscribe();
  }

  onGridReady(event: GridReadyEvent) {
    this.gridApi.set(event.api);
  }

  initProcess(
    mode: 'Access' | 'Denied',
    server: string,
    feature: string,
    start: string,
    end: string,
    wksn: string,
  ) {
    this.activeSub?.unsubscribe();
    this.rowData.set([]);
    if (!wksn || !server || !feature) return;

    this.isLoading.set(true);
    const proc = mode === 'Denied' ? 'r_license_wksn_denial' : 'r_license_wksn_access';
    const sql = `call esms_m.${proc}('${this.gbl.esc(server)}', '${this.gbl.esc(feature)}', '${this.gbl.esc(start)}', '${this.gbl.esc(end)}', '${this.gbl.esc(wksn)}');`;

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
