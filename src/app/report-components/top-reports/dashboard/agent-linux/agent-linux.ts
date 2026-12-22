import { Component, signal, computed, inject, ChangeDetectionStrategy } from '@angular/core';
import { ColDef, GridReadyEvent, ColGroupDef } from 'ag-grid-community';
import { AgGridAngular } from 'ag-grid-angular';
import { Gblfunction, TAB_ID } from '@app/core/service/gblfunction.service';
import { GridApi } from 'ag-grid-community';
import { effect } from '@angular/core';
import { FilterBar } from '@app/shared/filter-bar/filter-bar';
import { ApiService } from '@app/core/service/api.service';
import { Dictionary } from '@app/core/service/dictionary.service';

@Component({
  selector: 'app-agent-linux',
  imports: [AgGridAngular, FilterBar],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './agent-linux.html',
  styleUrl: './agent-linux.css',
})
export class AgentLinux {
  public gbl = inject(Gblfunction);
  private readonly tabId = inject(TAB_ID, { optional: true }) ?? this.gbl.currenttab()?.Id;
  public tabState = computed(() => this.gbl.getTabState(this.tabId));
  private gridApi = signal<GridApi | null>(null);
  public api = inject(ApiService);
  public dictionary = inject(Dictionary);

  public rowData: any[] = [];
  public loading = signal<boolean>(false);

  ngOnInit() {
    this.loadInit();
  }

  colDefs: (ColDef | ColGroupDef)[] = [
    {
      headerName: 'S.No',
      valueGetter: 'node.rowIndex+1',
      width: 74,
      filter: false,
    },
    {
      field: 'wksn',
      headerName: this.dictionary.HEADER_COMPUTER,
      width: 159,
      filter: 'agSetColumnFilter',
      comparator: (a: string, b: string) => {
        if (!a) return -1;
        if (!b) return 1;
        return this.gbl.gblCustomNewDate(a).getTime() - this.gbl.gblCustomNewDate(b).getTime();
      },
    },
    {
      field: 'server',
      headerName: this.dictionary.HEADER_SERVER,
      width: 180,
    },
    {
      field: 'lic',
      headerName: this.dictionary.HEADER_NAME,
      width: 223,
    },
    {
      field: 'lic_name',
      headerName: 'License Name',
      width: 223,
    },
    {
      field: 'access',
      headerName: this.dictionary.HEADER_ACCESS,
      width: 66,
    },
    {
      headerName: 'Access',
      children: [
        {
          field: 'access_date',
          headerName: this.dictionary.HEADER_ACCESS_DATE,
          width: 95,
          filter: 'agSetColumnFilter',
          comparator: (a: string, b: string) => {
            if (!a) return -1;
            if (!b) return 1;
            return this.gbl.gblCustomNewDate(a).getTime() - this.gbl.gblCustomNewDate(b).getTime();
          },
        },
        {
          field: 'access_time',
          headerName: this.dictionary.HEADER_ACCESS_TIME,
          width: 97,
          filter: 'agSetColumnFilter',
          comparator: (a: string, b: string) => {
            if (!a) return -1;
            if (!b) return 1;
            return this.gbl.gblCustomNewDate(a).getTime() - this.gbl.gblCustomNewDate(b).getTime();
          },
        },
      ],
    },
    {
      field: 'denial',
      headerName: this.dictionary.HEADER_DENIAL,
      width: 62,
    },
    {
      field: 'denial_date',
      headerName: this.dictionary.HEADER_DENIAL_DATE,
      width: 89,
      filter: 'agSetColumnFilter',
      comparator: (a: string, b: string) => {
        if (!a) return -1;
        if (!b) return 1;
        return this.gbl.gblCustomNewDate(a).getTime() - this.gbl.gblCustomNewDate(b).getTime();
      },
    },
    {
      field: 'denial_time',
      headerName: this.dictionary.HEADER_DENIAL_TIME,
      width: 91,
      filter: 'agSetColumnFilter',
      comparator: (a: string, b: string) => {
        if (!a) return -1;
        if (!b) return 1;
        return this.gbl.gblCustomNewDate(a).getTime() - this.gbl.gblCustomNewDate(b).getTime();
      },
    },
  ];

  loadInit() {
    this.loading.set(true);
    let args = {
      sql: "call esms_m.r_license_wksn('" + this.gbl.Email_ID() + "');",
    };
    this.api.httpPost('post_view_call', args).subscribe({
      next: (result) => {
        this.rowData = result['message'];
        this.loading.set(false);
      },
      error: (error) => {
        console.log(error);
        this.loading.set(false);
      },
    });
  }

  onGridReady(event: GridReadyEvent) {
    this.gridApi.set(event.api);
  }

  constructor() {
    effect(() => {
      const filtertxt = this.tabState().searchText;
      const api = this.gridApi();
      if (api && api.getGridOption('quickFilterText') !== filtertxt) {
        api.setGridOption('quickFilterText', filtertxt);
      }
    });
  }
}
