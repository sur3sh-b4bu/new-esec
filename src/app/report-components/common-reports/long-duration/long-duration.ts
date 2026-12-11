import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';
import { ColDef, ColGroupDef, GridApi, GridReadyEvent } from 'ag-grid-community';
import { AgGridAngular } from 'ag-grid-angular';
import { ApiService } from '@app/core/service/api.service';
import { Gblfunction, TAB_ID } from '@app/core/service/gblfunction.service';
import { FilterBar } from '@app/shared/filter-bar/filter-bar';
import { Dictionary } from '@app/core/service/dictionary.service';

@Component({
  selector: 'app-long-duration',
  standalone: true,
  imports: [AgGridAngular, FilterBar],
  templateUrl: './long-duration.html',
  styleUrl: './long-duration.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LongDuration {
  public api = inject(ApiService);
  public gbl = inject(Gblfunction);
  private readonly tabId = inject(TAB_ID, { optional: true }) ?? this.gbl.currenttab()?.Id;
  public tabState = computed(() => this.gbl.getTabState(this.tabId));
  public dict = inject(Dictionary);

  public gridApi = signal<GridApi | null>(null);
  public rowData = signal<any[]>([]);
  public workingDays = computed(() => this.tabState().workingDays);
  public searchText = computed(() => this.tabState().searchText);
  public rowCount = computed(() => this.rowData().length);

  public software = computed(() => this.gbl.currenttab()?.software);
  public server = computed(() => this.gbl.currenttab()?.server);
  public feature = computed(() => this.gbl.currenttab()?.feature);

  public month = computed(() => {
    const parts = [
      'Long Duration',
      this.software(),
      this.server(),
      this.feature(),
      `${this.gbl.statusStartDate()} To ${this.gbl.statusEndDate()}`,
      this.gbl.longDuration(),
    ].filter(Boolean);
    return parts.join(', ');
  });

  constructor() {
    effect(() => {
      this.initProcess();
    });

    effect(() => {
      const api = this.gridApi();
      const search = this.searchText();
      if (api && api.getGridOption('quickFilterText') !== search) {
        api.setGridOption('quickFilterText', search);
      }
    });
  }

  initProcess() {
    const args = {
      sql: `call esms_m.r_organization_users_checkout_list_duration('${this.gbl.server()}','${this.gbl.feature()}','${this.gbl.statusStartDate()}','${this.gbl.statusEndDate()}','${this.gbl.longDuration()}')`,
    };

    this.api.httpPost('post_view_call', args).subscribe({
      next: (result: any) => {
        this.rowData.set(result['message']);
      },
      error: (err) => {
        this.gbl.handleHttpError('Month Load', err, false);
      },
    });
  }

  onGridReady(event: GridReadyEvent) {
    this.gridApi.set(event.api);
  }

  public colDefs = computed<(ColDef | ColGroupDef)[]>(() => {
    return [
      {
        headerName: this.dict.HEADER_SERIALNO,
        valueGetter: 'node.rowIndex + 1',
        width: 65,
        pinned: 'left',
        filter: false,
      },
      {
        groupId: 'user',
        headerName: this.dict.HEADER_USER,
        children: [
          {
            field: 'user_id',
            headerName: this.dict.HEADER_USERID,
            width: 64,
            filter: 'agNumberColumnFilter',
            cellClass: 'ag-right-aligned-cell',
          },
          {
            field: 'user_name',
            headerName: this.dict.HEADER_USERNAME,
            width: 214,
          },
        ],
      },
      {
        field: 'region',
        headerName: this.gbl.settings()?.['LBL_REGION'] || 'Region',
        width: 64,
      },
      {
        field: 'country',
        headerName: this.gbl.settings()?.['LBL_COUNTRY'] || 'Country',
        width: 69,
      },
      {
        field: 'divn',
        headerName: this.gbl.settings()?.['LBL_DIVISION'] || 'Division',
        width: 74,
      },
      {
        field: 'dept',
        headerName: this.gbl.settings()?.['LBL_DEPARTMENT'] || 'Department',
        width: 90,
      },
      {
        field: 'section',
        headerName: this.gbl.settings()?.['LBL_SECTION'] || 'Section',
        width: 67,
      },
      {
        field: 'rpt_id',
        headerName: this.dict.HEADER_REPORTING_ID,
        width: 94,
        filter: 'agNumberColumnFilter',
        cellClass: 'ag-right-aligned-cell',
      },
      {
        field: 'city',
        headerName: this.gbl.settings()?.['LBL_CITY'] || 'City',
        width: 50,
      },
      {
        field: 'state',
        headerName: this.gbl.settings()?.['LBL_STATE'] || 'State',
        width: 53,
      },
      {
        field: 'bldg',
        headerName: this.gbl.settings()?.['LBL_BUILDING'] || 'Building',
        width: 71,
      },
      {
        field: 'wksn',
        headerName: this.dict.HEADER_COMPUTER,
        width: 114,
      },
      {
        field: 'asset_info',
        headerName: this.dict.HEADER_ASSET_INFO,
        width: 82,
      },
      {
        field: 'g_type',
        headerName: this.dict.HEADER_GROUP_TYPE,
        width: 90,
      },
      {
        field: 'g_name',
        headerName: this.dict.HEADER_GROUP_NAME,
        width: 96,
      },
      {
        field: 'ver',
        headerName: this.dict.HEADER_VERSION,
        width: 67,
      },
      {
        field: 'lic_type',
        headerName: this.dict.HEADER_LIC_TYPE,
        width: 66,
      },
      {
        field: 'qty_u',
        headerName: 'Qty Used',
        width: 76,
        filter: 'agNumberColumnFilter',
        cellClass: 'ag-right-aligned-cell',
      },
      {
        field: 'qty_b',
        headerName: 'Qty Borrowed',
        width: 103,
        filter: 'agNumberColumnFilter',
        cellClass: 'ag-right-aligned-cell',
      },
      {
        headerName: this.dict.HEADER_START,
        children: [
          {
            field: 's_date',
            headerName: this.dict.HEADER_DATE,
            width: 85,
            filter: 'agSetColumnFilter',
            comparator: (a: any, b: any) => {
              if (!a) return -1;
              if (!b) return 1;
              return (
                this.gbl.gblCustomNewDate(a).getTime() - this.gbl.gblCustomNewDate(b).getTime()
              );
            },
          },
          {
            field: 's_time',
            headerName: this.dict.HEADER_TIME,
            width: 70,
          },
        ],
      },
      {
        field: 'u_date',
        headerName: this.dict.HEADER_USED_DATE,
        width: 85,
        filter: 'agSetColumnFilter',
        comparator: (a: any, b: any) => {
          if (!a) return -1;
          if (!b) return 1;
          return this.gbl.gblCustomNewDate(a).getTime() - this.gbl.gblCustomNewDate(b).getTime();
        },
      },
      {
        field: 'u_time',
        headerName: this.dict.HEADER_UPDATED_TIME,
        width: 103,
      },
      {
        field: 'du',
        headerName: this.dict.HEADER_HOURS_USED,
        width: 91,
        filter: 'agNumberColumnFilter',
        cellClass: 'ag-right-aligned-cell',
        valueFormatter: (p: any) =>
          p.value != null && p.value !== '' && !isNaN(Number(p.value))
            ? Number(p.value).toFixed(2)
            : '',
      },
    ];
  });
}
