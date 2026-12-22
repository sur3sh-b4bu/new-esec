import { Component, computed, inject, signal } from '@angular/core';
import { AgGridAngular } from 'ag-grid-angular';
import { ColDef, ColGroupDef, GridApi, GridReadyEvent } from 'ag-grid-community';
import { ApiService } from '@app/core/service/api.service';
import { Dictionary } from '@app/core/service/dictionary.service';
import { Gblfunction, TAB_ID } from '@app/core/service/gblfunction.service';
import { FilterBar } from '@app/shared/filter-bar/filter-bar';

@Component({
  selector: 'app-license-debug-data',
  imports: [AgGridAngular, FilterBar],
  templateUrl: './debug-data.html',
  styleUrl: './debug-data.css',
})

export class LicenseDebugData {
  public gbl = inject(Gblfunction);
  private api = inject(ApiService);
  private dict = inject(Dictionary);
  private readonly tabId = inject(TAB_ID, { optional: true }) ?? this.gbl.currenttab()?.Id;

  public rowData = signal<any[]>([]);
  public isLoading = signal<boolean>(false);
  private gridApiLeft!: GridApi;

  public showRightGrid = signal<boolean>(false);
  public rightRowData = signal<any[]>([]);
  public rightLoading = signal<boolean>(false);
  public rightSearch = signal<string>('');
  public rightBreadcrumb = signal<string>('');
  private gridApiRight?: GridApi;

  public tabState = computed(() => this.gbl.getTabState(this.tabId));

  public filteredRowData = computed(() => {
    const rows = this.rowData();
    const search = this.tabState().searchText?.trim().toLowerCase();
    if (!search) return rows;
    return rows.filter((item) =>
      Object.values(item).some(
        (val) => val !== null && val !== undefined && String(val).toLowerCase().includes(search),
      ),
    );
  });

  public filteredRightRowData = computed(() => {
    const rows = this.rightRowData();
    const search = this.rightSearch().trim().toLowerCase();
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
    { field: 'sw_name', headerName: this.dict.HEADER_SOFTWARE, width: 100 },
    { field: 'server', headerName: this.dict.HEADER_SERVER, width: 190 },
    { field: 'location', headerName: this.dict.HEADER_LOCATION, width: 100, hide: true },
    {
      field: 'lic',
      headerName: this.dict.HEADER_LICENSE,
      width: 230,
      cellStyle: { color: '#7a0cd4', textDecoration: 'underline', cursor: 'pointer' },
      onCellClicked: (params: any) => {
        if (params.data) this.loadRightGrid(params.data);
      },
    },
  ]);

  public readonly rightColDefs = computed<(ColDef | ColGroupDef)[]>(() => [
    {
      headerName: this.dict.HEADER_SERIALNO,
      valueGetter: 'node.rowIndex + 1',
      width: 60,
      pinned: 'left',
      filter: false,
    },
    { field: 'type', headerName: this.dict.HEADER_TYPE, width: 100 },
    {
      groupId: 'user',
      headerName: this.dict.HEADER_USER,
      children: [
        { field: 'user_id', headerName: this.dict.HEADER_USERID, width: 100 },
        { field: 'user_name', headerName: this.dict.HEADER_USERNAME, width: 130, hide: true },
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
      groupId: 'groupid',
      headerName: 'Group',
      children: [
        { field: 'g_type', headerName: this.dict.HEADER_GROUPTYPE, width: 150, hide: true },
        { field: 'g_name', headerName: this.dict.HEADER_GROUPNAME, width: 150, hide: true },
      ],
    },
    { field: 'wksn', headerName: this.dict.HEADER_COMPUTER, width: 150 },
    {
      groupId: 'access',
      headerName: 'Access',
      children: [
        {
          field: 'c_date',
          headerName: this.dict.HEADER_DATE,
          width: 100,
          filter: 'agSetColumnFilter',
          comparator: this.gbl.dateComparator,
        },
        { field: 'c_time', headerName: this.dict.HEADER_TIME, width: 100 },
      ],
    },
    { field: 'code1', headerName: 'Code 1', width: 150 },
    { field: 'code2', headerName: 'Code 2', width: 150 },
    { field: 'info', headerName: 'Info', width: 300 },
  ]);

  constructor() {
    this.loadGrid();
  }

  public onGridReady(params: GridReadyEvent) {
    this.gridApiLeft = params.api;
  }

  public onRightGridReady(params: GridReadyEvent) {
    this.gridApiRight = params.api;
  }

  public loadGrid() {
    this.isLoading.set(true);
    this.showRightGrid.set(false);
    this.rightRowData.set([]);

    const sql = 'call esms_m.r_license_debug_data();';
    this.api.httpPost('post_view_call', { sql }).subscribe({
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

  public loadRightGrid(row: any) {
    this.showRightGrid.set(true);
    this.rightLoading.set(true);
    this.rightRowData.set([]);
    this.rightSearch.set('');

    const sDate = this.gbl.statusStartDate();
    const eDate = this.gbl.statusEndDate();
    const sql = `call esms_m.r_license_debug_data_1('${this.gbl.esc(row.server)}','${this.gbl.esc(row.lic)}','${this.gbl.esc(sDate)}','${this.gbl.esc(eDate)}');`;

    this.rightBreadcrumb.set(
      `${row.server}, ${row.lic}, ${this.gbl.fmtDate(sDate)} To ${this.gbl.fmtDate(eDate)}`,
    );

    this.api.httpPost('post_view_call', { sql }).subscribe({
      next: (res: any) => {
        if (res.status === 'PASS') {
          this.rightRowData.set(res.message);
        } else {
          this.rightRowData.set([]);
        }
        this.rightLoading.set(false);
      },
      error: (err: any) => {
        console.error('API failed:', err);
        this.rightRowData.set([]);
        this.rightLoading.set(false);
      },
    });
  }

  public onRightSearchChange(event: Event) {
    this.rightSearch.set((event.target as HTMLInputElement).value);
  }
}
