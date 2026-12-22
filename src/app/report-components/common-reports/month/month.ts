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
  selector: 'app-month',
  imports: [AgGridAngular, FilterBar],
  templateUrl: './month.html',
  styleUrl: './month.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Month {
  public api = inject(ApiService);
  public gbl = inject(Gblfunction);
  private readonly tabId = inject(TAB_ID, { optional: true }) ?? this.gbl.currenttab()?.Id;
  public tabState = computed(() => this.gbl.getTabState(this.tabId));
  public dict = inject(Dictionary);

  public gridApi = signal<GridApi | null>(null);
  public rowData = signal<any[]>([]);
  public loading = signal<boolean>(false);
  public workingDays = computed(() => this.tabState().workingDays  ? 'N' : 'Y');
  public searchText = computed(() => this.tabState().searchText);
  public rowCount = computed(() => this.rowData().length);

  public software = computed(() => this.gbl.currenttab()?.software);
  public server = computed(() => this.gbl.currenttab()?.server);
  public feature = computed(() => this.gbl.currenttab()?.feature);

  public month = computed(() => {
    const parts = [
      'Month',
      this.software(),
      this.server(),
      this.feature(),
      `${this.gbl.statusStartDate()} To ${this.gbl.statusEndDate()}`,
    ].filter(Boolean);
    return parts.join(', ');
  });

  initProcess() {
    this.loading.set(true);
    const args = {
      sql: `call esms_m.r_organization_month('${this.gbl.server()}','${this.gbl.feature()}','${this.gbl.statusStartDate()}','${this.gbl.statusEndDate()}','${this.gbl.usagePerDay()}','${this.workingDays()}')`,
    };

    this.api.httpPost('post_view_call', args).subscribe({
      next: (result: any) => {
        this.rowData.set(result['message']);
        this.loading.set(false);
      },
      error: (err) => {
        this.gbl.handleHttpError('Month Load', err, false);
        this.loading.set(false);
      },
    });
  }

  onGridReady(event: GridReadyEvent) {
    this.gridApi.set(event.api);
  }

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
        field: 'c_month',
        headerName: this.dict.HEADER_MONTH,
        width: 85,
        filter: 'agSetColumnFilter',
      },
      {
        field: 'qty_i',
        headerName: this.dict.HEADER_ISSUED_MAX,
        width: 90,
        filter: 'agNumberColumnFilter',
      },
      {
        field: 'qty_r',
        headerName: this.dict.HEADER_RESERVED_MAX,
        width: 95,
        filter: 'agNumberColumnFilter',
      },
      {
        field: 'qty_db',
        headerName: this.dict.HEADER_BORROW,
        width: 80,
        filter: 'agNumberColumnFilter',
      },
      {
        headerName: this.dict.HEADER_DAY_PEAK,
        children: [
          {
            field: 'qty_dp',
            headerName: this.dict.HEADER_QUANTITY,
            width: 60,
            filter: 'agNumberColumnFilter',
          },
          {
            field: 'p_dp',
            headerName: this.dict.HEADER_PERCENTAGE,
            width: 70,
            filter: 'agNumberColumnFilter',
            valueFormatter: this.gbl.statusPercentFormatter.bind(this.gbl),
            cellStyle: { fontSize: '11px' },
          },
        ],
      },
      {
        headerName: this.dict.HEADER_WORK_PEAK,
        children: [
          {
            field: 'qty_wp',
            headerName: this.dict.HEADER_QUANTITY,
            width: 60,
            filter: 'agNumberColumnFilter',
          },
          {
            field: 'p_wp',
            headerName: this.dict.HEADER_PERCENTAGE,
            width: 70,
            filter: 'agNumberColumnFilter',
            valueFormatter: this.gbl.statusPercentFormatter.bind(this.gbl),
            cellStyle: { fontSize: '11px' },
          },
        ],
      },
      {
        headerName: `${this.dict.HEADER_LICENSE_HOURS} -${this.gbl.usagePerDay()} Hrs`,
        children: [
          {
            field: 'used_hours',
            headerName: this.dict.HEADER_USED,
            width: 91,
            filter: 'agNumberColumnFilter',
          },
          {
            field: 'license_hours',
            headerName: this.dict.HEADER_AVAILABLE,
            width: 106,
            filter: 'agNumberColumnFilter',
          },
          {
            field: 'p_used_hours',
            headerName: this.dict.HEADER_PERCENTAGE,
            width: 105,
            filter: 'agNumberColumnFilter',
            valueFormatter: this.gbl.statusPercentFormatter.bind(this.gbl),
            cellStyle: { fontSize: '11px' },
          },
        ],
      },
      {
        field: 'di',
        headerName: this.dict.HEADER_USER,
        width: 70,
        filter: 'agNumberColumnFilter',
      },
      {
        field: 'de',
        headerName: this.dict.HEADER_DENIAL_COUNT,
        width: 97,
        filter: 'agNumberColumnFilter',
      },
      {
        field: 'ad',
        headerName: this.dict.HEADER_DENIAL_USERS,
        width: 96,
        filter: 'agNumberColumnFilter',
      },
      {
        field: 'td',
        headerName: this.dict.HEADER_TRUE_DENIAL,
        width: 88,
        filter: 'agNumberColumnFilter',
      },
      {
        field: 'count_days',
        headerName: this.dict.HEADER_DAYS,
        width: 90,
        filter: 'agNumberColumnFilter',
      },
    ];
  });
}
