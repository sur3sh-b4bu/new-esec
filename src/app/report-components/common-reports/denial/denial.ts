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
  selector: 'app-denial',
  imports: [AgGridAngular, FilterBar],
  templateUrl: './denial.html',
  styleUrl: './denial.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Denial {
  public api = inject(ApiService);
  public gbl = inject(Gblfunction);
  private readonly tabId = inject(TAB_ID, { optional: true }) ?? this.gbl.currenttab()?.Id;
  public tabState = computed(() => this.gbl.getTabState(this.tabId));
  public dict = inject(Dictionary);

  public gridApi = signal<GridApi | null>(null);
  public rowData = signal<any[]>([]);
  public loading = signal<boolean>(false);
  public searchText = computed(() => this.tabState().searchText);
  public rowCount = computed(() => this.rowData().length);

  public software = computed(() => this.gbl.currenttab()?.software);
  public server = computed(() => this.gbl.currenttab()?.server);
  public feature = computed(() => this.gbl.currenttab()?.feature);

  public month = computed(() => {
    const parts = [
      this.server() ? 'Date' : 'Denial', 
      this.software(),
      this.server(),
      this.feature(),
      `${this.gbl.statusStartDate()} To ${this.gbl.statusEndDate()}`,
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
    this.loading.set(true);
    const server = this.server() || this.gbl.server();
    const feature = this.feature() || this.gbl.feature();
    const args = {
      sql: `call esms_m.r_organization_users_denial_users('${server}','${feature}','${this.gbl.statusStartDate()}','${this.gbl.statusEndDate()}')`,
    };

    this.api.httpPost('post_view_call', args).subscribe({
      next: (result: any) => {
        this.rowData.set(result['message']);
        this.loading.set(false);
      },
      error: (err) => {
        this.gbl.handleHttpError('Denial Load', err, false);
        this.loading.set(false);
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
            width: 200,
            filter: 'agSetColumnFilter',
          },
          {
            field: 'user_name',
            headerName: this.dict.HEADER_USERNAME,
            width: 200,
            filter: 'agSetColumnFilter',
          },
          {
            field: 'region',
            headerName: this.gbl.settings()?.['LBL_REGION'] || 'Region',
            width: 200,
            filter: 'agSetColumnFilter',
          },
          {
            field: 'country',
            headerName: this.gbl.settings()?.['LBL_COUNTRY'] || 'Country',
            width: 200,
            filter: 'agSetColumnFilter',
          },
          {
            field: 'divn',
            headerName: this.gbl.settings()?.['LBL_DIVISION'] || 'Division',
            width: 200,
            filter: 'agSetColumnFilter',
          },
          {
            field: 'dept',
            headerName: this.gbl.settings()?.['LBL_DEPARTMENT'] || 'Department',
            width: 200,
            filter: 'agSetColumnFilter',
          },
          {
            field: 'section',
            headerName: this.gbl.settings()?.['LBL_SECTION'] || 'Section',
            width: 200,
            filter: 'agSetColumnFilter',
          },
          {
            field: 'rpt_id',
            headerName: this.dict.HEADER_REPORTING_ID,
            width: 200,
            filter: 'agSetColumnFilter',
            cellClass: 'ag-right-aligned-cell',
          },
          {
            field: 'city',
            headerName: this.gbl.settings()?.['LBL_CITY'] || 'City',
            width: 200,
            filter: 'agSetColumnFilter',
          },
          {
            field: 'state',
            headerName: this.gbl.settings()?.['LBL_STATE'] || 'State',
            width: 200,
            filter: 'agSetColumnFilter',
          },
          {
            field: 'bldg',
            headerName: this.gbl.settings()?.['LBL_BUILDING'] || 'Building',
            width: 200,
            filter: 'agSetColumnFilter',
          },
        ],
      },
      {
        field: 'wksn',
        headerName: this.dict.HEADER_COMPUTER,
        width: 114,
        filter: 'agSetColumnFilter',
      },
      {
        headerName: this.dict.HEADER_GROUP,
        children: [
          {
            field: 'g_type',
            headerName: this.dict.HEADER_GROUPTYPE,
            width: 90,
            filter: 'agSetColumnFilter',
          },
          {
            field: 'g_name',
            headerName: this.dict.HEADER_GROUPNAME,
            width: 96,
            filter: 'agSetColumnFilter',
          },
        ],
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
            filter: 'agSetColumnFilter',
          },
        ],
      },
      {
        field: 'true_de',
        headerName: this.dict.HEADER_TRUE_DENIAL,
        width: 91,
        filter: 'agNumberColumnFilter',
        cellClass: 'ag-right-aligned-cell',
      },
      {
        headerName: this.dict.HEADER_DENIAL_CODE,
        children: [
          {
            field: 'denial_major_code',
            headerName: this.dict.HEADER_MAJOR,
            width: 91,
            filter: 'agNumberColumnFilter',
            cellClass: 'ag-right-aligned-cell',
          },
          {
            field: 'denial_full_code',
            headerName: this.dict.HEADER_FULL,
            width: 91,
            filter: 'agNumberColumnFilter',
            cellClass: 'ag-right-aligned-cell',
          },
        ],
      },
      {
        field: 'data',
        headerName: this.dict.HEADER_REASON,
        width: 550,
        filter: 'agNumberColumnFilter',
        cellClass: 'ag-right-aligned-cell',
      },
    ];
  });
}
