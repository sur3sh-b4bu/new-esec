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
  selector: 'app-bundle',
  standalone: true,
  imports: [AgGridAngular, FilterBar],
  templateUrl: './bundle.html',
  styleUrl: './bundle.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Bundle {
  public api = inject(ApiService);
  public gbl = inject(Gblfunction);
  private readonly tabId = inject(TAB_ID, { optional: true }) ?? this.gbl.currenttab()?.Id;
  public tabState = computed(() => this.gbl.getTabState(this.tabId));
  public dict = inject(Dictionary);

  public gridApi = signal<GridApi | null>(null);
  public rowData = signal<any[]>([]);
  public searchText = computed(() => this.tabState().searchText);
  public rowCount = computed(() => this.rowData().length);

  public software = computed(() => this.gbl.currenttab()?.software);
  public server = computed(() => this.gbl.currenttab()?.server);
  public feature = computed(() => this.gbl.currenttab()?.feature);

  public bundle = computed(() => {
    const parts = [
      'Bundle',
      this.software(),
      this.server(),
      this.feature(),
      `${this.gbl.statusStartDate()} To ${this.gbl.statusEndDate()}`,
    ].filter(Boolean);
    return parts.join(', ');
  });

  public orgsInputValue = signal('');
  public empStatus = signal<'All' | 'Common' | 'Uncommon'>('All');
  public loading = signal(false);
  public totalSubmod = signal<string[]>([]);
  public toolbarTitles = signal('');
  public mainMod = signal<string[]>([]);

  public readonly filterGroups = computed(() => [
    {
      options: [
        { label: 'All', active: this.empStatus() === 'All', onClick: () => this.empStatus.set('All') },
        { label: 'Common', active: this.empStatus() === 'Common', onClick: () => this.empStatus.set('Common') },
        { label: 'Uncommon', active: this.empStatus() === 'Uncommon', onClick: () => this.empStatus.set('Uncommon') },
      ],
    },
  ]);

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
    const feature = this.feature();
    if (!server || !feature) {
      this.rowData.set([]);
      this.colDefs.set([]);
      return;
    }

    this.loading.set(true);
    const args = {
      sql: `call esms_m.r_organization_bundle('${this.gbl.esc(server)}','${this.gbl.esc(feature)}')`,
    };

    this.api.httpPost('post_view_call', args).subscribe({
      next: (res: any) => {
        const data = Array.isArray(res?.['message']) ? res['message'] : [];
        this.processData(data, this.orgsInputValue());
        this.loading.set(false);
      },
      error: (err) => {
        this.gbl.handleHttpError('Bundle Load', err, false);
        this.rowData.set([]);
        this.colDefs.set([]);
        this.loading.set(false);
      },
    });
  }

  public refresh() {
    this.orgsInputValue.set('');
    this.initProcess();
  }

  public bundleInputChange(event: Event) {
    const inputElement = event.target as HTMLInputElement;
    this.orgsInputValue.set(inputElement.value.trim());
    const data = this.rowData().length > 0 ? this.rowData() : [];
    this.processData(data, this.orgsInputValue());
  }

  public processData(lcldata: any[], inputvalue: string) {
    if (!lcldata || lcldata.length === 0) {
      this.rowData.set([]);
      this.colDefs.set([]);
      this.totalSubmod.set([]);
      this.mainMod.set([]);
      this.toolbarTitles.set('');
      return;
    }

    const filterVal = inputvalue?.toUpperCase().split(',').map((item) => item.trim()).filter(Boolean);

    let filteredData = lcldata;
    if (filterVal.length > 0) {
      filteredData = lcldata.filter((item) => {
        const lclmainMod = String(item.lic_name ?? '').split('_')[0];
        return filterVal.includes(lclmainMod.toUpperCase());
      });
    }

    const dbData = filteredData.map((element) => {
      const licName = String(element.lic_name ?? '');
      const idx = licName.indexOf('_');
      const mainMdl = idx !== -1 ? licName.substring(0, idx) : licName;
      const subMdl = idx !== -1 ? licName.substring(idx + 1) : '';
      if (mainMdl !== subMdl) {
        return { ...element, mainmod: mainMdl, submod: subMdl };
      }
      return element;
    }).filter(Boolean);

    const grouped: { [mainmod: string]: string[] } = {};
    dbData.forEach((e) => {
      if (e.mainmod && e.submod) {
        if (!grouped[e.mainmod]) grouped[e.mainmod] = [];
        grouped[e.mainmod].push(e.submod);
      }
    });

    Object.keys(grouped).forEach((k) => {
      grouped[k] = [...new Set(grouped[k])];
    });

    const groupedValues = Object.values(grouped);
    const commonLic: string[] =
      groupedValues.length > 0
        ? groupedValues.reduce((a, b) => a.filter((x) => b.includes(x)))
        : [];

    const uncommonMap: { [mainmod: string]: string[] } = {};
    Object.keys(grouped).forEach((mainmod) => {
      uncommonMap[mainmod] = grouped[mainmod].filter((x) => !commonLic.includes(x));
    });

    let finalData = dbData;
    if (this.empStatus() === 'Common') {
      finalData = dbData.filter((row) => commonLic.includes(row.submod));
    } else if (this.empStatus() === 'Uncommon') {
      finalData = dbData.filter((row) => uncommonMap[row.mainmod]?.includes(row.submod));
    }

    const sumMap: { [key: string]: any } = {};
    const sumRowMap: { [key: string]: any } = {};
    const uniqueServers = new Set<string>();

    finalData.forEach((entry) => {
      const { l_qty_i, qty_dp, server, submod, mainmod } = entry;
      const key = `${server}-${submod}`;

      if (!sumMap[key]) {
        sumMap[key] = { server, mainmod: 'Sum', submod, l_qty_i: 0, qty_dp: 0 };
      }
      sumMap[key].l_qty_i += Number(l_qty_i) || 0;
      sumMap[key].qty_dp += Number(qty_dp) || 0;

      if (!sumRowMap[mainmod]) {
        sumRowMap[mainmod] = { mainmod, submod: 'Server Count', l_qty_i: 0, qty_dp: -1 };
      }
      const uniqueKey = `${server}_${mainmod}`;
      if ((Number(l_qty_i) || 0) > 0 && !uniqueServers.has(uniqueKey)) {
        uniqueServers.add(uniqueKey);
        sumRowMap[mainmod].l_qty_i += 1;
      }
    });

    finalData = [
      ...Object.values(sumRowMap),
      ...Object.values(sumMap),
      ...finalData,
    ];

    const groupedData = Object.values(
      finalData.reduce((acc: any, item: any) => {
        const sub = item.submod;
        if (!acc[sub]) {
          acc[sub] = { submod: sub };
        }
        const main = item.mainmod;
        if (!acc[sub][main]) {
          acc[sub][main] = { l_qty_i: 0, qty_dp: 0 };
        }
        acc[sub][main].l_qty_i += Number(item.l_qty_i || 0);
        acc[sub][main].qty_dp += Number(item.qty_dp || 0);
        return acc;
      }, {}),
    );

    const api = this.gridApi();
    if (groupedData.length > 0 && api) {
      api.setGridOption('pinnedTopRowData', [groupedData[0]]);
      groupedData.shift();
    }

    this.rowData.set(groupedData);
    this.mainMod.set([...new Set(finalData.map((item) => item.mainmod))].filter(Boolean));
    this.totalSubmod.set([...new Set(groupedData.map((item: any) => item.submod))]);

    const subModulescount = [...new Set(groupedData.map((item: any) => item.submod))];
    this.toolbarTitles.set(`Sub Module Count: ${subModulescount.length} of ${this.totalSubmod().length}`);

    this.loadColDefs();
    api?.onFilterChanged();
  }

  public colDefs = signal<Array<ColDef | ColGroupDef>>([]);

  public loadColDefs() {
    const colDefs: Array<ColDef | ColGroupDef> = [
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
        field: 'submod',
        headerName: 'Bundle - Sub Module',
        width: 330,
        pinned: 'left',
        cellClassRules: {
          'submod-pinned-top-align-right': (params) => params.node.rowPinned === 'top',
        },
      },
    ];

    this.mainMod().forEach((mainmod) => {
      colDefs.push({
        groupId: 'mainmod',
        headerName: mainmod,
        children: [
          {
            field: `${mainmod}.l_qty_i`,
            width: 100,
            headerName: 'I',
            type: 'rightAligned',
            valueGetter: (params: any) => params.data[mainmod]?.l_qty_i ?? '',
            pinned: mainmod === 'Sum' ? 'left' : null,
            filter: 'agNumberColumnFilter',
          },
          {
            field: `${mainmod}.qty_dp`,
            width: 80,
            headerName: 'DP',
            type: 'rightAligned',
            valueGetter: (params: any) => params.data[mainmod]?.qty_dp ?? '',
            pinned: mainmod === 'Sum' ? 'left' : null,
            cellRenderer: (params: any) => {
              const val = params.value;
              if (val == -1) return ' ';
              return val;
            },
            filter: 'agNumberColumnFilter',
          },
        ],
      });
    });

    this.colDefs.set(colDefs);
  }

  onGridReady(event: GridReadyEvent) {
    this.gridApi.set(event.api);
  }

  public clearFilterOrg() {
    this.orgsInputValue.set('');
    this.processData(this.rowData(), '');
  }

  public selectSts(status: 'All' | 'Common' | 'Uncommon') {
    this.empStatus.set(status);
    this.processData(this.rowData(), this.orgsInputValue());
  }

  public clearSts() {
    this.empStatus.set('All');
    this.processData(this.rowData(), this.orgsInputValue());
  }
}
