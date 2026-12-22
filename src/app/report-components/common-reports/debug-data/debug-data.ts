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
  selector: 'app-debug-data',
  imports: [AgGridAngular, FilterBar],
  templateUrl: './debug-data.html',
  styleUrl: './debug-data.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DebugData {
  public api = inject(ApiService);
  public gbl = inject(Gblfunction);
  public dict = inject(Dictionary);

  private readonly tabId = inject(TAB_ID, { optional: true }) ?? this.gbl.currenttab()?.Id;
  public tabState = computed(() => this.gbl.getTabState(this.tabId));

  public gridApi = signal<GridApi | null>(null);
  public rowData = signal<any[]>([]);
  public loading = signal<boolean>(false);
  public workingDays = computed(() => this.tabState().workingDays);
  public searchText = computed(() => this.tabState().searchText);
  public rowCount = computed(() => this.rowData().length);

  public software = computed(() => this.gbl.currenttab()?.software);
  public server = computed(() => this.gbl.currenttab()?.server);
  public feature = computed(() => this.gbl.currenttab()?.feature);

  public debugdata = computed(() => {
    const parts = [
      'Debug Data',
      this.software(),
      this.server(),
      this.feature(),
      `${this.gbl.statusStartDate()} To ${this.gbl.statusEndDate()}`,
    ].filter(Boolean);
    return parts.join(', ');
  });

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
        field: 'type',
        headerName: this.dict.HEADER_LIC_TYPE,
        width: 51,
      },
      {
        groupId: 'user',
        headerName: this.dict.HEADER_USER,
        children: [
          {
            field: 'user_id',
            headerName: this.dict.HEADER_USERID,
            width: 154,
          },
          {
            field: 'user_name',
            headerName: this.dict.HEADER_USERNAME,
            width: 204,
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
        ],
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
        field: 'wksn',
        headerName: this.dict.HEADER_COMPUTER,
        width: 114,
      },
      {
        field: 'c_date',
        headerName: this.dict.HEADER_CURRENT_DATE,
        width: 96,
        filter: 'agSetColumnFilter',
        comparator: (a: any, b: any) => {
          if (!a) return -1;
          if (!b) return 1;
          return this.gbl.gblCustomNewDate(a).getTime() - this.gbl.gblCustomNewDate(b).getTime();
        },
      },
      {
        field: 'c_time',
        headerName: this.dict.HEADER_CURRENT_TIME,
        width: 98,
      },
      {
        field: 'code1',
        headerName: 'Denial Code 1',
        width: 103,
        filter: 'agNumberColumnFilter',
        cellClass: 'ag-right-aligned-cell',
      },
      {
        field: 'code2',
        headerName: 'Denial Code 2',
        width: 103,
        filter: 'agNumberColumnFilter',
        cellClass: 'ag-right-aligned-cell',
      },
      {
        field: 'info',
        headerName: 'Info',
        width: 379,
      },
    ];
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
    const args = {
      sql: `call esms_m.r_organization_debug_data('${this.gbl.server()}','${this.gbl.feature()}','${this.gbl.statusStartDate()}','${this.gbl.statusEndDate()}')`,
    };

    this.api.httpPost('post_view_call', args).subscribe({
      next: (result: any) => {
        this.rowData.set(result['message']);
        this.loading.set(false);
      },
      error: (err) => {
        this.gbl.handleHttpError('Debug Data Load', err, false);
        this.loading.set(false);
      },
    });
  }

  onGridReady(event: GridReadyEvent) {
    this.gridApi.set(event.api);
  }
}
