import {
  Component,
  signal,
  computed,
  inject,
  ChangeDetectionStrategy,
  effect,
  input,
  OnDestroy,
  untracked,
} from '@angular/core';
import { ColDef, GridReadyEvent, ColGroupDef, GridApi } from 'ag-grid-community';
import { AgGridAngular } from 'ag-grid-angular';
import { HighchartsChartComponent } from 'highcharts-angular';
import { FilterBar, FilterToggleGroup } from '@app/shared/filter-bar/filter-bar';
import { ApiService } from '@app/core/service/api.service';
import { Gblfunction, TAB_ID } from '@app/core/service/gblfunction.service';
import { Dictionary } from '@app/core/service/dictionary.service';
import { Subscription, forkJoin } from 'rxjs';
import { Heatmap } from '@app/report-components/common-reports/heatmap/heatmap';

@Component({
  selector: 'app-load-grid',
  imports: [AgGridAngular, FilterBar, HighchartsChartComponent, Heatmap],
  templateUrl: './load-grid.html',
  styleUrl: './load-grid.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoadGrid implements OnDestroy {
  public gbl = inject(Gblfunction);
  public dict = inject(Dictionary);

  public selectedReport = input<string>('');
  public parameters = input<{ sw?: string; server: string; lic: string; lic_name?: string }[]>([]);
  public radioVal = signal<string>('consolidated');
  public showChart = signal<boolean>(false);
  public chartLoading = signal<boolean>(false);
  public chartTitle = signal<string>('');
  public chartView = signal<'chart' | 'grid'>('chart');
  public chartPlot = signal<'value' | 'percentage'>('value');
  public chartWorkingDays = signal<boolean>(false);
  public chartExpanded = signal<boolean>(false);
  public chartData = signal<any[]>([]);
  private chartMeta = signal<{ sw: string; svr: string; ftr: string }>({
    sw: '',
    svr: '',
    ftr: '',
  });
  public chartBreadcrumb = computed(() => {
    const { sw, svr, ftr } = this.chartMeta();
    return [
      'Heatmap',
      sw,
      svr,
      ftr,
      `${this.gbl.fmtDate(this.gbl.statusStartDate())} To ${this.gbl.fmtDate(this.gbl.statusEndDate())}`,
    ]
      .filter(Boolean)
      .join(', ');
  });
  public filteredChartData = computed(() => {
    const rows = this.chartData();
    return this.chartWorkingDays() ? rows.filter((r) => r.holi_date !== 'y') : rows;
  });
  public detailChartOptions = computed<Highcharts.Options>(() => {
    const rows = this.filteredChartData();
    const isPct = this.chartPlot() === 'percentage';
    return {
      chart: {
        type: 'line',
        backgroundColor: '#ffffff',
        height: this.chartExpanded() ? window.innerHeight - 200 : 320,
        width: this.chartExpanded() ? window.innerWidth - 290 : 820,
      },
      title: { text: undefined },
      credits: { enabled: false },
      xAxis: {
        categories: rows.map((r) => r.date || ''),
        title: { text: 'Days', style: { color: '#000000' } },
        labels: { style: { color: '#000000' } },
      },
      yAxis: {
        min: 0,
        title: { text: isPct ? 'Percentage (%)' : 'Values', style: { color: '#000000' } },
        labels: { style: { color: '#000000' } },
      },
      legend: { itemStyle: { color: '#000000' } },
      plotOptions: { series: { marker: { enabled: false } } },
      series: isPct
        ? [
            {
              type: 'line',
              name: 'Day Peak (%)',
              data: rows.map((r) => Number(r.p_dp ?? 0)),
              color: '#0000ff',
            },
            {
              type: 'line',
              name: 'Day Avg (%)',
              data: rows.map((r) => Number(r.p_da ?? 0)),
              color: '#64748b',
            },
            {
              type: 'line',
              name: 'Work Peak (%)',
              data: rows.map((r) => Number(r.p_wp ?? 0)),
              color: '#16a34a',
            },
          ]
        : [
            {
              type: 'line',
              name: 'Issued',
              data: rows.map((r) => Number(r.qty_i ?? 0)),
              color: '#7c3aed',
            },
            {
              type: 'line',
              name: 'Day Peak',
              data: rows.map((r) => Number(r.qty_dp ?? 0)),
              color: '#0000ff',
            },
            {
              type: 'line',
              name: 'Day Avg',
              data: rows.map((r) => Number(r.qty_da ?? 0)),
              color: '#64748b',
            },
            {
              type: 'line',
              name: 'Work Peak',
              data: rows.map((r) => Number(r.qty_wp ?? 0)),
              color: '#16a34a',
              visible: false,
            },
          ],
    };
  });
  public readonly detailColDefs: ColDef[] = [
    {
      headerName: 'S.No',
      valueGetter: 'node.rowIndex + 1',
      width: 65,
      pinned: 'left',
      filter: false,
    },
    { field: 'date', headerName: 'Date', width: 110 },
    { field: 'holi_date', headerName: 'Holiday', width: 85 },
    { field: 'qty_i', headerName: 'Issued', width: 90, filter: 'agNumberColumnFilter' },
    { field: 'qty_dp', headerName: 'Day Peak', width: 95, filter: 'agNumberColumnFilter' },
    {
      field: 'p_dp',
      headerName: 'Day Peak %',
      width: 100,
      valueFormatter: this.gbl.statusPercentFormatter,
    },
    { field: 'qty_da', headerName: 'Day Avg', width: 95, filter: 'agNumberColumnFilter' },
    {
      field: 'p_da',
      headerName: 'Day Avg %',
      width: 100,
      valueFormatter: this.gbl.statusPercentFormatter,
    },
    { field: 'qty_wp', headerName: 'Work Peak', width: 95, filter: 'agNumberColumnFilter' },
    {
      field: 'p_wp',
      headerName: 'Work Peak %',
      width: 100,
      valueFormatter: this.gbl.statusPercentFormatter,
    },
  ];
  public treeExpandAll = signal<boolean>(false);
  public isTreeMode = computed(() => {
    const r = this.selectedReport();
    return (
      r === 'Merge' ||
      r === 'License Month' ||
      r === 'Percentile' ||
      (r === 'Utilization' && this.radioVal() === 'consolidated')
    );
  });
  public getDataPath = (row: any) => row._path;
  public autoGroupCol = computed<ColDef>(() => {
    const report = this.selectedReport();
    const clickable = report === 'Utilization' || report === 'Merge';
    return {
      headerName: 'Feature - Server',
      width: report === 'Merge' ? 320 : 210,
      pinned: 'left',
      cellRendererParams: { suppressCount: true },
      ...(clickable
        ? {
            cellStyle: { color: '#7a0cd4', textDecoration: 'underline', cursor: 'pointer' },
            onCellClicked: (e: any) => {
              if (
                (e?.event?.target as HTMLElement)?.closest(
                  '.ag-group-expanded, .ag-group-contracted',
                )
              ) {
                return;
              }
              this.openBox(e);
            },
          }
        : {}),
    };
  });
  public treeRowStyle = (params: any) =>
    params.node?.level === 0
      ? { backgroundColor: '#A7E6FF' }
      : params.node?.level === 1
        ? { backgroundColor: '#e6f1f5' }
        : undefined;

  public utilToggle = computed<FilterToggleGroup[]>(() => {
    const report = this.selectedReport();
    const expandGroup: FilterToggleGroup[] = this.isTreeMode()
      ? [
          {
            options: [
              {
                label: this.treeExpandAll() ? 'Collapse' : 'Expand',
                active: this.treeExpandAll(),
                onClick: () => {
                  const next = !this.treeExpandAll();
                  this.treeExpandAll.set(next);
                  const api = this.gridApi();
                  if (!api) return;
                  next ? api.expandAll() : api.collapseAll();
                },
              },
            ],
          },
        ]
      : [];

    if (report === 'Utilization') {
      return [
        {
          options: ['Consolidated', 'Server'].map((label) => ({
            label,
            active: this.radioVal() === label.toLowerCase(),
            onClick: () => this.radioVal.set(label.toLowerCase()),
          })),
        },
        ...expandGroup,
      ];
    }
    if (report === 'Usage') {
      return [
        {
          options: (['Svr-Ftr', 'Ftr', 'Join'] as const).map((label) => ({
            label,
            active: this.selectedType() === label,
            onClick: () => this.selectedType.set(label),
          })),
        },
      ];
    }
    if (report === 'Checkout User') {
      return [
        {
          options: (['Date', 'Time'] as const).map((label) => {
            const val = label.toLowerCase() as 'date' | 'time';
            return {
              label,
              active: this.checkoutMode() === val,
              onClick: () => this.checkoutMode.set(val),
            };
          }),
        },
      ];
    }
    return expandGroup;
  });

  private readonly tabId = inject(TAB_ID, { optional: true }) ?? this.gbl.currenttab()?.Id;
  public tabState = computed(() =>
    this.gbl.getTabState(this.tabId, this.selectedReport() || undefined),
  );
  private gridApi = signal<GridApi | null>(null);
  private activeSub?: Subscription;
  private chartSub?: Subscription;
  public api = inject(ApiService);
  public dictionary = inject(Dictionary);

  public rowData = signal<any[]>([]);
  private percentileRaw = signal<{ p: any[]; c: any[]; pQty: any[]; cQty: any[] } | null>(null);
  public isLoading = signal<boolean>(false);
  public selectedType = signal<'Svr-Ftr' | 'Ftr' | 'Join'>('Svr-Ftr');
  public checkoutMode = signal<'date' | 'time'>('date');
  public rowCount = signal<number>(0);
  public chatBot = signal<string>('');
  public displayLimit = signal<number>(20);
  public displayedCharts = computed(() => this.filteredRowData().slice(0, this.displayLimit()));

  public filteredRowData = computed(() => {
    const rows = this.rowData();
    const state = this.tabState();
    if (!this.isTreeMode()) return this.gbl.filterGridRows(rows, state);
    const hasFilter =
      Boolean(state.searchText?.trim()) ||
      !(state.active && state.inactive) ||
      state.notExpired ||
      !(state.bandUnder60 && state.band60to80 && state.bandOver80);
    if (!hasFilter) return rows;
    const children = rows.filter((r) => r._path?.length === 2);
    const matchedChildren = this.gbl.filterGridRows(children, state);
    const matchedSet = new Set(matchedChildren);
    const keepFeatures = new Set(matchedChildren.map((c) => c._path[0]));
    return rows.filter((r) =>
      r._path?.length === 1 ? keepFeatures.has(r._path[0]) : matchedSet.has(r),
    );
  });

  private isThrottled = false;

  onScroll(event: any) {
    if (this.isThrottled) return;
    this.isThrottled = true;
    setTimeout(() => {
      this.isThrottled = false;
      const el = event.target;
      if (el && el.scrollTop + el.clientHeight >= el.scrollHeight - 250) {
        if (this.displayLimit() < this.filteredRowData().length) {
          this.displayLimit.update((n) => n + 20);
        }
      }
    }, 100);
  }

  ngOnDestroy(): void {
    this.activeSub?.unsubscribe();
    this.chartSub?.unsubscribe();
  }

  private chartOptionsCache = new Map<number, Highcharts.Options>();

  chartOptions(c: any): Highcharts.Options {
    const cached = this.chartOptionsCache.get(c);
    if (cached) {
      return cached;
    }
    const opts = this.buildGaugeOptions(c);
    this.chartOptionsCache.set(c, opts);
    return opts;
  }

  private buildGaugeOptions(val: number): Highcharts.Options {
    return {
      accessibility: { enabled: false },
      chart: {
        type: 'gauge',
        backgroundColor: 'transparent',
        height: 140,
        width: 175,
        margin: [0, 0, 0, 0],
        spacing: [0, 0, 0, 0],
      },
      title: { text: undefined },
      credits: { enabled: false },
      exporting: { enabled: false },
      pane: {
        startAngle: -125,
        endAngle: 125,
        background: undefined,
        center: ['50%', '64%'],
        size: '95%',
      },
      yAxis: {
        min: 0,
        max: 100,
        lineWidth: 0,
        minorTickInterval: 5,
        minorTickWidth: 1,
        minorTickLength: 3,
        minorTickPosition: 'inside',
        minorTickColor: '#cbd5e1',
        tickInterval: 10,
        tickWidth: 1.5,
        tickPosition: 'inside',
        tickLength: 6,
        tickColor: '#94a3b8',
        labels: {
          step: 1,
          rotation: 'auto',
          distance: -24,
          style: { fontSize: '8.5px', color: '#1e293b', fontWeight: '500' },
        },
        plotBands: [
          { from: 0, to: 60, color: '#4ade80', innerRadius: '90%', outerRadius: '104%' },
          { from: 60, to: 80, color: '#fb923c', innerRadius: '90%', outerRadius: '104%' },
          { from: 80, to: 100, color: '#ef4444', innerRadius: '90%', outerRadius: '104%' },
          {
            from: 0,
            to: 100,
            color: '#000000ff',
            innerRadius: '84%',
            outerRadius: '85%',
            zIndex: 3,
          },
        ],
      } as any,
      plotOptions: {
        gauge: {
          dial: {
            radius: '78%',
            backgroundColor: '#84cc16',
            baseWidth: 4.5,
            topWidth: 1,
            baseLength: '0%',
            rearLength: '0%',
          },
          pivot: {
            backgroundColor: '#84cc16',
            radius: 7,
          },
        },
      },
      series: [
        {
          type: 'gauge',
          name: 'Utilization',
          data: [val],
          dataLabels: { enabled: false },
        },
      ],
    };
  }

  public colDefs = computed(() => {
    let cols: (ColDef | ColGroupDef)[] = [];
    switch (this.selectedReport()) {
      case 'Dashboard':
        cols = [
          {
            field: 'sno',
            headerName: this.dict.HEADER_SERIALNO,
            width: 60,
            lockPosition: 'left',
            menuTabs: [],
            valueGetter: 'node.rowIndex+1',
            filter: false,
            pinned: 'left',
          },
          {
            field: 'sw',
            headerName: this.dict.HEADER_SOFTWARE,
            width: 110,
            pinned: 'left',
          },
          {
            field: 'server',
            headerName: this.dict.HEADER_SERVER,
            width: 130,
            pinned: 'left',
          },
          {
            field: 'lic',
            headerName: this.dict.HEADER_LICENSE,
            width: 110,
            hide: true,
            pinned: 'left',
          },
          {
            field: 'lic_name',
            headerName: this.dict.HEADER_FEATURE,
            width: 110,
            pinned: 'left',
          },

          {
            groupId: 'Issued',
            headerName: this.dict.HEADER_ISSUED,
            children: [
              {
                field: 'l_qty_i',
                headerName: this.dict.HEADER_LAST_ISSUED,
                width: 100,
                filter: 'agNumberColumnFilter',

                valueFormatter: (params: any) => this.gbl.numberWithCommas(params.data?.l_qty_i),
              },
              {
                field: 'qty_i',
                headerName: this.dict.HEADER_MAX_ISSUED,
                width: 100,
                filter: 'agNumberColumnFilter',

                valueFormatter: (params: any) => this.gbl.numberWithCommas(params.data?.qty_i),
                hide: true,
              },
            ],
          },
          {
            groupId: 'reserved',
            headerName: this.dict.HEADER_RESERVED,
            children: [
              {
                field: 'l_qty_r',
                headerName: this.dict.HEADER_LAST,
                wrapHeaderText: true,
                width: 90,
                filter: 'agNumberColumnFilter',

                valueFormatter: (params: any) => this.gbl.numberWithCommas(params.data?.l_qty_r),
              },
              {
                field: 'qty_r',
                headerName: this.dict.HEADER_MAX,
                wrapHeaderText: true,
                width: 90,
                filter: 'agNumberColumnFilter',

                valueFormatter: (params: any) => this.gbl.numberWithCommas(params.data?.qty_r),
                hide: true,
              },
            ],
          },
          {
            field: 'qty_db',
            headerName: this.dict.HEADER_DAY_BORROW,
            wrapHeaderText: true,
            width: 80,
            filter: 'agNumberColumnFilter',

            valueFormatter: (params: any) => this.gbl.numberWithCommas(params.data?.qty_db),
          },
          {
            groupId: 'dayPeak',
            headerName: this.dict.HEADER_DAY_PEAK,
            children: [
              {
                field: 'qty_dp',
                headerName: this.dict.HEADER_QUANTITY,
                width: 90,
                filter: 'agNumberColumnFilter',

                valueFormatter: (params: any) => this.gbl.numberWithCommas(params.data?.qty_dp),
              },
              {
                field: 'p_dp',
                headerName: this.dict.HEADER_PERCENTAGE,
                width: 70,
                filter: 'agNumberColumnFilter',
                valueFormatter: this.gbl.statusPercentFormatter,
              },
            ],
          },
          {
            groupId: 'dayPeakMean',
            headerName: this.dict.HEADER_DAY_PEAK_MEAN,
            children: [
              {
                field: 'qty_dpm',
                headerName: this.dict.HEADER_QUANTITY,
                width: 90,
                filter: 'agNumberColumnFilter',

                hide: true,
                valueFormatter: (params: any) => this.gbl.numberWithCommas(params.data?.qty_dpm),
              },
              {
                field: 'p_dpm',
                headerName: this.dict.HEADER_PERCENTAGE,
                width: 60,
                filter: 'agNumberColumnFilter',
                valueFormatter: this.gbl.statusPercentFormatter,
                hide: true,
              },
            ],
          },
          {
            groupId: 'dayWorkPeak',
            headerName: this.dict.HEADER_WORK_PEAK,
            children: [
              {
                field: 'qty_wp',
                headerName: this.dict.HEADER_QUANTITY,
                width: 90,
                filter: 'agNumberColumnFilter',

                valueFormatter: (params: any) => this.gbl.numberWithCommas(params.data?.qty_wp),
              },
              {
                field: 'p_wp',
                headerName: this.dict.HEADER_PERCENTAGE,
                width: 60,
                filter: 'agNumberColumnFilter',
                valueFormatter: this.gbl.statusPercentFormatter,
              },
            ],
          },

          {
            groupId: 'dayWorkPeakMean',
            headerName: this.dict.HEADER_WORK_PEAK_MEAN,
            children: [
              {
                field: 'qty_wpm',
                headerName: this.dict.HEADER_QUANTITY,
                width: 80,
                filter: 'agNumberColumnFilter',

                hide: true,
                valueFormatter: (params: any) => this.gbl.numberWithCommas(params.data?.qty_wpm),
              },
              {
                field: 'p_wpm',
                headerName: this.dict.HEADER_PERCENTAGE,
                width: 60,
                filter: 'agNumberColumnFilter',
                valueFormatter: this.gbl.statusPercentFormatter,
                hide: true,
              },
            ],
          },

          {
            groupId: 'lichours',
            headerName: this.dict.HEADER_LICENSE_HOURS + ' - ' + this.gbl.usagePerDay() + ' Hrs',
            children: [
              {
                field: 'tot_du_q',
                headerName: this.dict.HEADER_USED,
                width: 90,
                filter: 'agNumberColumnFilter',
                valueFormatter: (params: any) => this.gbl.valueFormat(params.data?.tot_du_q),
              },
              {
                field: 'tlh_24',
                headerName: this.dict.HEADER_AVAILABLE,
                wrapHeaderText: true,
                width: 100,
                filter: 'agNumberColumnFilter',
                valueFormatter: (params: any) =>
                  this.gbl.valueFormat((params.data?.tlh_24 * Number(this.gbl.usagePerDay())) / 24),
              },
              {
                headerName: this.dict.HEADER_PERCENTAGE,
                width: 75,
                filter: 'agNumberColumnFilter',
                valueGetter: (params: any) => {
                  if (!params.data || !params.data?.tlh_24) return null;
                  const available = (params.data?.tlh_24 * Number(this.gbl.usagePerDay())) / 24;
                  if (!available) return null;
                  return (params.data?.tot_du_q * 100) / available;
                },
                valueFormatter: this.gbl.statusPercentFormatter,
                cellStyle: { fontSize: '11px' },
              },
            ],
          },
          {
            field: 'du',
            headerName: this.dict.HEADER_USER,
            wrapHeaderText: true,
            width: 70,
            filter: 'agNumberColumnFilter',

            valueFormatter: (params: any) => this.gbl.numberWithCommas(params.data?.du),
          },
          {
            field: 'ndivn',
            headerName: 'Division',
            width: 70,
            filter: 'agNumberColumnFilter',

            valueFormatter: (params: any) => this.gbl.numberWithCommas(params.data?.ndivn),
          },
          {
            field: 'ndept',
            headerName: 'Department',
            width: 70,
            filter: 'agNumberColumnFilter',

            valueFormatter: (params: any) => this.gbl.numberWithCommas(params.data?.ndept),
          },
          {
            field: 'td',
            headerName: this.dict.HEADER_TRUE_DENIAL,
            wrapHeaderText: true,
            width: 80,
            filter: 'agNumberColumnFilter',

            valueFormatter: (params: any) => this.gbl.numberWithCommas(params.data?.td),
          },
          {
            field: 'c_lic_days',
            headerName: this.dict.HEADER_LICENSE_DAYS,
            wrapHeaderText: true,
            width: 85,
            filter: 'agNumberColumnFilter',

            hide: true,
            valueFormatter: (params: any) => this.gbl.numberWithCommas(params.data?.c_lic_days),
          },
          {
            field: 'expiry',
            headerName: this.dict.HEADER_EXPIRY_DATE,
            width: 100,
          },
          {
            field: 'status',
            headerName: this.dict.HEADER_INSTALL_STATUS,
            wrapHeaderText: true,
            width: 80,
          },
        ] as (ColDef | ColGroupDef)[];
        break;
      case 'Utilization':
        cols = [
          ...(this.radioVal() == 'server'
            ? [
                {
                  field: 'server',
                  headerName: this.dict.HEADER_SERVER,
                  width: 200,
                  pinned: 'left',
                  cellRenderer: (params: any) => {
                    if (params.node.group) {
                      try {
                        const val = params.node.key;
                        return `<div style="display: inline-flex; text-decoration: underline;  color: rgb(122, 12, 212); text-underline-offset: 3px; cursor: pointer; align-items: center;">${val}</div>`;
                      } catch (error) {
                        return '';
                      }
                    } else {
                      try {
                        const val = params.value;
                        return `<div style="display: inline-flex; text-decoration: underline;  color: rgb(122, 12, 212); text-underline-offset: 3px; cursor: pointer; align-items: center;">${val}</div>`;
                      } catch (error) {
                        return '';
                      }
                    }
                  },
                  onCellClicked: (e: any) => this.openBox(e),
                },
              ]
            : []),
          {
            field: 'lic_name',
            headerName: this.dict.HEADER_FEATURE,
            width: 120,
            pinned: 'left',
            hide: this.radioVal() === 'consolidated',
            cellStyle: { color: '#7a0cd4', textDecoration: 'underline', cursor: 'pointer' },
            onCellClicked: (e: any) => this.openBox(e),
          },

          {
            groupId: 'last',
            headerName: this.dict.HEADER_LAST,
            children: [
              {
                field: 'qty_i',
                headerName: this.dict.HEADER_ISSUED,
                width: 100,
                filter: 'agNumberColumnFilter',
                valueFormatter: (params: any) => this.gbl.numberWithCommas(params.data?.qty_i),
              },
              {
                field: 'qty_r',
                headerName: this.dict.HEADER_RESERVED,
                wrapHeaderText: true,
                width: 90,
                filter: 'agNumberColumnFilter',
                valueFormatter: (params: any) => this.gbl.numberWithCommas(params.data?.qty_r),
              },
            ],
          },
          {
            groupId: 'dayPeak',
            headerName: this.dict.HEADER_DAY_PEAK,
            children: [
              {
                field: 'qty_dp',
                headerName: this.dict.HEADER_QUANTITY,
                width: 90,
                filter: 'agNumberColumnFilter',
                valueFormatter: (params: any) => this.gbl.numberWithCommas(params.data?.qty_dp),
              },
              {
                field: 'p_dp',
                headerName: this.dict.HEADER_PERCENTAGE,
                width: 60,
                filter: 'agNumberColumnFilter',
                valueFormatter: this.gbl.statusPercentFormatter,
              },
            ],
          },
          {
            groupId: 'dayPeakMean',
            headerName: this.dict.HEADER_DAY_PEAK_MEAN,
            children: [
              {
                field: 'qty_dpm',
                headerName: this.dict.HEADER_QUANTITY,
                width: 90,
                filter: 'agNumberColumnFilter',
                hide: true,
                valueFormatter: (params: any) => this.gbl.numberWithCommas(params.data?.qty_dpm),
              },
              {
                field: 'p_dpm',
                headerName: this.dict.HEADER_PERCENTAGE,
                width: 60,
                filter: 'agNumberColumnFilter',
                hide: true,
                valueFormatter: this.gbl.statusPercentFormatter,
              },
            ],
          },
          {
            groupId: 'dayWorkPeak',
            headerName: this.dict.HEADER_WORK_PEAK,
            children: [
              {
                field: 'qty_wp',
                headerName: this.dict.HEADER_QUANTITY,
                width: 90,
                filter: 'agNumberColumnFilter',
                valueFormatter: (params: any) => this.gbl.numberWithCommas(params.data?.qty_wp),
              },
              {
                field: 'p_wp',
                headerName: this.dict.HEADER_PERCENTAGE,
                width: 60,
                filter: 'agNumberColumnFilter',
                valueFormatter: this.gbl.statusPercentFormatter,
              },
            ],
          },

          {
            groupId: 'dayWorkPeakMean',
            headerName: this.dict.HEADER_WORK_PEAK_MEAN,
            children: [
              {
                field: 'qty_wpm',
                headerName: this.dict.HEADER_QUANTITY,
                width: 80,
                filter: 'agNumberColumnFilter',
                hide: true,
                valueFormatter: (params: any) => this.gbl.numberWithCommas(params.data?.qty_wpm),
              },
              {
                field: 'p_wpm',
                headerName: this.dict.HEADER_PERCENTAGE,
                width: 60,
                filter: 'agNumberColumnFilter',
                hide: true,
                valueFormatter: this.gbl.statusPercentFormatter,
              },
            ],
          },

          {
            groupId: 'lichours',
            headerName: this.dict.HEADER_LICENSE_HOURS + ' - ' + this.gbl.usagePerDay() + ' Hrs',
            children: [
              {
                field: 'tot_du_q',
                headerName: this.dict.HEADER_USED,
                width: 90,
                filter: 'agNumberColumnFilter',
                valueFormatter: (params: any) => this.gbl.valueFormat(params.data?.tot_du_q),
              },
              {
                field: 'tlh_24',
                headerName: this.dict.HEADER_AVAILABLE,
                wrapHeaderText: true,
                width: 100,
                filter: 'agNumberColumnFilter',
                valueFormatter: (params: any) =>
                  this.gbl.valueFormat((params.data?.tlh_24 * Number(this.gbl.usagePerDay())) / 24),
              },
              {
                headerName: this.dict.HEADER_PERCENTAGE,
                width: 75,
                filter: 'agNumberColumnFilter',
                valueGetter: (params: any) => {
                  if (!params.data || !params.data?.tlh_24) return null;
                  const available = (params.data?.tlh_24 * Number(this.gbl.usagePerDay())) / 24;
                  if (!available) return null;
                  return (params.data?.tot_du_q * 100) / available;
                },
                valueFormatter: this.gbl.statusPercentFormatter,
                cellStyle: { fontSize: '11px' },
              },
            ],
          },
          {
            field: 'du',
            headerName: this.dict.HEADER_USER,
            wrapHeaderText: true,
            width: 70,
            filter: 'agNumberColumnFilter',
            valueFormatter: (params: any) => this.gbl.numberWithCommas(params.data?.du),
          },
          {
            field: 'ndivn',
            headerName: 'Division',
            width: 70,
            filter: 'agNumberColumnFilter',
            valueFormatter: (params: any) => this.gbl.numberWithCommas(params.data?.ndivn),
          },
          {
            field: 'ndept',
            headerName: 'Department',
            width: 70,
            filter: 'agNumberColumnFilter',
            valueFormatter: (params: any) => this.gbl.numberWithCommas(params.data?.ndept),
          },
          {
            field: 'td',
            headerName: this.dict.HEADER_TRUE_DENIAL,
            wrapHeaderText: true,
            width: 70,
            filter: 'agNumberColumnFilter',
            valueFormatter: (params: any) => this.gbl.numberWithCommas(params.data?.td),
          },
          {
            field: 'count_days',
            headerName: this.dict.HEADER_LICENSE_DAYS,
            wrapHeaderText: true,
            width: 70,
            filter: 'agNumberColumnFilter',
            valueFormatter: (params: any) => {
              try {
                return this.gbl.numberWithCommas(params.data?.count_days);
              } catch (error) {}
            },
          },
          {
            field: 'expiry',
            headerName: this.dict.HEADER_EXPIRY_DATE,
            width: 100,
          },
          {
            field: 'status',
            headerName: this.dict.HEADER_INSTALL_STATUS,
            wrapHeaderText: true,
            width: 80,
          },
        ] as (ColDef | ColGroupDef)[];
        break;
      case 'Group':
        cols = [
          {
            field: 'sno',
            headerName: this.dict.HEADER_SERIALNO,
            width: 60,
            lockPosition: 'left',
            menuTabs: [],
            valueGetter: 'node.rowIndex+1',
            filter: false,
            pinned: 'left',
          },
          {
            field: 'sw',
            headerName: this.dict.HEADER_SOFTWARE,
            width: 110,
            pinned: 'left',
          },
          {
            field: 'server',
            headerName: this.dict.HEADER_SERVER,
            width: 140,
            pinned: 'left',
          },
          {
            field: 'lic',
            headerName: this.dict.HEADER_LICENSE,
            width: 110,
            hide: true,
            pinned: 'left',
          },
          {
            field: 'lic_name',
            headerName: this.dict.HEADER_FEATURE,
            width: 110,
            pinned: 'left',
          },

          {
            groupId: 'group',
            headerName: 'Group',
            children: [
              {
                field: 'g_type',
                headerName: this.dict.HEADER_GROUPTYPE,
                width: 105,
                pinned: 'left',
              },
              {
                field: 'g_name',
                headerName: this.dict.HEADER_GROUPNAME,
                width: 150,
                pinned: 'left',
              },
              {
                field: 'l_flag',
                headerName: 'Status',
                width: 80,
                pinned: 'left',
              },
            ],
          },

          {
            groupId: 'Issued',
            headerName: this.dict.HEADER_ISSUED,
            children: [
              {
                field: 'l_qty_i',
                headerName: this.dict.HEADER_LAST_ISSUED,
                width: 90,
                filter: 'agNumberColumnFilter',
                valueFormatter: (params: any) => this.gbl.numberWithCommas(params.data?.l_qty_i),
              },
              {
                field: 'qty_i',
                headerName: this.dict.HEADER_MAX_ISSUED,
                width: 90,
                filter: 'agNumberColumnFilter',
                valueFormatter: (params: any) => this.gbl.numberWithCommas(params.data?.qty_i),
                hide: true,
              },
            ],
          },
          {
            groupId: 'reserved',
            headerName: this.dict.HEADER_RESERVED,
            children: [
              {
                field: 'l_qty_r',
                headerName: this.dict.HEADER_LAST,
                wrapHeaderText: true,
                width: 90,
                filter: 'agNumberColumnFilter',
                valueFormatter: (params: any) => this.gbl.numberWithCommas(params.data?.l_qty_r),
              },
              {
                field: 'qty_r',
                headerName: this.dict.HEADER_MAX,
                wrapHeaderText: true,
                width: 90,
                filter: 'agNumberColumnFilter',
                valueFormatter: (params: any) => this.gbl.numberWithCommas(params.data?.qty_r),
                hide: true,
              },
            ],
          },

          {
            field: 'qty_db',
            headerName: this.dict.HEADER_DAY_BORROW,
            wrapHeaderText: true,
            width: 80,
            filter: 'agNumberColumnFilter',
            valueFormatter: (params: any) => this.gbl.numberWithCommas(params.data?.qty_db),
          },
          {
            groupId: 'dayPeak',
            headerName: this.dict.HEADER_DAY_PEAK,
            children: [
              {
                field: 'qty_dp',
                headerName: this.dict.HEADER_QUANTITY,
                width: 90,
                filter: 'agNumberColumnFilter',
                valueFormatter: (params: any) => this.gbl.numberWithCommas(params.data?.qty_dp),
              },
              {
                field: 'p_dp',
                headerName: this.dict.HEADER_PERCENTAGE,
                width: 60,
                filter: 'agNumberColumnFilter',
                valueFormatter: this.gbl.statusPercentFormatter,
              },
            ],
          },
          {
            groupId: 'dayPeakMean',
            headerName: this.dict.HEADER_DAY_PEAK_MEAN,
            children: [
              {
                field: 'qty_dpm',
                headerName: this.dict.HEADER_QUANTITY,
                width: 90,
                filter: 'agNumberColumnFilter',
                hide: true,
                valueFormatter: (params: any) => this.gbl.numberWithCommas(params.data?.qty_dpm),
              },
              {
                field: 'p_dpm',
                headerName: this.dict.HEADER_PERCENTAGE,
                width: 60,
                filter: 'agNumberColumnFilter',
                hide: true,
                valueFormatter: this.gbl.statusPercentFormatter,
              },
            ],
          },
          {
            groupId: 'dayWorkPeak',
            headerName: this.dict.HEADER_WORK_PEAK,
            children: [
              {
                field: 'qty_wp',
                headerName: this.dict.HEADER_QUANTITY,
                width: 90,
                filter: 'agNumberColumnFilter',
                valueFormatter: (params: any) => this.gbl.numberWithCommas(params.data?.qty_wp),
              },
              {
                field: 'p_wp',
                headerName: this.dict.HEADER_PERCENTAGE,
                width: 60,
                filter: 'agNumberColumnFilter',
                valueFormatter: this.gbl.statusPercentFormatter,
              },
            ],
          },
          {
            groupId: 'dayWorkPeakMean',
            headerName: this.dict.HEADER_WORK_PEAK_MEAN,
            children: [
              {
                field: 'qty_wpm',
                headerName: this.dict.HEADER_QUANTITY,
                width: 80,
                filter: 'agNumberColumnFilter',
                hide: true,
                valueFormatter: (params: any) => this.gbl.numberWithCommas(params.data?.qty_wpm),
              },
              {
                field: 'p_wpm',
                headerName: this.dict.HEADER_PERCENTAGE,
                width: 60,
                filter: 'agNumberColumnFilter',
                hide: true,
                valueFormatter: this.gbl.statusPercentFormatter,
              },
            ],
          },
          {
            groupId: 'hours',
            headerName: this.dict.HEADER_LICENSE_HOURS + ' - ' + this.gbl.usagePerDay() + ' Hrs',
            children: [
              {
                field: 'tot_du_q',
                headerName: this.dict.HEADER_USED,
                width: 90,
                filter: 'agNumberColumnFilter',
                valueFormatter: (params: any) => this.gbl.valueFormat(params.data?.tot_du_q),
              },
              {
                field: 'tlh_24',
                headerName: this.dict.HEADER_AVAILABLE,
                wrapHeaderText: true,
                width: 100,
                filter: 'agNumberColumnFilter',
                valueFormatter: (params: any) =>
                  this.gbl.valueFormat((params.data?.tlh_24 * Number(this.gbl.usagePerDay())) / 24),
              },
              {
                headerName: this.dict.HEADER_PERCENTAGE,
                width: 75,
                filter: 'agNumberColumnFilter',
                valueGetter: (params: any) => {
                  if (!params.data || !params.data?.tlh_24) return null;
                  const available = (params.data?.tlh_24 * Number(this.gbl.usagePerDay())) / 24;
                  if (!available) return null;
                  return (params.data?.tot_du_q * 100) / available;
                },
                valueFormatter: this.gbl.statusPercentFormatter,
              },
            ],
          },
          {
            field: 'du',
            headerName: this.dict.HEADER_USER,
            wrapHeaderText: true,
            width: 70,
            filter: 'agNumberColumnFilter',
            valueFormatter: (params: any) => this.gbl.numberWithCommas(params.data?.du),
          },
          {
            field: 'ndivn',
            headerName: 'Division',
            width: 70,
            filter: 'agNumberColumnFilter',
            valueFormatter: (params: any) => this.gbl.numberWithCommas(params.data?.ndivn),
          },
          {
            field: 'ndept',
            headerName: 'Department',
            width: 70,
            filter: 'agNumberColumnFilter',
            valueFormatter: (params: any) => this.gbl.numberWithCommas(params.data?.ndept),
          },
          {
            field: 'td',
            headerName: this.dict.HEADER_TRUE_DENIAL,
            wrapHeaderText: true,
            width: 80,
            filter: 'agNumberColumnFilter',
            valueFormatter: (params: any) => this.gbl.numberWithCommas(params.data?.td),
          },
          {
            field: 'c_lic_days',
            headerName: this.dict.HEADER_LICENSE_DAYS,
            wrapHeaderText: true,
            width: 80,
            filter: 'agNumberColumnFilter',
            valueFormatter: (params: any) => {
              try {
                return this.gbl.numberWithCommas(params.data?.c_lic_days);
              } catch (error) {}
            },
          },
          {
            field: 'expiry',
            headerName: this.dict.HEADER_EXPIRY_DATE,
            width: 100,
            // pinned: true,
          },
          {
            field: 'status',
            headerName: this.dict.HEADER_INSTALL_STATUS,
            wrapHeaderText: true,
            width: 80,
          },
        ];
        break;
      case 'Date':
        cols = [
          {
            field: 'sno',
            headerName: this.dict.HEADER_SERIALNO,
            width: 60,
            lockPosition: 'left',
            menuTabs: [],
            valueGetter: 'node.rowIndex+1',
            filter: false,
            pinned: 'left',
          },
          {
            field: 'sw',
            headerName: this.dict.HEADER_SOFTWARE,
            width: 110,
            pinned: 'left',
          },
          {
            field: 'server',
            headerName: this.dict.HEADER_SERVER,
            width: 130,
            pinned: 'left',
          },
          {
            field: 'lic',
            headerName: this.dict.HEADER_LICENSE,
            width: 110,
            hide: true,
            pinned: 'left',
          },
          {
            field: 'lic_name',
            headerName: this.dict.HEADER_FEATURE,
            width: 110,
            pinned: 'left',
          },
          {
            field: 'date',
            headerName: this.dict.HEADER_DATE,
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
          {
            field: 'li_holi',
            headerName: 'Holiday',
            width: 66,
          },
          {
            field: 'qty_i',
            headerName: this.dict.HEADER_ISSUED,
            width: 100,
            filter: 'agNumberColumnFilter',
            valueFormatter: (params: any) => this.gbl.numberWithCommas(params.data?.qty_i),
          },
          {
            field: 'qty_r',
            headerName: this.dict.HEADER_RESERVED,
            wrapHeaderText: true,
            width: 90,
            filter: 'agNumberColumnFilter',
            valueFormatter: (params: any) => this.gbl.numberWithCommas(params.data?.qty_r),
          },

          {
            field: 'qty_db',
            headerName: this.dict.HEADER_DAY_BORROW,
            wrapHeaderText: true,
            width: 80,
            filter: 'agNumberColumnFilter',
            valueFormatter: (params: any) => this.gbl.numberWithCommas(params.data?.qty_db),
          },
          {
            groupId: 'dayPeak',
            headerName: this.dict.HEADER_DAY_PEAK,
            children: [
              {
                field: 'qty_dp',
                headerName: this.dict.HEADER_QUANTITY,
                width: 90,
                filter: 'agNumberColumnFilter',
                valueFormatter: (params: any) => this.gbl.numberWithCommas(params.data?.qty_dp),
              },
              {
                field: 'p_dp',
                headerName: this.dict.HEADER_PERCENTAGE,
                width: 60,
                filter: 'agNumberColumnFilter',
                valueFormatter: this.gbl.statusPercentFormatter,
              },
            ],
          },

          {
            groupId: 'dayAvg',
            headerName: this.dict.HEADER_DAY_AVG,
            children: [
              {
                field: 'qty_da',
                headerName: this.dict.HEADER_QUANTITY,
                width: 90,
                filter: 'agNumberColumnFilter',
                valueFormatter: (params: any) => this.gbl.numberWithCommas(params.data?.qty_da),
              },
              {
                field: 'p_da',
                headerName: this.dict.HEADER_PERCENTAGE,
                width: 60,
                filter: 'agNumberColumnFilter',
                valueFormatter: this.gbl.statusPercentFormatter,
              },
            ],
          },
          {
            groupId: 'dayWorkPeak',
            headerName: this.dict.HEADER_WORK_PEAK,
            children: [
              {
                field: 'qty_wp',
                headerName: this.dict.HEADER_QUANTITY,
                width: 90,
                filter: 'agNumberColumnFilter',
                valueFormatter: (params: any) => this.gbl.numberWithCommas(params.data?.qty_wp),
              },
              {
                field: 'p_wp',
                headerName: this.dict.HEADER_PERCENTAGE,
                width: 60,
                filter: 'agNumberColumnFilter',
                valueFormatter: this.gbl.statusPercentFormatter,
              },
            ],
          },
          {
            groupId: 'dayWorkAvg',
            headerName: this.dict.HEADER_WORK_AVG,
            children: [
              {
                field: 'qty_wa',
                headerName: this.dict.HEADER_QUANTITY,
                width: 90,
                filter: 'agNumberColumnFilter',
                hide: true,
                valueFormatter: (params: any) => this.gbl.numberWithCommas(params.data?.qty_wa),
              },
              {
                field: 'p_wa',
                headerName: this.dict.HEADER_PERCENTAGE,
                width: 60,
                filter: 'agNumberColumnFilter',
                hide: true,
                valueFormatter: this.gbl.statusPercentFormatter,
              },
            ],
          },
          {
            groupId: 'hours',
            headerName: this.dict.HEADER_LICENSE_HOURS + ' - ' + this.gbl.usagePerDay() + ' Hrs',
            children: [
              {
                field: 'tot_du_q',
                headerName: this.dict.HEADER_USED,
                width: 90,
                filter: 'agNumberColumnFilter',
                valueFormatter: (params: any) => this.gbl.valueFormat(params.data?.tot_du_q),
              },
              {
                field: 'tlh_24',
                headerName: this.dict.HEADER_AVAILABLE,
                wrapHeaderText: true,
                width: 100,
                filter: 'agNumberColumnFilter',
                valueFormatter: (params: any) =>
                  this.gbl.valueFormat((params.data?.tlh_24 * Number(this.gbl.usagePerDay())) / 24),
              },

              {
                headerName: this.dict.HEADER_PERCENTAGE,
                width: 75,
                filter: 'agNumberColumnFilter',
                valueGetter: (params: any) => {
                  if (!params.data || !params.data?.tlh_24) return null;
                  const available = (params.data?.tlh_24 * Number(this.gbl.usagePerDay())) / 24;
                  if (!available) return null;
                  return (params.data?.tot_du_q * 100) / available;
                },
                valueFormatter: this.gbl.statusPercentFormatter,
              },
            ],
          },

          {
            field: 'di',
            headerName: this.dict.HEADER_USER,
            width: 60,
            filter: 'agNumberColumnFilter',
            valueFormatter: (params: any) => this.gbl.numberWithCommas(params.data?.di),
          },

          {
            field: 'de',
            headerName: this.dict.HEADER_DENIAL_COUNT,
            wrapHeaderText: true,
            width: 75,
            filter: 'agNumberColumnFilter',
            valueFormatter: (params: any) => this.gbl.numberWithCommas(params.data?.de),
            hide: true,
          },
          {
            field: 'ad',
            headerName: this.dict.HEADER_DENIAL_USERS,
            wrapHeaderText: true,
            width: 75,
            filter: 'agNumberColumnFilter',
            valueFormatter: (params: any) => this.gbl.numberWithCommas(params.data?.ad),
            hide: true,
          },
          {
            field: 'td',
            headerName: this.dict.HEADER_TRUE_DENIAL,
            wrapHeaderText: true,
            width: 75,
            filter: 'agNumberColumnFilter',
            valueFormatter: (params: any) => this.gbl.numberWithCommas(params.data?.td),
          },
        ];
        break;
      case 'Merge':
        cols = [
          {
            field: 'lic',
            headerName: this.dict.HEADER_LICENSE,
            width: 120,
            pinned: 'left',
            hide: true,
            suppressColumnsToolPanel: true,
            suppressFiltersToolPanel: true,
          },
          {
            field: 'lic_name',
            headerName: this.dict.HEADER_LICENSE,
            width: 120,
            pinned: 'left',
            hide: true,
            suppressColumnsToolPanel: true,
            suppressFiltersToolPanel: true,
          },

          {
            groupId: 'last',
            headerName: this.dict.HEADER_LAST,
            children: [
              {
                field: 'qty_i',
                headerName: this.dict.HEADER_ISSUED,
                width: 100,
                filter: 'agNumberColumnFilter',
                valueFormatter: (params: any) => this.gbl.numberWithCommas(params.data?.qty_i),
              },
              {
                field: 'qty_r',
                headerName: this.dict.HEADER_RESERVED,
                wrapHeaderText: true,
                width: 90,
                filter: 'agNumberColumnFilter',
                valueFormatter: (params: any) => this.gbl.numberWithCommas(params.data?.qty_r),
              },
            ],
          },
          {
            groupId: 'dayPeak',
            headerName: this.dict.HEADER_DAY_PEAK,
            children: [
              {
                field: 'qty_dp',
                headerName: this.dict.HEADER_QUANTITY,
                width: 90,
                filter: 'agNumberColumnFilter',
                valueFormatter: (params: any) => this.gbl.numberWithCommas(params.data?.qty_dp),
              },
              {
                field: 'p_dp',
                headerName: this.dict.HEADER_PERCENTAGE,
                width: 60,
                filter: 'agNumberColumnFilter',
                valueFormatter: this.gbl.statusPercentFormatter,
              },
            ],
          },

          {
            groupId: 'dayPeakMean',
            headerName: this.dict.HEADER_DAY_PEAK_MEAN,
            children: [
              {
                field: 'qty_dpm',
                headerName: this.dict.HEADER_QUANTITY,
                width: 90,
                filter: 'agNumberColumnFilter',
                hide: true,
                valueFormatter: (params: any) => this.gbl.numberWithCommas(params.data?.qty_dpm),
              },
              {
                field: 'p_dpm',
                headerName: this.dict.HEADER_PERCENTAGE,
                width: 60,
                filter: 'agNumberColumnFilter',
                hide: true,
                valueFormatter: this.gbl.statusPercentFormatter,
              },
            ],
          },

          {
            groupId: 'dayWorkPeak',
            headerName: this.dict.HEADER_WORK_PEAK,
            children: [
              {
                field: 'qty_wp',
                headerName: this.dict.HEADER_QUANTITY,
                width: 90,
                filter: 'agNumberColumnFilter',
                valueFormatter: (params: any) => this.gbl.numberWithCommas(params.data?.qty_wp),
              },
              {
                field: 'p_wp',
                headerName: this.dict.HEADER_PERCENTAGE,
                width: 60,
                filter: 'agNumberColumnFilter',
                valueFormatter: this.gbl.statusPercentFormatter,
              },
            ],
          },
          {
            groupId: 'dayWorkPeakMean',
            headerName: this.dict.HEADER_WORK_PEAK_MEAN,
            children: [
              {
                field: 'qty_wpm',
                headerName: this.dict.HEADER_QUANTITY,
                width: 80,
                filter: 'agNumberColumnFilter',
                hide: true,
                valueFormatter: (params: any) => this.gbl.numberWithCommas(params.data?.qty_wpm),
              },
              {
                field: 'p_wpm',
                headerName: this.dict.HEADER_PERCENTAGE,
                width: 60,
                filter: 'agNumberColumnFilter',
                hide: true,
                valueFormatter: this.gbl.statusPercentFormatter,
              },
            ],
          },
          {
            groupId: 'lichours',
            headerName: this.dict.HEADER_LICENSE_HOURS + ' - ' + this.gbl.usagePerDay() + ' Hrs',
            children: [
              {
                field: 'tot_du_q',
                headerName: this.dict.HEADER_USED,
                wrapHeaderText: true,
                width: 90,
                valueFormatter: (params: any) => this.gbl.valueFormat(params.data?.tot_du_q),
              },
              {
                field: 'tlh_24',
                headerName: this.dict.HEADER_AVAILABLE,
                wrapHeaderText: true,
                width: 100,
                valueFormatter: (params: any) =>
                  this.gbl.valueFormat((params.data?.tlh_24 * Number(this.gbl.usagePerDay())) / 24),
              },
              {
                headerName: this.dict.HEADER_PERCENTAGE,
                wrapHeaderText: true,
                width: 75,
                filter: 'agNumberColumnFilter',
                valueGetter: (params: any) => {
                  if (!params.data || !params.data?.tlh_24) return null;
                  const available = (params.data?.tlh_24 * Number(this.gbl.usagePerDay())) / 24;
                  if (!available) return null;
                  return (params.data?.tot_du_q * 100) / available;
                },
                valueFormatter: this.gbl.statusPercentFormatter,
              },
            ],
          },
          {
            field: 'du',
            headerName: this.dict.HEADER_USER,
            wrapHeaderText: true,
            width: 70,
            filter: 'agNumberColumnFilter',
            valueFormatter: (params: any) => this.gbl.numberWithCommas(params.data?.du),
          },
          {
            field: 'ndivn',
            headerName: 'Division',
            width: 70,
            filter: 'agNumberColumnFilter',
            valueFormatter: (params: any) => this.gbl.numberWithCommas(params.data?.ndivn),
          },
          {
            field: 'ndept',
            headerName: 'Department',
            width: 70,
            filter: 'agNumberColumnFilter',
            valueFormatter: (params: any) => this.gbl.numberWithCommas(params.data?.ndept),
          },
          {
            field: 'td',
            headerName: this.dict.HEADER_TRUE_DENIAL,
            wrapHeaderText: true,
            width: 70,
            filter: 'agNumberColumnFilter',
            valueFormatter: (params: any) => this.gbl.numberWithCommas(params.data?.td),
          },
          {
            field: 'count_days',
            headerName: this.dict.HEADER_LICENSE_DAYS,
            wrapHeaderText: true,
            width: 70,
            filter: 'agNumberColumnFilter',
            valueFormatter: (params: any) => {
              try {
                return this.gbl.numberWithCommas(params.data?.count_days);
              } catch (error) {}
            },
          },
          {
            field: 'expiry',
            headerName: this.dict.HEADER_EXPIRY_DATE,
            width: 100,
          },
          {
            field: 'status',
            headerName: this.dict.HEADER_INSTALL_STATUS,
            wrapHeaderText: true,
            width: 80,
          },
        ];
        break;
      case 'License Month': {
        const months = this.getMonthList(this.gbl.statusStartDate(), this.gbl.statusEndDate());
        const hrs = Number(this.gbl.usagePerDay()) || 24;
        cols = [
          {
            field: 'expiry',
            headerName: this.dict.HEADER_EXPIRY_DATE,
            width: 100,
            pinned: 'left',
          },
          {
            field: 'l_qty_i',
            headerName: this.dict.HEADER_LAST_ISSUED_FULL,
            width: 100,
            pinned: 'left',
            filter: 'agNumberColumnFilter',
            valueFormatter: (params: any) => this.gbl.numberWithCommas(params.data?.l_qty_i),
          },
          {
            field: 'status',
            headerName: this.dict.HEADER_STATUS,
            width: 95,
            pinned: 'left',
          },
          {
            groupId: 'qtyDayPeak',
            headerName: this.dict.HEADER_DAY_PEAK,
            children: months.map((m) => ({
              field: `${m}_dp`,
              headerName: m,
              width: 90,
              hide: true,
              filter: 'agNumberColumnFilter',
              valueFormatter: (params: any) => this.gbl.valueFormat(params.data?.[`${m}_dp`]),
            })),
          },
          {
            groupId: 'perctagePeak',
            headerName: this.dict.HEADER_DAY_PEAK_PERCENTAGE,
            children: months.map((m) => ({
              field: `${m}_pdp`,
              headerName: m,
              width: 90,
              filter: 'agNumberColumnFilter',
              valueFormatter: this.gbl.statusPercentFormatter,
            })),
          },
          {
            groupId: 'qtyTlh',
            headerName: this.dict.HEADER_LICENSE_HOURS,
            children: months.map((m) => ({
              colId: `${m}_ntlh`,
              headerName: m,
              width: 90,
              hide: true,
              filter: 'agNumberColumnFilter',
              valueGetter: (params: any) => (Number(params.data?.[`${m}_tlh`] ?? 0) * hrs) / 24,
              valueFormatter: (params: any) => this.gbl.valueFormat(params.value),
            })),
          },
          {
            groupId: 'percentagethl',
            headerName: this.dict.HEADER_LICENSE_HOURS_PERCENTAGE,
            children: months.map((m) => ({
              colId: `${m}_ptlh`,
              headerName: m,
              width: 90,
              filter: 'agNumberColumnFilter',
              valueGetter: (params: any) => {
                const ntlh = (Number(params.data?.[`${m}_tlh`] ?? 0) * hrs) / 24;
                const du = Number(params.data?.[`${m}_du`] ?? 0);
                return ntlh > 0 ? Number(((du * 100) / ntlh).toFixed(1)) : 0;
              },
              valueFormatter: this.gbl.statusPercentFormatter,
            })),
          },
        ] as (ColDef | ColGroupDef)[];
        break;
      }
      case 'Percentile':
        cols = [
          {
            field: 'l_qty_i',
            headerName: this.dict.HEADER_LAST_ISSUED_FULL,
            width: 90,
            filter: 'agNumberColumnFilter',
            valueFormatter: (params: any) => this.gbl.numberWithCommas(params.data?.l_qty_i),
          },
          {
            groupId: 'days',
            headerName: this.dict.HEADER_DAY_PEAK,
            children: [
              {
                field: 'dp',
                headerName: this.dict.HEADER_QUANTITY,
                width: 100,
                filter: 'agNumberColumnFilter',
                valueFormatter: (params: any) => this.gbl.numberWithCommas(params.data?.dp),
              },
              {
                field: 'nod_dp',
                headerName: this.dict.HEADER_NOD,
                wrapHeaderText: true,
                width: 120,
                filter: 'agNumberColumnFilter',
                valueFormatter: (params: any) => this.gbl.numberWithCommas(params.data?.nod_dp),
              },
            ],
          },
          {
            groupId: 'percentile',
            headerName: this.dict.HEADER_PERCENTILE + ' - ' + this.gbl.percentile(),
            children: [
              {
                field: 'percentile_dp',
                headerName: this.dict.HEADER_QUANTITY,
                wrapHeaderText: true,
                width: 120,
                filter: 'agNumberColumnFilter',
                valueFormatter: (params: any) =>
                  this.gbl.numberWithCommas(params.data?.percentile_dp),
              },
              {
                field: 'nod_percentile_dp',
                headerName: this.dict.HEADER_NOD,
                wrapHeaderText: true,
                width: 120,
                filter: 'agNumberColumnFilter',
                valueFormatter: (params: any) =>
                  this.gbl.numberWithCommas(params.data?.nod_percentile_dp),
              },
            ],
          },
          {
            field: 'nod',
            headerName: this.dict.HEADER_TOTAL_DAYS,
            wrapHeaderText: true,
            width: 90,
            filter: 'agNumberColumnFilter',
            valueFormatter: (params: any) => this.gbl.numberWithCommas(params.data?.nod),
          },
          {
            field: 'expiry',
            headerName: this.dict.HEADER_EXPIRY_DATE,
            width: 100,
          },
          {
            field: 'status',
            headerName: this.dict.HEADER_STATUS,
            width: 80,
          },
        ];
        break;
      case 'Usage': {
        const uType = this.selectedType();
        cols = [
          {
            field: 'sno',
            headerName: this.dict.HEADER_SERIALNO,
            width: 60,
            lockPosition: 'left',
            menuTabs: [],
            valueGetter: 'node.rowIndex+1',
            filter: false,
          },
          ...(uType == 'Svr-Ftr' || uType == 'Ftr'
            ? [
                {
                  field: 'sw',
                  headerName: this.dict.HEADER_SOFTWARE,
                  width: 100,
                },
              ]
            : []),

          ...(uType == 'Svr-Ftr'
            ? [
                {
                  field: 'server',
                  headerName: this.dict.HEADER_SERVER,
                  width: 150,
                },
              ]
            : []),

          ...(uType == 'Svr-Ftr'
            ? [
                {
                  field: 'location',
                  headerName: this.dict.HEADER_LOCATION,
                  width: 100,
                  hide: true,
                },
              ]
            : []),

          ...(uType == 'Svr-Ftr' || uType == 'Ftr'
            ? [
                {
                  field: 'lic',
                  headerName: this.dict.HEADER_LICENSE,
                  width: 150,
                  hide: true,
                },
                {
                  field: 'lic_name',
                  headerName: this.dict.HEADER_FEATURE,
                  width: 150,
                },
                {
                  field: 'asset_info',
                  headerName: this.dict.HEADER_ASSET_INFO,
                  width: 120,
                  hide: true,
                },
              ]
            : []),

          {
            groupId: 'user',
            headerName: this.dict.HEADER_USER,
            children: [
              {
                field: ('' as string) == 'y' ? '' : 'user_id',
                headerName: this.dict.HEADER_USERID,
                width: 100,
                valueGetter: (params: any) => {
                  try {
                    if (('' as string) == 'y') {
                      return 'GDPR';
                    } else {
                      return params.data?.user_id;
                    }
                  } catch (error) {}
                },
              },
              {
                field: ('' as string) == 'y' ? '' : 'user_name',
                headerName: this.dict.HEADER_USERNAME,
                width: 130,
                valueGetter: (params: any) => {
                  try {
                    if (('' as string) == 'y') {
                      return 'GDPR';
                    } else {
                      return params.data?.user_name;
                    }
                  } catch (error) {}
                },
              },
              {
                field: 'region',
                headerName: 'Region',
                width: 100,
              },
              {
                field: 'country',
                headerName: 'Country',
                width: 150,
              },
              {
                field: 'divn',
                headerName: 'Division',
                width: 150,
              },
              {
                field: 'dept',
                headerName: 'Department',
                width: 150,
              },
              {
                field: 'section',
                headerName: 'Section',
                width: 150,
              },
              {
                field: 'rpt_id',
                headerName: this.dict.HEADER_REPORTING_ID,
                width: 150,
              },
              {
                field: 'city',
                headerName: 'City',
                width: 150,
              },
              {
                field: 'state',
                headerName: 'State',
                width: 150,
              },
              {
                field: 'bldg',
                headerName: this.dict.HEADER_BUILDING,
                width: 150,
              },
            ],
          },
          ...(uType == 'Svr-Ftr' || uType == 'Ftr'
            ? [
                {
                  groupId: 'group',
                  headerName: 'Group',
                  children: [
                    {
                      field: 'g_type',
                      headerName: this.dict.HEADER_GROUPTYPE,
                      width: 100,
                      hide: true,
                    },
                    {
                      field: 'g_name',
                      headerName: this.dict.HEADER_GROUPNAME,
                      width: 150,
                      hide: true,
                    },
                  ],
                },
                {
                  field: 'ver',
                  headerName: this.dict.HEADER_VERSION,
                  width: 100,
                },
                {
                  field: 'lic_type',
                  headerName: this.dict.HEADER_LICENSE_TYPE,
                  width: 150,
                  hide: true,
                },
              ]
            : []),

          {
            field: ('' as string) == 'y' ? '' : 'wksn',
            headerName: this.dict.HEADER_COMPUTER,
            width: 150,
            valueGetter: (params: any) => {
              try {
                if (('' as string) == 'y') {
                  return 'GDPR';
                } else {
                  return params.data?.wksn;
                }
              } catch (error) {}
            },
          },
          {
            groupId: 'hours',
            headerName: this.dict.HEADER_LICENSE_HOURS + ' - ' + this.gbl.usagePerDay() + ' Hrs',
            children: [
              {
                field: 'du',
                headerName: this.dict.HEADER_USED,
                width: 100,
                filter: 'agNumberColumnFilter',
                valueFormatter: (params: any) => {
                  try {
                    return this.gbl.valueFormat(params.data?.du);
                  } catch (error) {}
                },
              },
              {
                colId: 'c_du',
                headerName: this.dict.HEADER_PERCENTAGE,
                width: 90,
                filter: 'agNumberColumnFilter',
                valueGetter: (params: any) => {
                  const du = Number(params.data?.du ?? 0);
                  const total =
                    Number(params.data?.count_days ?? 0) * Number(this.gbl.usagePerDay());
                  return total > 0 ? Number(((du * 100) / total).toFixed(1)) : 0;
                },
                valueFormatter: this.gbl.statusPercentFormatter,
              },
              {
                field: 'avg_du',
                headerName: this.dict.HEADER_AVERAGE,
                width: 100,
                filter: 'agNumberColumnFilter',
                valueFormatter: (params: any) => {
                  try {
                    return this.gbl.numberWithCommas(params.data?.avg_du);
                  } catch (error) {}
                },
              },
            ],
          },
          {
            groupId: 'count',
            headerName: 'Count',
            children: [
              {
                field: 'count_days',
                headerName:
                  uType == 'Svr-Ftr' ? this.dict.HEADER_DAYS : this.dict.HEADER_LICENSE_DAYS,
                width: uType == 'Svr-Ftr' ? 90 : 120,
                filter: 'agNumberColumnFilter',
                valueFormatter: (params: any) => {
                  try {
                    return this.gbl.numberWithCommas(params.data?.count_days);
                  } catch (error) {}
                },
              },
              {
                field: 'session',
                headerName: this.dict.HEADER_SESSION,
                width: 90,
                filter: 'agNumberColumnFilter',
                valueFormatter: (params: any) => {
                  try {
                    return this.gbl.numberWithCommas(params.data?.session);
                  } catch (error) {}
                },
              },
            ],
          },
        ];
        break;
      }
      case 'Utilization and Hours':
        cols = [
          { headerName: '#', width: 60, valueGetter: 'node.rowIndex+1', pinned: 'left' },
          { field: 'sw', headerName: 'Software' },
          { field: 'server' },
          { field: 'location' },
          { field: 'lic', headerName: 'Feature' },
          { field: 'lic_name', headerName: 'Feature Name' },
          { field: 'asset_info' },
          {
            headerName: 'Organization',
            children: ['region', 'country', 'divn', 'dept', 'section', 'city', 'state', 'bldg'].map(
              (field) => ({ field }),
            ),
          },
          {
            headerName: 'Group',
            children: [
              { field: 'g_type', headerName: 'Type' },
              { field: 'g_name', headerName: 'Name' },
            ],
          },
          { field: 'ver', headerName: 'Version' },
          { field: 'lic_type', headerName: 'License Type' },
          {
            headerName: 'Start',
            children: [
              { field: 's_date', headerName: 'Date' },
              { field: 's_time', headerName: 'Time' },
            ],
          },
          { field: 'date' },
          {
            headerName: 'Time',
            children: [
              { field: 'o_time', headerName: 'Out' },
              { field: 'i_time', headerName: 'In' },
            ],
          },
          { field: 'holi_date', headerName: 'Holiday' },
          { field: 'qty_u', headerName: 'Used' },
          { field: 'qty_b', headerName: 'Borrow' },
          {
            headerName: 'Duration',
            children: [
              { field: 'du', headerName: 'Total' },
              { field: 'p_du', headerName: 'Total %' },
              { field: 'dw', headerName: 'Work' },
              { field: 'p_dw', headerName: 'Work %' },
            ],
          },
        ];
        break;
      case 'Checkout User':
        cols = [
          {
            field: 'sno',
            headerName: this.dict.HEADER_SERIALNO,
            width: 60,
            lockPosition: 'left',
            menuTabs: [],
            valueGetter: 'node.rowIndex+1',
            filter: false,
            pinned: 'left',
          },
          {
            field: 'sw',
            headerName: this.dict.HEADER_SOFTWARE,
            width: 110,
            pinned: 'left',
          },
          {
            field: 'server',
            headerName: this.dict.HEADER_SERVER,
            width: 130,
            pinned: 'left',
          },
          {
            field: 'lic',
            headerName: this.dict.HEADER_LICENSE,
            width: 110,
            hide: true,
            pinned: 'left',
          },
          {
            field: 'lic_name',
            headerName: this.dict.HEADER_FEATURE,
            width: 110,
            pinned: 'left',
          },
          {
            groupId: 'user',
            headerName: this.dict.HEADER_USER,
            children: [
              {
                field: ('' as string) == 'y' ? '' : 'user_id',
                headerName: this.dict.HEADER_USERID,
                width: 100,
                valueGetter: (params: any) => {
                  if (('' as string) == 'y') {
                    return 'GDPR';
                  } else {
                    return params.data?.user_id;
                  }
                },
              },
              {
                field: ('' as string) == 'y' ? '' : 'user_name',
                headerName: this.dict.HEADER_USERNAME,
                width: 130,
                valueGetter: (params: any) => {
                  if (('' as string) == 'y') {
                    return 'GDPR';
                  } else {
                    return params.data?.user_name;
                  }
                },
              },

              {
                field: 'region',
                headerName: 'Region',
                width: 100,
              },
              {
                field: 'country',
                headerName: 'Country',
                width: 150,
              },
              {
                field: 'divn',
                headerName: 'Division',
                width: 150,
              },
              {
                field: 'dept',
                headerName: 'Department',
                width: 150,
              },
              {
                field: 'section',
                headerName: 'Section',
                width: 150,
              },
              {
                field: 'rpt_id',
                headerName: this.dict.HEADER_REPORTING_ID,
                width: 150,
              },
              {
                field: 'city',
                headerName: 'City',
                width: 150,
              },
              {
                field: 'state',
                headerName: 'State',
                width: 150,
              },
              {
                field: 'bldg',
                headerName: 'Building',
                width: 150,
              },
            ],
          },
          {
            field: ('' as string) == 'y' ? '' : 'wksn',
            headerName: this.dict.HEADER_COMPUTER,
            width: 140,
            valueGetter: (params: any) => {
              if (('' as string) == 'y') {
                return 'GDPR';
              } else {
                return params.data?.wksn;
              }
            },
          },
          {
            field: 'asset_info',
            headerName: this.dict.HEADER_ASSET_INFO,
            width: 120,
            hide: true,
          },
          {
            groupId: 'group',
            headerName: 'Group',
            children: [
              {
                field: 'g_type',
                headerName: this.dict.HEADER_GROUPTYPE,
                width: 100,
                hide: true,
              },
              {
                field: 'g_name',
                headerName: this.dict.HEADER_GROUPNAME,
                width: 150,
                hide: true,
              },
            ],
          },
          {
            field: 'ver',
            headerName: this.dict.HEADER_VERSION,
            width: 100,
            hide: true,
          },
          {
            field: 'lic_type',
            headerName: this.dict.HEADER_LICENSE_TYPE,
            width: 150,
            hide: true,
          },

          {
            groupId: 'sdate',
            headerName: this.dict.HEADER_START,
            children: [
              {
                field: 's_date',
                headerName: this.dict.HEADER_DATE,
                width: 100,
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
                field: 's_time',
                headerName: this.dict.HEADER_TIME,
                width: 100,
              },
            ],
          },
          {
            groupId: 'udate',
            headerName: 'Last Updated',
            children: [
              {
                field: 'u_date',
                headerName: this.dict.HEADER_DATE,
                width: 95,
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
                field: 'u_time',
                headerName: this.dict.HEADER_TIME,
                width: 90,
              },
            ],
          },
          {
            field: 'du',
            headerName: this.dict.HEADER_HOURS_USED,
            width: 110,
            filter: 'agNumberColumnFilter',
            valueFormatter: (params: any) => {
              try {
                return this.gbl.numberWithCommas(params.data?.du);
              } catch (error) {}
            },
          },
          {
            field: 'lic_hrs',
            headerName: this.dict.HEADER_LICENSE_HOURS,
            width: 130,
            filter: 'agNumberColumnFilter',
            valueFormatter: (params: any) => {
              try {
                return this.gbl.valueFormat(params.data?.lic_hrs);
              } catch (error) {}
            },
          },
          {
            field: 'qty_u',
            headerName: this.dict.HEADER_USED,
            width: 90,
            filter: 'agNumberColumnFilter',
            valueFormatter: (params: any) => {
              try {
                return this.gbl.numberWithCommas(params.data?.qty_u);
              } catch (error) {}
            },
          },
          {
            field: 'qty_b',
            headerName: this.dict.HEADER_BORROW,
            width: 90,
            filter: 'agNumberColumnFilter',
            valueFormatter: (params: any) => {
              try {
                return this.gbl.numberWithCommas(params.data?.qty_b);
              } catch (error) {}
            },
          },
        ];
        break;
      case 'Long Duration':
        cols = [
          {
            field: 'sno',
            headerName: this.dict.HEADER_SERIALNO,
            width: 60,
            lockPosition: 'left',
            menuTabs: [],
            valueGetter: 'node.rowIndex+1',
            filter: false,
            pinned: 'left',
          },

          {
            field: 'sw',
            headerName: this.dict.HEADER_SOFTWARE,
            width: 110,
            pinned: 'left',
          },
          {
            field: 'server',
            headerName: this.dict.HEADER_SERVER,
            width: 130,
            pinned: 'left',
          },
          {
            field: 'lic',
            headerName: this.dict.HEADER_LICENSE,
            width: 110,
            hide: true,
            pinned: 'left',
          },
          {
            field: 'lic_name',
            headerName: this.dict.HEADER_FEATURE,
            width: 110,
            pinned: 'left',
          },
          {
            groupId: 'user',
            headerName: this.dict.HEADER_USER,
            children: [
              {
                field: ('' as string) == 'y' ? '' : 'user_id',
                headerName: this.dict.HEADER_USERID,
                width: 100,
                valueGetter: (params: any) => {
                  if (('' as string) == 'y') {
                    return 'GDPR';
                  } else {
                    return params.data?.user_id;
                  }
                },
              },
              {
                field: ('' as string) == 'y' ? '' : 'user_name',
                headerName: this.dict.HEADER_USERNAME,
                width: 130,
                valueGetter: (params: any) => {
                  if (('' as string) == 'y') {
                    return 'GDPR';
                  } else {
                    return params.data?.user_name;
                  }
                },
              },

              {
                field: 'region',
                headerName: 'Region',
                width: 100,
              },
              {
                field: 'country',
                headerName: 'Country',
                width: 150,
              },
              {
                field: 'divn',
                headerName: 'Division',
                width: 150,
              },
              {
                field: 'dept',
                headerName: 'Department',
                width: 150,
              },
              {
                field: 'section',
                headerName: 'Section',
                width: 150,
              },
              {
                field: 'rpt_id',
                headerName: this.dict.HEADER_REPORTING_ID,
                width: 150,
              },
              {
                field: 'city',
                headerName: 'City',
                width: 150,
              },
              {
                field: 'state',
                headerName: 'State',
                width: 150,
              },
              {
                field: 'bldg',
                headerName: 'Building',
                width: 150,
              },
            ],
          },
          {
            field: ('' as string) == 'y' ? '' : 'wksn',
            headerName: this.dict.HEADER_COMPUTER,
            width: 140,
            valueGetter: (params: any) => {
              if (('' as string) == 'y') {
                return 'GDPR';
              } else {
                return params.data?.wksn;
              }
            },
          },
          {
            field: 'asset_info',
            headerName: this.dict.HEADER_ASSET_INFO,
            width: 120,
            hide: true,
          },
          {
            groupId: 'group',
            headerName: 'Group',
            children: [
              {
                field: 'g_type',
                headerName: this.dict.HEADER_GROUPTYPE,
                width: 100,
                hide: true,
              },
              {
                field: 'g_name',
                headerName: this.dict.HEADER_GROUPNAME,
                width: 150,
                hide: true,
              },
            ],
          },
          {
            field: 'ver',
            headerName: this.dict.HEADER_VERSION,
            width: 100,
            hide: true,
          },
          {
            field: 'lic_type',
            headerName: this.dict.HEADER_LICENSE_TYPE,
            width: 150,
            hide: true,
          },
          {
            field: 'qty_u',
            headerName: this.dict.HEADER_USED,
            width: 90,
            filter: 'agNumberColumnFilter',
            valueFormatter: (params: any) => {
              try {
                return this.gbl.numberWithCommas(params.data?.qty_u);
              } catch (error) {}
            },
          },
          {
            field: 'qty_b',
            headerName: this.dict.HEADER_BORROW,
            width: 90,
            hide: true,
            filter: 'agNumberColumnFilter',
            valueFormatter: (params: any) => {
              try {
                return this.gbl.numberWithCommas(params.data?.qty_b);
              } catch (error) {}
            },
          },
          {
            groupId: 'sdate',
            headerName: this.dict.HEADER_START,
            children: [
              {
                field: 's_date',
                headerName: this.dict.HEADER_DATE,
                width: 100,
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
                field: 's_time',
                headerName: this.dict.HEADER_TIME,
                width: 100,
              },
            ],
          },
          {
            groupId: 'udate',
            headerName: 'Last Updated',
            children: [
              {
                field: 'u_date',
                headerName: this.dict.HEADER_DATE,
                width: 95,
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
                field: 'u_time',
                headerName: this.dict.HEADER_TIME,
                width: 90,
              },
            ],
          },
          {
            field: 'du',
            headerName: this.dict.HEADER_HOURS_USED,
            width: 110,
            filter: 'agNumberColumnFilter',
            valueFormatter: (params: any) => {
              try {
                return this.gbl.valueFormat(params.data?.du);
              } catch (error) {}
            },
          },
        ];
        break;
      case 'Denial':
        cols = [
          {
            field: 'sno',
            headerName: this.dict.HEADER_SERIALNO,
            width: 60,
            lockPosition: 'left',
            menuTabs: [],
            valueGetter: 'node.rowIndex+1',
            filter: false,
          },
          {
            field: 'sw',
            headerName: this.dict.HEADER_SOFTWARE,
            width: 100,
          },
          {
            field: 'server',
            headerName: this.dict.HEADER_SERVER,
            width: 150,
          },
          {
            field: 'location',
            headerName: this.dict.HEADER_LOCATION,
            width: 100,
            hide: true,
          },
          {
            field: 'lic',
            headerName: this.dict.HEADER_LICENSE,
            width: 150,
            hide: true,
          },
          {
            field: 'lic_name',
            headerName: this.dict.HEADER_FEATURE,
            width: 150,
          },
          {
            groupId: 'user',
            headerName: this.dict.HEADER_USER,
            children: [
              {
                field: ('' as string) == 'y' ? '' : 'user_id',
                headerName: this.dict.HEADER_USERID,
                width: 100,
                valueGetter: (params: any) => {
                  if (('' as string) == 'y') {
                    return 'GDPR';
                  } else {
                    return params.data?.user_id;
                  }
                },
              },
              {
                field: ('' as string) == 'y' ? '' : 'user_name',
                headerName: this.dict.HEADER_USERNAME,
                width: 130,
                valueGetter: (params: any) => {
                  if (('' as string) == 'y') {
                    return 'GDPR';
                  } else {
                    return params.data?.user_name;
                  }
                },
                hide: true,
              },

              {
                field: 'region',
                headerName: 'Region',
                width: 100,
                hide: true,
              },
              {
                field: 'country',
                headerName: 'Country',
                width: 150,
                hide: true,
              },
              {
                field: 'divn',
                headerName: 'Division',
                width: 150,
                hide: true,
              },
              {
                field: 'dept',
                headerName: 'Department',
                width: 150,
                hide: true,
              },
              {
                field: 'section',
                headerName: 'Section',
                width: 150,
                hide: true,
              },
              {
                field: 'rpt_id',
                headerName: this.dict.HEADER_REPORTING_ID,
                width: 150,
                hide: true,
              },
              {
                field: 'city',
                headerName: 'City',
                width: 150,
                hide: true,
              },
              {
                field: 'state',
                headerName: 'State',
                width: 150,
                hide: true,
              },
              {
                field: 'bldg',
                headerName: 'Building',
                width: 150,
                hide: true,
              },
            ],
          },
          {
            field: ('' as string) == 'y' ? '' : 'wksn',
            headerName: this.dict.HEADER_COMPUTER,
            width: 140,
            valueGetter: (params: any) => {
              if (('' as string) == 'y') {
                return 'GDPR';
              } else {
                return params.data?.wksn;
              }
            },
          },
          {
            groupId: 'group',
            headerName: 'Group',
            children: [
              {
                field: 'g_type',
                headerName: this.dict.HEADER_GROUPTYPE,
                width: 100,
                hide: true,
              },
              {
                field: 'g_name',
                headerName: this.dict.HEADER_GROUPNAME,
                width: 150,
                hide: true,
              },
            ],
          },
          {
            groupId: 'sdate',
            headerName: this.dict.HEADER_START,
            children: [
              {
                field: 's_date',
                headerName: this.dict.HEADER_DATE,
                width: 100,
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
                field: 's_time',
                headerName: this.dict.HEADER_TIME,
                width: 100,
              },
            ],
          },
          {
            field: 'true_de',
            headerName: this.dict.HEADER_TRUE_DENIAL,
            width: 120,
            valueFormatter: (params: any) => {
              try {
                return this.gbl.numberWithCommas(params.data?.de);
              } catch (error) {}
            },
          },
          {
            groupId: 'Major',
            headerName: 'Denial Code',
            children: [
              {
                field: 'denial_major_code',
                headerName: 'Major',
                width: 100,
              },
              {
                field: 'denial_full_code',
                headerName: 'Full',
                width: 90,
              },
            ],
          },
          {
            field: 'data',
            headerName: this.dict.HEADER_REASON,
            width: 550,
          },
        ];
        break;
      case 'Borrow':
        cols = [
          {
            field: 'sno',
            headerName: this.dict.HEADER_SERIALNO,
            width: 60,
            lockPosition: 'left',
            menuTabs: [],
            valueGetter: 'node.rowIndex+1',
            filter: false,
          },
          {
            field: 'sw',
            headerName: this.dict.HEADER_SOFTWARE,
            width: 100,
          },

          {
            field: 'server',
            headerName: this.dict.HEADER_SERVER,
            width: 150,
          },
          {
            field: 'location',
            headerName: this.dict.HEADER_LOCATION,
            width: 100,
            hide: true,
          },
          {
            field: 'lic',
            headerName: this.dict.HEADER_LICENSE,
            width: 150,
            hide: true,
          },
          {
            field: 'lic_name',
            headerName: this.dict.HEADER_FEATURE,
            width: 200,
          },
          {
            groupId: 'user',
            headerName: this.dict.HEADER_USER,
            children: [
              {
                field: ('' as string) == 'y' ? '' : 'user_id',
                headerName: this.dict.HEADER_USERID,
                width: 100,
                valueGetter: (params: any) => {
                  if (('' as string) == 'y') {
                    return 'GDPR';
                  } else {
                    return params.data?.user_id;
                  }
                },
              },
              {
                field: ('' as string) == 'y' ? '' : 'user_name',
                headerName: this.dict.HEADER_USERNAME,
                width: 130,
                valueGetter: (params: any) => {
                  if (('' as string) == 'y') {
                    return 'GDPR';
                  } else {
                    return params.data?.user_name;
                  }
                },
                hide: true,
              },

              {
                field: 'region',
                headerName: 'Region',
                width: 100,
                hide: true,
              },
              {
                field: 'country',
                headerName: 'Country',
                width: 150,
                hide: true,
              },
              {
                field: 'divn',
                headerName: 'Division',
                width: 150,
                hide: true,
              },
              {
                field: 'dept',
                headerName: 'Department',
                width: 150,
                hide: true,
              },
              {
                field: 'section',
                headerName: 'Section',
                width: 150,
                hide: true,
              },
              {
                field: 'rpt_id',
                headerName: this.dict.HEADER_REPORTING_ID,
                width: 150,
                hide: true,
              },
              {
                field: 'city',
                headerName: 'City',
                width: 150,
                hide: true,
              },
              {
                field: 'state',
                headerName: 'State',
                width: 150,
                hide: true,
              },
              {
                field: 'bldg',
                headerName: 'Building',
                width: 150,
                hide: true,
              },
            ],
          },
          {
            field: ('' as string) == 'y' ? '' : 'wksn',
            headerName: this.dict.HEADER_COMPUTER,
            width: 140,
            valueGetter: (params: any) => {
              if (('' as string) == 'y') {
                return 'GDPR';
              } else {
                return params.data?.wksn;
              }
            },
          },
          {
            groupId: 'group',
            headerName: 'Group',
            children: [
              {
                field: 'g_type',
                headerName: this.dict.HEADER_GROUPTYPE,
                width: 100,
                hide: true,
              },
              {
                field: 'g_name',
                headerName: this.dict.HEADER_GROUPNAME,
                width: 150,
                hide: true,
              },
            ],
          },
          {
            field: 'qty_u',
            headerName: this.dict.HEADER_USED,
            width: 90,
            filter: 'agNumberColumnFilter',
            valueFormatter: (params: any) => {
              try {
                return this.gbl.numberWithCommas(params.data?.qty_u);
              } catch (error) {}
            },
          },
          {
            groupId: 'sdate',
            headerName: this.dict.HEADER_START,
            children: [
              {
                field: 's_date',
                headerName: this.dict.HEADER_DATE,
                width: 100,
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
                field: 's_time',
                headerName: this.dict.HEADER_TIME,
                width: 100,
              },
            ],
          },
          {
            groupId: 'udate',
            headerName: 'Last Updated',
            children: [
              {
                field: 'u_date',
                headerName: this.dict.HEADER_DATE,
                width: 95,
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
                field: 'u_time',
                headerName: this.dict.HEADER_TIME,
                width: 90,
              },
            ],
          },
          {
            field: 'du',
            headerName: this.dict.HEADER_HOURS_USED,
            width: 110,
            filter: 'agNumberColumnFilter',
            valueFormatter: (params: any) => {
              try {
                return this.gbl.valueFormat(params.data?.du);
              } catch (error) {}
            },
          },
        ];
        break;
      default:
        cols = [];
    }
    return cols;
  });

  openBox(e: any) {
    const row = e?.data;
    if (!row) return;
    const ftr = String(row.lic_name || row.lic || '');
    const report = this.selectedReport();
    const isMergeParent = report === 'Merge' && e?.node?.level === 0;
    const isUtilParent =
      report === 'Utilization' && this.radioVal() === 'consolidated' && e?.node?.level === 0;
    const isParent = isMergeParent || isUtilParent;
    const match = this.parameters().find(
      (p) => (p.lic_name || p.lic) === ftr && (!row.server || p.server === row.server),
    );
    this.chartMeta.set({
      sw: String(row.sw || match?.sw || ''),
      svr: isParent ? '' : String(row.server || ''),
      ftr,
    });
    const data = isMergeParent
      ? this.parameters().map((p) => ({ svr: p.server, ftr: p.lic }))
      : isUtilParent
        ? this.parameters()
            .filter((p) => (p.lic_name || p.lic) === ftr)
            .map((p) => ({ svr: p.server, ftr: p.lic }))
        : [{ svr: String(row.server || ''), ftr: String(row.lic || ftr) }];
    const proc = isMergeParent
      ? 'r_report_view_1_utilization_merge_p_chart'
      : isUtilParent
        ? 'r_report_view_1_utilization_p_chart'
        : 'r_report_view_1_utilization_c_chart';
    const sql = `call esms_m.${proc}('${this.gbl.statusStartDate()}', '${this.gbl.statusEndDate()}', '${this.gbl.esc(JSON.stringify(data))}')`;

    this.chartTitle.set(row.server && !isParent ? `${ftr} - ${row.server}` : ftr);
    this.chartData.set([]);
    this.chartLoading.set(true);
    this.showChart.set(true);

    this.chartSub?.unsubscribe();
    this.chartSub = this.api.httpPost('post_view_call', { sql }).subscribe({
      next: (res: any) => {
        this.chartData.set(Array.isArray(res?.message) ? res.message : []);
        this.chartLoading.set(false);
      },
      error: () => {
        this.chartData.set([]);
        this.chartLoading.set(false);
      },
    });
  }

  private getReportSql(report: string, sDate: string, eDate: string, jsonParam: string): string {
    const holiday = this.tabState().workingDays ? '' : 'y';
    switch (report) {
      case 'Dashboard':
        return `call esms_m.r_report_view_1_dashboard('${sDate}', '${eDate}', '${holiday}', '${jsonParam}')`;
      case 'Utilization':
        return `call esms_m.r_report_view_1_utilization_${this.radioVal() === 'consolidated' ? 'p' : 'c'}('${sDate}', '${eDate}', '${holiday}', '${jsonParam}')`;
      case 'Group':
        return `call esms_m.r_report_view_1_group('${sDate}', '${eDate}', '${holiday}', '${jsonParam}')`;
      case 'Date':
        return `call esms_m.r_report_view_1_date('${sDate}', '${eDate}', '${jsonParam}')`;
      case 'Merge':
        return `call esms_m.r_report_view_1_utilization_merge_p('${sDate}', '${eDate}', '${holiday}', '${jsonParam}')`;
      case 'License Month':
        return `call esms_m.r_report_view_1_license_month('${sDate}', '${eDate}', '${holiday}', '${jsonParam}')`;
      case 'Percentile':
        return `call esms_m.r_report_view_1_percentile_p('${sDate}', '${eDate}', '${holiday}', '${jsonParam}')`;
      case 'Usage': {
        const proc =
          this.selectedType() === 'Ftr'
            ? 'r_report_view_1_usage_ftr'
            : this.selectedType() === 'Join'
              ? 'r_report_view_1_usage_join'
              : 'r_report_view_1_usage_svr_ftr';
        return `call esms_m.${proc}('${sDate}', '${eDate}', '${jsonParam}', '${holiday}')`;
      }
      case 'Utilization and Hours':
        return `call esms_m.r_report_view_1_usage_summary('${sDate}', '${eDate}', '${jsonParam}')`;
      case 'Checkout User': {
        if (this.checkoutMode() === 'time') {
          const sTime = this.gbl.esc(this.gbl.statusStartTime());
          const eTime = this.gbl.esc(this.gbl.statusEndTime());
          return `call esms_m.r_report_view_1_checkout_user_date_time('${sDate}', '${eDate}', '${sTime}', '${eTime}', '${jsonParam}')`;
        }
        return `call esms_m.r_report_view_1_checkout_user('${sDate}', '${eDate}', '${jsonParam}')`;
      }
      case 'Long Duration':
        return `call esms_m.r_report_view_1_long_duration('${sDate}', '${eDate}', '${this.gbl.esc(this.gbl.longDuration())}', '${jsonParam}')`;
      case 'Denial':
        return `call esms_m.r_report_view_1_denial('${sDate}', '${eDate}', '${jsonParam}')`;
      case 'Borrow':
        return `call esms_m.r_report_view_1_borrow('${sDate}', '${eDate}', '${jsonParam}')`;
      default:
        return '';
    }
  }

  private getMonthList(sDate: string, eDate: string): string[] {
    const [y1, m1] = (sDate || '').split('-').map(Number);
    const [y2, m2] = (eDate || '').split('-').map(Number);
    if (!y1 || !m1 || !y2 || !m2) return [];
    const abbr = [
      'Jan',
      'Feb',
      'Mar',
      'Apr',
      'May',
      'Jun',
      'Jul',
      'Aug',
      'Sep',
      'Oct',
      'Nov',
      'Dec',
    ];
    const cur = new Date(y1, m1 - 1, 1);
    const end = new Date(y2, m2 - 1, 1);
    const out: string[] = [];
    while (cur <= end) {
      out.push(`${abbr[cur.getMonth()]}-${String(cur.getFullYear()).slice(-2)}`);
      cur.setMonth(cur.getMonth() + 1);
    }
    return out;
  }

  private transposeLicenseMonth(rows: any[], months: string[]): any[] {
    if (!rows.length) return [];
    const childMap = new Map<string, any>();
    const features = new Set<string>();

    for (const r of rows) {
      const server = String(r?.server ?? '').trim();
      const lic = String(r?.lic_name ?? r?.lic ?? '').trim();
      if (!lic) continue;
      features.add(lic);
      const key = `${server}:::${lic}`;
      let entry = childMap.get(key);
      if (!entry) {
        entry = {
          lic_name: lic,
          server,
          expiry: r?.expiry ?? '',
          l_qty_i: r?.l_qty_i ?? '',
          status: r?.status ?? '',
          _path: [lic, server || lic],
        };
        for (const m of months) {
          entry[`${m}_i`] = 0;
          entry[`${m}_dp`] = 0;
          entry[`${m}_pdp`] = 0;
          entry[`${m}_du`] = 0;
          entry[`${m}_tlh`] = 0;
        }
        childMap.set(key, entry);
      }
      const m = String(r?.c_month ?? '').trim();
      if (m && `${m}_i` in entry) {
        const qi = Number(r?.qty_i ?? 0);
        const dp = Number(r?.qty_dp ?? 0);
        entry[`${m}_i`] = qi;
        entry[`${m}_dp`] = dp;
        entry[`${m}_pdp`] = qi > 0 ? Number(((dp * 100) / qi).toFixed(1)) : 0;
        entry[`${m}_du`] = Number(r?.du ?? 0);
        entry[`${m}_tlh`] = Number(r?.tlh ?? 0);
      }
    }

    const children = Array.from(childMap.values());
    const tree: any[] = [];
    for (const lic of features) {
      const myChildren = children.filter((c) => c.lic_name === lic);
      const parent: any = {
        lic_name: lic,
        server: '',
        expiry: '',
        l_qty_i: '',
        status: '',
        _path: [lic],
      };
      for (const m of months) {
        let sumI = 0;
        let sumDp = 0;
        let sumDu = 0;
        let sumTlh = 0;
        for (const c of myChildren) {
          sumI += Number(c[`${m}_i`] ?? 0);
          sumDp += Number(c[`${m}_dp`] ?? 0);
          sumDu += Number(c[`${m}_du`] ?? 0);
          sumTlh += Number(c[`${m}_tlh`] ?? 0);
        }
        parent[`${m}_i`] = sumI;
        parent[`${m}_dp`] = sumDp;
        parent[`${m}_pdp`] = sumI > 0 ? Number(((sumDp * 100) / sumI).toFixed(1)) : 0;
        parent[`${m}_du`] = sumDu;
        parent[`${m}_tlh`] = sumTlh;
      }
      tree.push(parent, ...myChildren);
    }
    return tree;
  }

  private calcPercentile(vals: number[], pct: number) {
    const p = Math.min(100, Math.max(0, Number(pct) || 50));
    const dp = vals.length ? Math.max(...vals) : 0;
    const nod = vals.length;
    const nod_dp = vals.filter((v) => v === dp).length;
    const nonZero = vals.filter((v) => v > 0).sort((a, b) => a - b);
    if (!nonZero.length) {
      return { dp, nod, nod_dp, percentile_dp: 0, nod_percentile_dp: 0 };
    }
    const pos = (p / 100) * (nonZero.length - 1);
    const lo = Math.floor(pos);
    const hi = Math.ceil(pos);
    const percentile_dp = Number(
      (nonZero[lo] + (nonZero[hi] - nonZero[lo]) * (pos - lo)).toFixed(1),
    );
    const nod_percentile_dp = nonZero.filter((v) => v >= percentile_dp).length;
    return { dp, nod, nod_dp, percentile_dp, nod_percentile_dp };
  }

  private buildPercentileTree(
    raw: { p: any[]; c: any[]; pQty: any[]; cQty: any[] },
    pct: number,
  ): any[] {
    if (!raw.p.length) return [];
    const pQtyMap = new Map<string, any>();
    for (const q of raw.pQty) {
      const lic = String(q?.lic_name ?? '').trim();
      if (lic) pQtyMap.set(lic, q);
    }
    const cQtyMap = new Map<string, any>();
    for (const q of raw.cQty) {
      const key = `${String(q?.server ?? '').trim()}:::${String(q?.lic_name ?? '').trim()}`;
      cQtyMap.set(key, q);
    }

    const pGroups = new Map<string, number[]>();
    for (const r of raw.p) {
      const lic = String(r?.lic_name ?? '').trim();
      if (!lic) continue;
      if (!pGroups.has(lic)) pGroups.set(lic, []);
      pGroups.get(lic)!.push(Number(r?.qty_dp ?? 0));
    }

    const cGroups = new Map<string, { server: string; lic_name: string; vals: number[] }>();
    for (const r of raw.c) {
      const server = String(r?.server ?? '').trim();
      const lic_name = String(r?.lic_name ?? '').trim();
      if (!lic_name) continue;
      const key = `${server}:::${lic_name}`;
      if (!cGroups.has(key)) cGroups.set(key, { server, lic_name, vals: [] });
      cGroups.get(key)!.vals.push(Number(r?.qty_dp ?? 0));
    }

    const childrenByLic = new Map<string, any[]>();
    for (const [key, g] of cGroups) {
      const stats = this.calcPercentile(g.vals, pct);
      const q = cQtyMap.get(key);
      const child = {
        lic_name: g.lic_name,
        server: g.server,
        ...stats,
        l_qty_i: q?.l_qty_i ?? '',
        expiry: q?.expiry ?? '',
        status: q?.status ?? '',
        _path: [g.lic_name, g.server || g.lic_name],
      };
      if (!childrenByLic.has(g.lic_name)) childrenByLic.set(g.lic_name, []);
      childrenByLic.get(g.lic_name)!.push(child);
    }

    const tree: any[] = [];
    for (const [lic_name, vals] of pGroups) {
      const stats = this.calcPercentile(vals, pct);
      const q = pQtyMap.get(lic_name);
      tree.push({
        lic_name,
        server: '',
        ...stats,
        l_qty_i: q?.l_qty_i ?? '',
        expiry: '',
        status: '',
        _path: [lic_name],
      });
      tree.push(...(childrenByLic.get(lic_name) ?? []));
    }
    return tree;
  }

  loadInit() {
    this.activeSub?.unsubscribe();
    const pairs = this.parameters().map((row) => ({ svr: row.server, ftr: row.lic }));
    const jsonParam = this.gbl.esc(JSON.stringify(pairs));
    const sDate = this.gbl.statusStartDate();
    const eDate = this.gbl.statusEndDate();
    const report = this.selectedReport();
    const sql = this.getReportSql(report, sDate, eDate, jsonParam);
    if (!sql || !pairs.length) {
      this.percentileRaw.set(null);
      this.rowData.set([]);
      this.isLoading.set(false);
      return;
    }

    this.percentileRaw.set(null);
    this.rowData.set([]);
    this.isLoading.set(true);

    if (report === 'Percentile') {
      const holiday = this.tabState().workingDays ? '' : 'y';
      const pQtySql = `call esms_m.r_report_view_1_percentile_p_qty_i('${jsonParam}')`;
      const cQtySql = `call esms_m.r_report_view_1_percentile_c_qty_i('${jsonParam}')`;
      const pSql = `call esms_m.r_report_view_1_percentile_p('${sDate}', '${eDate}', '${holiday}', '${jsonParam}')`;
      const cSql = `call esms_m.r_report_view_1_percentile_c('${sDate}', '${eDate}', '${holiday}', '${jsonParam}')`;
      this.activeSub = forkJoin([
        this.api.httpPost('post_view_call', { sql: pSql }),
        this.api.httpPost('post_view_call', { sql: cSql }),
        this.api.httpPost('post_view_call', { sql: pQtySql }),
        this.api.httpPost('post_view_call', { sql: cQtySql }),
      ]).subscribe({
        next: ([pRes, cRes, pQtyRes, cQtyRes]: any[]) => {
          this.percentileRaw.set({
            p: Array.isArray(pRes?.message) ? pRes.message : [],
            c: Array.isArray(cRes?.message) ? cRes.message : [],
            pQty: Array.isArray(pQtyRes?.message) ? pQtyRes.message : [],
            cQty: Array.isArray(cQtyRes?.message) ? cQtyRes.message : [],
          });
          this.isLoading.set(false);
        },
        error: (error) => {
          this.percentileRaw.set(null);
          this.rowData.set([]);
          this.isLoading.set(false);
          this.gbl.showError.set(
            error || error?.error?.message || error?.message || 'Failed to load data',
          );
        },
      });
      return;
    }

    if (report === 'Merge' || (report === 'Utilization' && this.radioVal() === 'consolidated')) {
      const holiday = this.tabState().workingDays ? '' : 'y';
      const prefix =
        report === 'Merge' ? 'r_report_view_1_utilization_merge' : 'r_report_view_1_utilization';
      const pSql = `call esms_m.${prefix}_p('${sDate}', '${eDate}', '${holiday}', '${jsonParam}')`;
      const cSql = `call esms_m.${prefix}_c('${sDate}', '${eDate}', '${holiday}', '${jsonParam}')`;
      this.activeSub = forkJoin([
        this.api.httpPost('post_view_call', { sql: pSql }),
        this.api.httpPost('post_view_call', { sql: cSql }),
      ]).subscribe({
        next: ([pRes, cRes]: any[]) => {
          const parents = Array.isArray(pRes?.message) ? pRes.message : [];
          const children = Array.isArray(cRes?.message) ? cRes.message : [];
          const tree: any[] = [];
          for (const p of parents) {
            tree.push({
              ...p,
              lic: report === 'Merge' ? '' : p.lic,
              server: '',
              status: '',
              expiry: '',
              _path: [p.lic_name],
            });
            const list =
              report === 'Merge' && parents.length === 1
                ? children
                : children.filter((c: any) => c.lic_name === p.lic_name);
            for (const c of list) {
              const cLabel =
                report === 'Merge'
                  ? String(
                      c.server_lic ||
                        (c.server && c.lic_name ? `${c.server} -- ${c.lic_name}` : c.server) ||
                        c.lic_name ||
                        '',
                    )
                  : String(c.server || '');
              const cSvr =
                report === 'Merge'
                  ? String(c.server_lic || c.server || '')
                      .split('--')[0]
                      .trim()
                  : String(c.server || '');
              if (cLabel) {
                tree.push({ ...c, server: cSvr, _path: [p.lic_name, cLabel] });
              }
            }
          }
          this.rowData.set(tree);
          this.gbl.updateTabFilter(this.tabId, 'rowCount', tree.length);
          this.isLoading.set(false);
        },
        error: (error) => {
          this.rowData.set([]);
          this.isLoading.set(false);
          this.gbl.showError.set(
            error || error?.error?.message || error?.message || 'Failed to load data',
          );
        },
      });
      return;
    }

    const args = { sql };

    this.activeSub = this.api.httpPost('post_view_call', args).subscribe({
      next: (result) => {
        const raw = Array.isArray(result?.message) ? [...new Set(result.message)] : [];
        const rows =
          report === 'License Month'
            ? this.transposeLicenseMonth(raw, this.getMonthList(sDate, eDate))
            : raw;
        this.rowData.set(rows);
        this.gbl.updateTabFilter(this.tabId, 'rowCount', rows.length);
        this.isLoading.set(false);
      },
      error: (error) => {
        this.rowData.set([]);
        this.isLoading.set(false);
        this.gbl.showError.set(
          error || error?.error?.message || error?.message || 'Failed to load data',
        );
      },
    });
  }

  onBoxMouseDown(event: MouseEvent) {
    if (this.chartExpanded()) return;
    if ((event.target as HTMLElement).closest('button, .popup-pill')) return;
    this.gbl.mouseDown(event);
  }

  toggleChartExpand(box: HTMLElement) {
    box.style.left = '';
    box.style.top = '';
    this.chartExpanded.update((v) => !v);
  }

  onGridReady(event: GridReadyEvent) {
    this.gridApi.set(event.api);
  }

  public searchText = computed(() => this.tabState().searchText);
  public viewMode = computed(() => this.tabState().viewMode);
  public showViews = signal<boolean>(false);
  public showRowCount = signal<boolean>(true);
  public showSearch = signal<boolean>(true);
  public showOption = signal<boolean>(false);
  public showBands = signal<boolean>(false);
  public showServer = signal<boolean>(false);
  public showGroup = signal<boolean>(false);
  public showNotExpired = signal<boolean>(false);
  private workingDaysFilter = computed(() => this.tabState().workingDays);
  public workingDays = signal<boolean>(false);
  public breadCrumb = signal<boolean>(true);

  public breadcrumbText = computed(() => {
    const report = this.selectedReport();
    const dates = `${this.gbl.fmtDate(this.gbl.statusStartDate())} To ${this.gbl.fmtDate(this.gbl.statusEndDate())}`;
    switch (report) {
      case 'Dashboard':
        return `Dashboard, ${dates}`;
      case 'Utilization':
        return `Utilization, ${dates}`;
      case 'Group':
        return `Group, ${dates}`;
      case 'Date':
        return `Date, ${dates}`;
      case 'Merge':
        return `Merge, ${dates}`;
      case 'License Month':
        return `License Month, ${dates}`;
      case 'Percentile':
        return `Percentile, ${dates}`;
      case 'Usage':
        return `Usage, ${dates}`;
      case 'Utilization and Hours':
        return `Utilization and Hours, ${dates}`;
      case 'Checkout User':
        return this.checkoutMode() === 'time'
          ? `Checkout User, Time, ${dates}, ${this.gbl.statusStartTime()}, ${this.gbl.statusEndTime()}`
          : `Checkout User, Date, ${dates}`;
      case 'Long Duration':
        return `Long Duration, ${dates}`;
      case 'Denial':
        return `Denial, ${dates}`;
      case 'Borrow':
        return `Borrow, ${dates}`;
      default:
        return report ? `${report}, ${dates}` : dates;
    }
  });

  private setBarFlags(report: string) {
    const set = (
      views: boolean,
      work: boolean,
      opt: boolean,
      bands: boolean,
      server: boolean,
      notExp: boolean,
      group: boolean,
      count = true,
      search = true,
    ) => {
      this.showViews.set(views);
      this.showOption.set(opt);
      this.showBands.set(bands);
      this.showServer.set(server);
      this.showNotExpired.set(notExp);
      this.showGroup.set(group);
      this.workingDays.set(
        work ||
          ['Utilization', 'Group', 'Merge', 'License Month', 'Percentile', 'Usage'].includes(
            report,
          ),
      );
      this.showRowCount.set(count);
      this.showSearch.set(search);
    };

    switch (report) {
      case 'Dashboard':
        set(true, true, true, true, true, true, false);
        break;
      case 'Utilization':
        set(false, true, true, true, true, true, false);
        break;
      case 'Group':
        set(false, true, true, true, true, true, true);
        break;
      case 'Date':
        set(false, true, true, true, false, true, false);
        break;
      case 'Merge':
        set(false, true, true, true, true, true, false);
        break;
      case 'License Month':
        set(false, false, false, true, true, true, false);
        break;
      case 'Percentile':
        set(false, false, false, true, true, true, false);
        break;
      case 'Usage':
        set(false, false, false, false, false, false, false);
        break;
      case 'Utilization and Hours':
        set(false, true, false, false, false, false, false);
        break;
      case 'Checkout User':
      case 'Long Duration':
      case 'Denial':
      case 'Borrow':
      default:
        set(false, false, false, false, false, false, false);
        break;
    }
  }

  constructor() {
    effect(() => {
      this.gbl.statusReload();
      this.gbl.statusStartDate();
      this.gbl.statusEndDate();
      this.parameters();
      const report = this.selectedReport();
      if (
        [
          'Dashboard',
          'Utilization',
          'Group',
          'Merge',
          'License Month',
          'Percentile',
          'Usage',
        ].includes(report)
      ) {
        this.workingDaysFilter();
      }
      if (report === 'Long Duration') this.gbl.longDuration();
      if (report === 'Utilization') this.radioVal();
      if (report === 'Usage') this.selectedType();
      if (report === 'Checkout User') {
        this.checkoutMode();
        if (this.checkoutMode() === 'time') {
          this.gbl.statusStartTime();
          this.gbl.statusEndTime();
        }
      }

      this.setBarFlags(report);

      if (report) {
        untracked(() => this.loadInit());
      }
    });

    effect(() => {
      const raw = this.percentileRaw();
      const pct = this.gbl.percentile();
      if (!raw || this.selectedReport() !== 'Percentile') return;
      const tree = this.buildPercentileTree(raw, pct);
      untracked(() => {
        this.rowData.set(tree);
        this.gbl.updateTabFilter(this.tabId, 'rowCount', tree.length);
      });
    });

    effect(() => {
      if (this.viewMode() == 'list') {
        this.displayLimit.set(20);
      }

      const api = this.gridApi();
      this.colDefs();
      if (!api) return;

      if (api.getGridOption('quickFilterText') !== this.searchText()) {
        api.setGridOption('quickFilterText', this.searchText());
      }
    });
  }
}
