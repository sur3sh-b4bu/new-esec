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
  selector: 'app-computer',
  imports: [AgGridAngular, FilterBar],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './computer.html',
  styleUrl: './computer.css',
})
export class Computer implements OnDestroy {
  public api = inject(ApiService);
  public gbl = inject(Gblfunction);
  public dict = inject(Dictionary);
  private readonly tabId = inject(TAB_ID, { optional: true }) ?? this.gbl.currenttab()?.Id;
  private activeSub?: Subscription;

  public tabState = computed(() => this.gbl.getTabState(this.tabId));
  public gridApi = signal<GridApi | null>(null);
  public rowData = signal<any[]>([]);
  public isLoading = signal<boolean>(false);

  public readonly breadcrumb = computed(() => 'Computer');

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
    { field: 'server', headerName: this.dict.HEADER_SERVER, width: 150 },
    { field: 'lic', headerName: this.dict.HEADER_LICENSE, width: 150, hide: true },
    { field: 'lic_name', headerName: this.dict.HEADER_FEATURE, width: 150 },
    { field: 'wksn', headerName: this.dict.HEADER_COMPUTER, width: 140 },
    {
      field: 'access',
      headerName: this.dict.HEADER_ACCESS,
      width: 90,
      filter: 'agNumberColumnFilter',
      cellStyle: (params: any) =>
        Number(params.value) > 0
          ? { color: '#7a0cd4', textDecoration: 'underline', cursor: 'pointer' }
          : null,
      onCellClicked: (params: any) => {
        if (Number(params.value) > 0) this.openDetail(params.data, 'Access');
      },
    },
    {
      headerName: this.dict.HEADER_ACCESS,
      children: [
        {
          field: 'access_date',
          headerName: this.dict.HEADER_DATE,
          width: 110,
          filter: 'agSetColumnFilter',
          comparator: this.gbl.dateComparator,
        },
        {
          field: 'access_time',
          headerName: this.dict.HEADER_TIME,
          width: 110,
          filter: 'agSetColumnFilter',
        },
      ],
    },
    {
      field: 'denial',
      headerName: this.dict.HEADER_DENIAL,
      width: 90,
      filter: 'agNumberColumnFilter',
      cellStyle: (params: any) =>
        Number(params.value) > 0
          ? { color: '#7a0cd4', textDecoration: 'underline', cursor: 'pointer' }
          : null,
      onCellClicked: (params: any) => {
        if (Number(params.value) > 0) this.openDetail(params.data, 'Denied');
      },
    },
    {
      headerName: this.dict.HEADER_DENIAL,
      children: [
        {
          field: 'denial_date',
          headerName: this.dict.HEADER_DATE,
          width: 110,
          filter: 'agSetColumnFilter',
          comparator: this.gbl.dateComparator,
        },
        {
          field: 'denial_time',
          headerName: this.dict.HEADER_TIME,
          width: 110,
          filter: 'agSetColumnFilter',
        },
      ],
    },
  ]);

  constructor() {
    effect(() => {
      this.gbl.statusReload();
      untracked(() => this.loadInit());
    });
  }

  ngOnDestroy() {
    this.activeSub?.unsubscribe();
  }

  onGridReady(event: GridReadyEvent) {
    this.gridApi.set(event.api);
  }

  openDetail(row: any, mode: 'Access' | 'Denied') {
    const wksn = String(row?.wksn || '').trim();
    if (!wksn) return;
    const newTab = {
      Id: Date.now(),
      MenuName: 'License_ComputerDetail',
      subMenuName: wksn,
      MenuIcon: 'assets/images/list-images/sub_organization.png',
      software: row.sw || '',
      server: row.server || '',
      feature: row.lic || row.lic_name || '',
      scope: mode,
    };
    this.gbl.tabarr.update((tabs) => [newTab, ...tabs]);
    this.gbl.currenttab.set(newTab);
  }

  loadInit() {
    this.activeSub?.unsubscribe();
    this.rowData.set([]);
    this.isLoading.set(true);

    const user = this.gbl.esc(this.gbl.Email_ID());
    const sql = `call esms_m.r_license_wksn('${user}');`;

    this.activeSub = this.api.httpPost('post_view_call', { sql }).subscribe({
      next: (res: any) => {
        const rows = res.message;
        this.rowData.set(
          rows.map((r: any) => ({
            ...r,
            access: Number(r?.access) || 0,
            denial: Number(r?.denial) || 0,
          })),
        );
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
