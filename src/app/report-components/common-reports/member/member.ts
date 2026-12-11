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
import { Dictionary } from '@app/core/service/dictionary.service';
import { FilterBar } from '@app/shared/filter-bar/filter-bar';

@Component({
  selector: 'app-member',
  standalone: true,
  imports: [AgGridAngular, FilterBar],
  templateUrl: './member.html',
  styleUrl: './member.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})

export class Member {
  public api = inject(ApiService);
  public gbl = inject(Gblfunction);
  public dict = inject(Dictionary);
  private readonly tabId = inject(TAB_ID, { optional: true }) ?? this.gbl.currenttab()?.Id;
  public tabState = computed(() => this.gbl.getTabState(this.tabId));

  public gridApi = signal<GridApi | null>(null);
  public rowData = signal<any[]>([]);
  public searchText = computed(() => this.tabState().searchText);
  public rowCount = computed(() => this.rowData().length);

  public software = computed(() => this.gbl.currenttab()?.software);
  public server = computed(() => this.gbl.currenttab()?.server);
  public feature = computed(() => this.gbl.currenttab()?.feature);
  public groupType = computed(() => this.gbl.currenttab()?.groupType);
  public groupName = computed(() => this.gbl.currenttab()?.groupName);

  public loading = signal(false);

  public memberBreadcrumb = computed(() => {
    const tab = this.gbl.currenttab();
    return [
      tab?.subMenuName || this.gbl.selectedCoFilter(),
      tab?.software || this.gbl.software(),
      tab?.server || this.gbl.server(),
      tab?.feature || this.gbl.feature(),
      `${this.gbl.statusStartDate()} To ${this.gbl.statusEndDate()}`,
    ]
      .filter(Boolean)
      .join(', ');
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
    const server = this.server();
    const license = this.feature();
    const groupType = this.groupType();
    const groupName = this.groupName();
    if (!server || !license || !groupType || !groupName) {
      this.rowData.set([]);
      return;
    }

    this.loading.set(true);
    const args = {
      sql: `call esms_m.r_group_member_usage('${this.gbl.esc(server)}','${this.gbl.esc(license)}','${this.gbl.esc(groupType)}','${this.gbl.esc(groupName)}','${this.gbl.esc(this.gbl.statusStartDate())}','${this.gbl.esc(this.gbl.statusEndDate())}','${this.gbl.esc(String(this.gbl.usagePerDay()))}')`,
    };

    this.api.httpPost('post_view_call', args).subscribe({
      next: (res: any) => {
        const data = Array.isArray(res?.['message']) ? res['message'] : [];
        this.processData(data);
        this.loading.set(false);
      },
      error: (err: any) => {
        this.gbl.handleHttpError('Member Load', err, false);
        this.rowData.set([]);
        this.loading.set(false);
      },
    });
  }

  public processData(lcldata: any[]) {
    if (!lcldata || lcldata.length === 0) {
      this.rowData.set([]);
      return;
    }

    lcldata.forEach((item) => {
      item.du = Number(item.du) || 0;
      item.p_du = Number(item.p_du) || 0;
      item.qty_b = Number(item.qty_b) || 0;
    });

    this.rowData.set(lcldata);
  }

  public colDefs = computed<Array<ColDef | ColGroupDef>>(() => {
    return [
      {
        headerName: this.dict.HEADER_SERIALNO,
        valueGetter: 'node.rowIndex + 1',
        width: 60,
        lockPosition: 'left',
        menuTabs: [],
        filter: false,
        pinned: 'left',
      },
      {
        field: 'date',
        headerName: this.dict.HEADER_DATE,
        width: 150,
        filter: 'agSetColumnFilter',
      },
      {
        field: 'g_member',
        headerName: 'Group Member',
        width: 150,
      },
      {
        groupId: 'user',
        headerName: this.dict.HEADER_USER,
        children: [
          {
            field: 'user_id',
            headerName: this.dict.HEADER_USERID,
            width: 100,
          },
          {
            field: 'user_name',
            headerName: this.dict.HEADER_USERNAME,
            width: 130,
            hide: true,
          },
          { field: 'region', headerName: 'Region', width: 100, hide: true },
          { field: 'country', headerName: 'Country', width: 150, hide: true },
          { field: 'divn', headerName: 'Division', width: 150, hide: true },
          { field: 'dept', headerName: 'Department', width: 150, hide: true },
          { field: 'section', headerName: 'Section', width: 150, hide: true },
          { field: 'rpt_id', headerName: 'Reporting Id', width: 150, hide: true },
          { field: 'city', headerName: 'City', width: 150, hide: true },
          { field: 'state', headerName: 'State', width: 150, hide: true },
          { field: 'bldg', headerName: 'Building', width: 150, hide: true },
        ],
      },
      {
        field: 'wksn',
        headerName: this.dict.HEADER_COMPUTER,
        width: 140,
      },
      {
        field: 'qty_b',
        headerName: this.dict.HEADER_BORROW,
        width: 90,
        filter: 'agNumberColumnFilter',
        type: 'rightAligned',
        valueFormatter: (params: any) => {
          try {
            return this.gbl.valueFormat(params.data.qty_b);
          } catch {}
          return '';
        },
      },
      {
        groupId: 'hours',
        headerName: 'Hours',
        children: [
          {
            field: 'du',
            headerName: this.dict.HEADER_USED,
            width: 120,
            filter: 'agNumberColumnFilter',
            type: 'rightAligned',
            valueFormatter: (params: any) => {
              try {
                return this.gbl.valueFormat(params.data.du);
              } catch {}
              return '';
            },
          },
          {
            field: 'p_du',
            headerName: '(%)',
            width: 80,
            filter: 'agNumberColumnFilter',
            type: 'rightAligned',
            cellRenderer: (params: any) => {
              const daysValue = params.value;
              const dotColor =
                daysValue >= 80 ? '#ef4444' : daysValue >= 60 ? '#fb923c' : '#4ade80';
              return `<div style="display: flex; align-items: center;"><div style="width: 10px; height: 10px; border-radius: 50%; background-color: ${dotColor}; margin-right: 5px;"></div>${daysValue}</div>`;
            },
          },
        ],
      },
    ];
  });

  onGridReady(event: GridReadyEvent) {
    this.gridApi.set(event.api);
  }

  public clearGridFilter() {
    const api = this.gridApi();
    if (api) {
      api.setGridOption('quickFilterText', '');
    }
  }
}
