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
import { FilterBar, FilterToggleGroup } from '@app/shared/filter-bar/filter-bar';
import { Dictionary } from '@app/core/service/dictionary.service';

@Component({
  selector: 'app-asset-info',
  imports: [AgGridAngular, FilterBar],
  templateUrl: './asset-info.html',
  styleUrl: './asset-info.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})

export class AssetInfo {
  public api = inject(ApiService);
  public gbl = inject(Gblfunction);
  public dict = inject(Dictionary);
  private readonly tabId = inject(TAB_ID, { optional: true }) ?? this.gbl.currenttab()?.Id;
  public tabState = computed(() => this.gbl.getTabState(this.tabId));

  public gridApi = signal<GridApi | null>(null);
  public rowData = signal<any[]>([]);
  public loading = signal<boolean>(false);
  public hoursType = signal<'' | 'W'>('W');
  public workingDays = computed(() => (this.tabState().workingDays ? 'N' : 'Y'));
  public readonly filterGroups = computed<FilterToggleGroup[]>(() => [
    {
      options: [
        { label: '24 Hours', active: this.hoursType() === '', onClick: () => this.hoursType.set('') },
        {
          label: `Working Hours Usage ${this.gbl.statusStartTime()} - ${this.gbl.statusEndTime()}`,
          active: this.hoursType() === 'W',
          onClick: () => this.hoursType.set('W'),
        },
      ],
    },
  ]);
  public searchText = computed(() => this.tabState().searchText);
  public rowCount = computed(() => this.rowData().length);

  public software = computed(() => this.gbl.currenttab()?.software);
  public server = computed(() => this.gbl.currenttab()?.server);
  public feature = computed(() => this.gbl.currenttab()?.feature);

  public assetInfo = computed(() => {
    const parts = [
      'Asset Info',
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
        headerName: this.dict.HEADER_S_NO,
        valueGetter: 'node.rowIndex + 1',
        pinned: 'left',
        width: 50,
      },
      {
        field: 'lic',
        headerName: this.dict.HEADER_LICENSE,
        pinned: 'left',
        width: 170,
        hide: true,
        filter: 'agSetColumnFilter',
      },
      {
        field: 'lic_name',
        headerName: this.dict.HEADER_FEATURE,
        pinned: 'left',
        filter: 'agSetColumnFilter',
        width: 170,
      },
      {
        headerName: this.dict.HEADER_ASSET_INFO,
        field: 'asset_info',
        width: 120,
        filter: 'agSetColumnFilter',
      },
      {
        headerName: this.dict.HEADER_VERSION,
        field: 'ver',
        width: 80,
        filter: 'agSetColumnFilter',
      },
      {
        headerName: this.dict.HEADER_ISSUED,
        field: 'qty_i',
        width: 80,
        filter: 'agNumberColumnFilter',
      },
      {
        headerName: this.dict.HEADER_DAY_PEAK,
        children: [
          {
            field: 'qty_dp',
            headerName: this.dict.HEADER_QUANTITY,
            width: 70,
            filter: 'agNumberColumnFilter',
          },
          {
            field: 'p_dp',
            headerName: this.dict.HEADER_PERCENTAGE,
            width: 90,
            cellStyle: { fontSize: '11px' },
            valueFormatter: this.gbl.statusPercentFormatter.bind(this.gbl),
            filter: 'agNumberColumnFilter',
          },
        ],
      },
      {
        headerName: this.dict.HEADER_DAY_AVG,
        children: [
          {
            field: 'qty_da',
            headerName: this.dict.HEADER_QUANTITY,
            width: 70,
            filter: 'agNumberColumnFilter',
          },
          {
            field: 'p_da',
            headerName: this.dict.HEADER_PERCENTAGE,
            width: 90,
            cellStyle: { fontSize: '11px' },
            valueFormatter: this.gbl.statusPercentFormatter.bind(this.gbl),
            filter: 'agNumberColumnFilter',
          },
        ],
      },
      {
        headerName: this.dict.HEADER_DAY_PEAK_MEAN,
        children: [
          {
            field: 'qty_dpm',
            headerName: this.dict.HEADER_QUANTITY,
            width: 70,
            filter: 'agNumberColumnFilter',
          },
          {
            field: 'p_dpm',
            headerName: this.dict.HEADER_PERCENTAGE,
            width: 90,
            cellStyle: { fontSize: '11px' },
            valueFormatter: this.gbl.statusPercentFormatter.bind(this.gbl),
            filter: 'agNumberColumnFilter',
          },
        ],
      },
      {
        headerName: this.dict.HEADER_DAY_AVG_MEAN,
        children: [
          {
            field: 'qty_dam',
            headerName: this.dict.HEADER_QUANTITY,
            width: 70,
            filter: 'agNumberColumnFilter',
          },
          {
            field: 'p_dam',
            headerName: this.dict.HEADER_PERCENTAGE,
            width: 90,
            cellStyle: { fontSize: '11px' },
            valueFormatter: this.gbl.statusPercentFormatter.bind(this.gbl),
            filter: 'agNumberColumnFilter',
          },
        ],
      },
      {
        headerName: this.dict.HEADER_WORK_PEAK,
        children: [
          {
            field: 'qty_wp',
            headerName: this.dict.HEADER_QUANTITY,
            width: 70,
            filter: 'agNumberColumnFilter',
          },
          {
            field: 'p_wp',
            headerName: this.dict.HEADER_PERCENTAGE,
            width: 90,
            cellStyle: { fontSize: '11px' },
            valueFormatter: this.gbl.statusPercentFormatter.bind(this.gbl),
            filter: 'agNumberColumnFilter',
          },
        ],
      },
      {
        headerName: this.dict.HEADER_WORK_AVG,
        children: [
          {
            field: 'qty_wa',
            headerName: this.dict.HEADER_QUANTITY,
            width: 70,
            filter: 'agNumberColumnFilter',
          },
          {
            field: 'p_wa',
            headerName: this.dict.HEADER_PERCENTAGE,
            width: 90,
            cellStyle: { fontSize: '11px' },
            valueFormatter: this.gbl.statusPercentFormatter.bind(this.gbl),
            filter: 'agNumberColumnFilter',
          },
        ],
      },
      {
        headerName: this.dict.HEADER_WORK_PEAK_MEAN,
        children: [
          {
            field: 'qty_wpm',
            headerName: this.dict.HEADER_QUANTITY,
            width: 70,
            filter: 'agNumberColumnFilter',
          },
          {
            field: 'p_wpm',
            headerName: this.dict.HEADER_PERCENTAGE,
            width: 90,
            cellStyle: { fontSize: '11px' },
            valueFormatter: this.gbl.statusPercentFormatter.bind(this.gbl),
            filter: 'agNumberColumnFilter',
          },
        ],
      },
      {
        headerName: this.dict.HEADER_WORK_AVG_MEAN,
        children: [
          {
            field: 'qty_wam',
            headerName: this.dict.HEADER_QUANTITY,
            width: 70,
            filter: 'agNumberColumnFilter',
          },
          {
            field: 'p_wam',
            headerName: this.dict.HEADER_PERCENTAGE,
            width: 90,
            cellStyle: { fontSize: '11px' },
            valueFormatter: this.gbl.statusPercentFormatter.bind(this.gbl),
            filter: 'agNumberColumnFilter',
          },
        ],
      },
      {
        field: 'count_days',
        headerName: this.dict.HEADER_LICENSE_DAYS,
        width: 90,
        filter: 'agNumberColumnFilter',
        cellClass: 'ag-right-aligned-cell',
      },
      {
        field: 'di',
        headerName: this.dict.HEADER_USER,
        width: 50,
        filter: 'agNumberColumnFilter',
        cellClass: 'ag-right-aligned-cell',
      },
      {
        field: 'license_hours',
        headerName: this.dict.HEADER_LICENSE_HOURS,
        width: 106,
        filter: 'agNumberColumnFilter',
        cellClass: 'ag-right-aligned-cell',
      },
      {
        headerName: this.dict.HEADER_TOTAL,
        children: [
          {
            field: 'used_hours',
            headerName: this.dict.HEADER_HOURS,
            width: 91,
            filter: 'agNumberColumnFilter',
            cellClass: 'ag-right-aligned-cell',
          },
          {
            field: 'p_used_hours',
            headerName: this.dict.HEADER_PERCENTAGE,
            width: 105,
            filter: 'agNumberColumnFilter',
            cellClass: 'ag-right-aligned-cell',
            valueFormatter: this.gbl.statusPercentFormatter.bind(this.gbl),
            cellStyle: { fontSize: '11px' },
          },
        ],
      },
      {
        headerName: this.dict.HEADER_DATE,
        children: [
          {
            field: 'issued',
            headerName: this.dict.HEADER_ISSUED,
            width: 91,
            filter: 'agSetColumnFilter',
            comparator: (a: string, b: string) => {
              if (!a) return -1;
              if (!b) return 1;
              return (
                this.gbl.gblCustomNewDate(a).getTime() - this.gbl.gblCustomNewDate(b).getTime()
              );
            },
            filterParams: this.gbl.getDateFilterParams(),
          },
          {
            field: 'expiry',
            headerName: this.dict.HEADER_EXPIRED,
            width: 105,
            filter: 'agSetColumnFilter',
            comparator: (a: string, b: string) => {
              if (!a) return -1;
              if (!b) return 1;
              return (
                this.gbl.gblCustomNewDate(a).getTime() - this.gbl.gblCustomNewDate(b).getTime()
              );
            },
            filterParams: this.gbl.getDateFilterParams(),
          },
        ],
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
      sql: `call esms_m.r_organization_utilization_asset_info('${this.gbl.server()}','${this.gbl.statusStartDate()}','${this.gbl.statusEndDate()}','${this.hoursType()}','${this.workingDays()}')`,
    };

    this.api.httpPost('post_view_call', args).subscribe({
      next: (result: any) => {
        this.rowData.set(result['message']);
        this.loading.set(false);
      },
      error: (err) => {
        this.gbl.handleHttpError('Asset Info Load', err, false);
        this.loading.set(false);
      },
    });
  }

  onGridReady(event: GridReadyEvent) {
    this.gridApi.set(event.api);
  }
}
