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
  selector: 'app-license-borrow',
  imports: [AgGridAngular, FilterBar],
  templateUrl: './borrow.html',
  styleUrl: './borrow.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LicenseBorrow implements OnDestroy {
  public api = inject(ApiService);
  public gbl = inject(Gblfunction);
  public dict = inject(Dictionary);
  private readonly tabId = inject(TAB_ID, { optional: true }) ?? this.gbl.currenttab()?.Id;
  private activeSub?: Subscription;

  public tabState = computed(() => this.gbl.getTabState(this.tabId));
  public gridApi = signal<GridApi | null>(null);
  public rowData = signal<any[]>([]);
  public isLoading = signal<boolean>(false);

  public readonly breadcrumb = computed(() => {
    return [
      'Borrow',
      `${this.gbl.fmtDate(this.gbl.statusStartDate())} To ${this.gbl.fmtDate(this.gbl.statusEndDate())}`,
    ]
      .filter(Boolean)
      .join(', ');
  });

  public readonly filteredRowData = computed(() => {
    const rows = this.rowData();
    const state = this.tabState();
    const search = state.searchText?.trim().toLowerCase();

    let out = rows;
    if (out.length && 'status' in out[0]) {
      const showActive = state.active;
      const showInactive = state.inactive;
      if (!(showActive && showInactive)) {
        out = out.filter((r) => {
          const s = String(r?.status ?? '').toLowerCase();
          return (showActive && s === 'installed') || (showInactive && s === 'uninstalled');
        });
      }
    }

    if (!search) return out;
    return out.filter((item) =>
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
    {
      field: 'sw',
      headerName: this.dict.HEADER_SOFTWARE,
      width: 100,
      cellStyle: { color: '#7a0cd4', textDecoration: 'underline', cursor: 'pointer' },
      onCellClicked: (params: any) => {
        if (params.data) this.openBorrowDetail(params.data);
      },
    },
    { field: 'server', headerName: this.dict.HEADER_SERVER, width: 150 },
    { field: 'location', headerName: this.dict.HEADER_LOCATION, width: 100, hide: true },
    { field: 'lic', headerName: this.dict.HEADER_LICENSE, width: 150, hide: true },
    { field: 'lic_name', headerName: this.dict.HEADER_FEATURE, width: 200 },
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
      field: 'count',
      headerName: this.dict.HEADER_COUNT,
      width: 100,
      filter: 'agNumberColumnFilter',
    },
    { field: 'status', headerName: this.dict.HEADER_STATUS, width: 110 },
  ]);

  constructor() {
    effect(() => {
      this.gbl.statusReload();
      const state = this.tabState();
      const range = state.range || 'YTD';
      const feature = state.feature || 'All';
      untracked(() => this.initProcess(range, feature));
    });
  }

  ngOnDestroy() {
    this.activeSub?.unsubscribe();
  }

  onGridReady(event: GridReadyEvent) {
    this.gridApi.set(event.api);
  }

  openBorrowDetail(row: any) {
    const userId = String(row?.user_id || '').trim();
    if (!userId) return;
    const newTab = {
      Id: Date.now(),
      MenuName: 'License_BorrowDetail',
      subMenuName: userId,
      MenuIcon: 'assets/images/list-images/sub_organization.png',
      software: row.sw,
      server: row.server,
      feature: row.lic,
    };
    this.gbl.tabarr.update((tabs) => [newTab, ...tabs]);
    this.gbl.currenttab.set(newTab);
  }

  initProcess(range: string, feature: string) {
    this.activeSub?.unsubscribe();
    this.rowData.set([]);
    this.isLoading.set(true);

    const user = this.gbl.esc(this.gbl.Email_ID());
    const sql = `call esms_m.r_borrow_grid('${user}','${this.gbl.esc(range)}','${this.gbl.esc(feature)}')`;

    this.activeSub = this.api.httpPost('post_view_call', { sql }).subscribe({
      next: (res: any) => {
        const rows = res.message;
        this.rowData.set(rows.map((r: any) => ({ ...r, count: Number(r?.count) || 0 })));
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
