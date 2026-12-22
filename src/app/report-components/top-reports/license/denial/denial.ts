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
  selector: 'app-license-denial',
  imports: [AgGridAngular, FilterBar],
  templateUrl: './denial.html',
  styleUrl: './denial.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LicenseDenial implements OnDestroy {
  public api = inject(ApiService);
  public gbl = inject(Gblfunction);
  public dict = inject(Dictionary);
  private readonly tabId = inject(TAB_ID, { optional: true }) ?? this.gbl.currenttab()?.Id;
  private activeSub?: Subscription;

  public tabState = computed(() => this.gbl.getTabState(this.tabId));
  public gridApi = signal<GridApi | null>(null);
  public rowData = signal<any[]>([]);
  public isLoading = signal<boolean>(false);
  public selectedRow = signal<any | null>(null);

  public readonly breadcrumb = computed(() => {
    return [
      'Denial',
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
      cellStyle: { color: '#7a0cd4', textDecoration: 'underline', cursor: 'pointer' },
      onCellClicked: (params: any) => {
        if (params.data) this.openSubTab(params.data);
      },
      headerName: this.dict.HEADER_SOFTWARE,
      width: 100,
    },
    { field: 'server', headerName: this.dict.HEADER_SERVER, width: 150 },
    { field: 'location', headerName: this.dict.HEADER_LOCATION, width: 100, hide: true },
    { field: 'lic', headerName: this.dict.HEADER_LICENSE, width: 150, hide: true },
    { field: 'lic_name', headerName: this.dict.HEADER_FEATURE, width: 150 },
    {
      field: 'l_qty_i',
      headerName: this.dict.HEADER_LAST_ISSUED_FULL,
      width: 100,
      filter: 'agNumberColumnFilter',

      valueFormatter: (params: any) => this.gbl.numberWithCommas(params.data?.l_qty_i),
    },
    {
      field: 'di',
      headerName: this.dict.HEADER_USER,
      wrapHeaderText: true,
      width: 120,
      filter: 'agNumberColumnFilter',

      valueFormatter: (params: any) => this.gbl.numberWithCommas(params.data?.di),
    },
    {
      field: 'ad',
      headerName: this.dict.HEADER_DENIAL_USERS,
      wrapHeaderText: true,
      width: 120,
      filter: 'agNumberColumnFilter',

      valueFormatter: (params: any) => this.gbl.numberWithCommas(params.data?.ad),
      hide: true,
    },
    {
      field: 'td',
      headerName: this.dict.HEADER_TRUE_DENIAL,
      wrapHeaderText: true,
      width: 120,
      filter: 'agNumberColumnFilter',

      valueFormatter: (params: any) => this.gbl.numberWithCommas(params.data?.td),
    },
    {
      field: 'dd',
      headerName: this.dict.HEADER_DENIAL_DAYS,
      wrapHeaderText: true,
      width: 120,
      filter: 'agNumberColumnFilter',

      valueFormatter: (params: any) => this.gbl.numberWithCommas(params.data?.dd),
    },
    {
      field: 'expiry',
      headerName: this.dict.HEADER_EXPIRY_DATE,
      width: 100,
      filter: 'agSetColumnFilter',
      comparator: this.gbl.dateComparator,
    },
    {
      field: 'start_date',
      headerName: this.dict.HEADER_ENROLLED_DATE,
      width: 140,
      filter: 'agSetColumnFilter',
      comparator: this.gbl.dateComparator,
      hide: true,
    },
    {
      field: 'last_date',
      headerName: this.dict.HEADER_COLLECTED_DATE,
      width: 140,
      filter: 'agSetColumnFilter',
      comparator: this.gbl.dateComparator,
    },
    { field: 'status', headerName: this.dict.HEADER_STATUS, wrapHeaderText: true, width: 85 },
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

  public reportName = signal<string>('Date')

  openSubTab(row:any) {
    if (!row) return;
    const title = row.lic_name.trim();
    const newTab = {
      Id: Date.now(),
      MenuName: this.reportName() === 'Heatmap'   ? 'License_DenialHeatmap' : 'LicenseOrganization_Denial',
      subMenuName: title,
      MenuIcon: 'assets/images/list-images/sub_denial.png',
      software: row.sw || '',
      server: row.server || '',
      feature: row.lic || row.lic_name || '',
    };
    this.gbl.tabarr.update((tabs) => [newTab, ...tabs]);
    this.gbl.currenttab.set(newTab);
  }

  initProcess(range: string, feature: string) {
    this.activeSub?.unsubscribe();
    this.rowData.set([]);
    this.isLoading.set(true);

    const user = this.gbl.esc(this.gbl.Email_ID());
    const sql = `call esms_m.r_denial_grid('${user}','${this.gbl.esc(range)}','${this.gbl.esc(feature)}');`;

    this.activeSub = this.api.httpPost('post_view_call', { sql }).subscribe({
      next: (res: any) => {
        if (res.status === 'PASS') {
          this.rowData.set(res.message);
        } else {
          this.rowData.set([]);
        }
        this.isLoading.set(false);
      },
      error: (err: any) => {
        console.error('API failed:', err);
        this.rowData.set([]);
        this.isLoading.set(false);
      },
    });
  }
}
