import {
  ChangeDetectionStrategy,
  Component,
  OnDestroy,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';
import { Subscription } from 'rxjs';
import { ColDef, ColGroupDef, GridApi, GridReadyEvent } from 'ag-grid-community';
import { AgGridAngular } from 'ag-grid-angular';
import { ApiService } from '@app/core/service/api.service';
import { Gblfunction, TAB_ID } from '@app/core/service/gblfunction.service';
import { FilterBar } from '@app/shared/filter-bar/filter-bar';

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
  private readonly tabId = inject(TAB_ID, { optional: true }) ?? this.gbl.currenttab()?.Id;
  public tabState = computed(() => this.gbl.getTabState(this.tabId));
  private activeSub?: Subscription;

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
      'Month',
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
        headerName: 'S.No',
        valueGetter: 'node.rowIndex + 1',
        pinned: 'left',
        width: 55,
        filter: false,
      },
      {
        field: 'date',
        headerName: 'Month',
        pinned: 'left',
        width: 95,
      },
      {
        field: 'max_qty_i',
        headerName: 'Issued Max',
        width: 95,
      },
      {
        field: 'qty_r',
        headerName: 'Reserved Max',
        width: 105,
      },
      { field: 'qty_db', headerName: 'Borrow', width: 80 },
      {
        headerName: `License Hours - ${this.gbl.usagePerDay()} Hrs`,
        children: [
          {
            field: 'tot_du_q',
            headerName: 'Used',
            width: 105,
          },
          {
            field: 'tlh_24',
            headerName: 'Available',
            width: 90,
          },
          {
            headerName: '%',
            width: 90,
            cellStyle: { fontSize: '11px' },
            filter: 'agNumberColumnFilter',
          },
        ],
      },
      {
        field: 'di',
        headerName: 'User',
        width: 85,
      },
      { field: 'de', headerName: 'Denial Count', width: 95 },
      { field: 'ad', headerName: 'Denial Users', width: 95 },
      { field: 'td', headerName: 'True Denial', width: 95 },
      {
        field: 'days',
        headerName: 'Days',
        width: 80,
      },
      {
        field: 'dp_days',
        headerName: '100% Days',
        width: 90,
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

  ngOnDestroy(): void {
    this.activeSub?.unsubscribe();
    this.gridApi()?.destroy();
  }

  initProcess() {
    const args = {
      sql: `call esms_m.r_organization_month('${this.gbl.server()}','${this.gbl.feature()}','${this.gbl.statusStartDate()}','${this.gbl.statusEndDate()}','${this.gbl.usagePerDay()}','${this.workingDays()}')`,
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
}
