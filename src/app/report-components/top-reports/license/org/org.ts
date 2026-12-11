import {
  Component,
  signal,
  computed,
  inject,
  ChangeDetectionStrategy,
  effect,
  OnDestroy,
} from '@angular/core';
import { ColDef, GridReadyEvent, ColGroupDef, GridApi } from 'ag-grid-community';
import { AgGridAngular } from 'ag-grid-angular';
import { HighchartsChartComponent } from 'highcharts-angular';
import { CoFilterBar } from '@app/shared/co-filter-bar/co-filter-bar';
import { FilterBar } from '@app/shared/filter-bar/filter-bar';
import { ApiService } from '@app/core/service/api.service';
import { Gblfunction, TAB_ID } from '@app/core/service/gblfunction.service';
import { Dictionary } from '@app/core/service/dictionary.service';

@Component({
  selector: 'app-org',
  imports: [AgGridAngular, FilterBar, HighchartsChartComponent, CoFilterBar],
  templateUrl: './org.html',
  styleUrl: './org.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})

export class Org implements OnDestroy {
  public gbl = inject(Gblfunction);
  private readonly tabId = inject(TAB_ID, { optional: true }) ?? this.gbl.currenttab()?.Id;
  public tabState = computed(() => this.gbl.getTabState(this.tabId));
  private gridApi = signal<GridApi | null>(null);
  public api = inject(ApiService);
  public dictionary = inject(Dictionary);

  public rowData = signal<any[]>([]);
  public rowCount = signal<number>(0);
  public chatBot = signal<string>('');
  public displayLimit = signal<number>(20);
  public displayedCharts = computed(() => this.filteredRowData().slice(0, this.displayLimit()));

  public filteredRowData = computed(() => {
    const data = this.rowData();
    const search = this.tabState().searchText?.trim().toLowerCase();

    if (!search) {
      return data;
    }

    return data.filter((item) =>
      Object.values(item).some(
        (val) => val !== null && val !== undefined && String(val).toLowerCase().includes(search),
      ),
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

  ngOnInit() {
    this.loadInit();
  }

  ngOnDestroy(): void {
    if (this.gridApi()) {
      this.gridApi()?.destroy();
    }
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

  colDefs: (ColDef | ColGroupDef)[] = [
    { headerName: 'S.No', valueGetter: 'node.rowIndex + 1', pinned: 'left', width: 50 },
    {
      field: 'sw',
      headerName: 'Software',
      pinned: 'left',
      width: 110,
      cellStyle: { color: '#a10cd4', fontWeight: '400', textDecoration: 'underline' },
      onCellClicked: this.onCellClicked.bind(this),
    },
    { field: 'server', headerName: 'Server', pinned: 'left', width: 170 },
    { field: 'location', headerName: 'Location', pinned: 'left', width: 90, hide: true },
    { field: 'lic', headerName: 'License', pinned: 'left', width: 170, hide: true },
    { field: 'lic_name', headerName: 'Feature', pinned: 'left', width: 170 },
    {
      headerName: 'Issued',
      children: [
        { field: 'l_qty_i', headerName: 'Last', width: 80 },
        { field: 'max_qty_i', headerName: 'Max', width: 80 },
      ],
    },
    {
      headerName: 'Reserved',
      children: [
        { field: 'l_qty_r', headerName: 'Last', width: 80 },
        { field: 'qty_r', headerName: 'Max', width: 80 },
      ],
    },
    {
      headerName: 'Borrow',
      children: [{ field: 'qty_db', headerName: 'Qty', width: 90 }],
    },
    {
      headerName: 'Day Peak',
      children: [
        { field: 'qty_dp', headerName: 'Qty', width: 70 },
        {
          field: 'p_dp',
          headerName: '%',
          width: 90,
          cellStyle: { fontSize: '11px' },
          valueFormatter: this.gbl.statusPercentFormatter.bind(this.gbl),
          filter: 'agNumberColumnFilter',
        },
      ],
    },
    {
      headerName: 'Day Avg',
      children: [
        { field: 'qty_da', headerName: 'Qty', width: 70 },
        {
          field: 'p_da',
          headerName: '%',
          width: 90,
          cellStyle: { fontSize: '11px' },
          valueFormatter: this.gbl.statusPercentFormatter.bind(this.gbl),
          filter: 'agNumberColumnFilter',
        },
      ],
    },
    {
      headerName: 'Day Peak Mean',
      children: [
        { field: 'qty_dpm', headerName: 'Qty', width: 70 },
        {
          field: 'p_dpm',
          headerName: '%',
          width: 90,
          cellStyle: { fontSize: '11px' },
          valueFormatter: this.gbl.statusPercentFormatter.bind(this.gbl),
          filter: 'agNumberColumnFilter',
        },
      ],
    },
    {
      headerName: 'Day Avg Mean',
      children: [
        { field: 'qty_dam', headerName: 'Qty', width: 70 },
        {
          field: 'p_dam',
          headerName: '%',
          width: 90,
          cellStyle: { fontSize: '11px' },
          valueFormatter: this.gbl.statusPercentFormatter.bind(this.gbl),
          filter: 'agNumberColumnFilter',
        },
      ],
    },
    {
      headerName: 'Work Peak',
      children: [
        { field: 'qty_wp', headerName: 'Qty', width: 70 },
        {
          field: 'p_wp',
          headerName: '%',
          width: 90,
          cellStyle: { fontSize: '11px' },
          valueFormatter: this.gbl.statusPercentFormatter.bind(this.gbl),
          filter: 'agNumberColumnFilter',
        },
      ],
    },
    {
      headerName: 'Work Avg',
      children: [
        { field: 'qty_wa', headerName: 'Qty', width: 70 },
        {
          field: 'p_wa',
          headerName: '%',
          width: 90,
          cellStyle: { fontSize: '11px' },
          valueFormatter: this.gbl.statusPercentFormatter.bind(this.gbl),
          filter: 'agNumberColumnFilter',
        },
      ],
    },
    {
      headerName: 'Work Peak Mean',
      children: [
        { field: 'qty_wpm', headerName: 'Qty', width: 70 },
        {
          field: 'p_wpm',
          headerName: '%',
          width: 90,
          cellStyle: { fontSize: '11px' },
          valueFormatter: this.gbl.statusPercentFormatter.bind(this.gbl),
          filter: 'agNumberColumnFilter',
        },
      ],
    },
    {
      headerName: 'Work Avg Mean',
      children: [
        { field: 'qty_wam', headerName: 'Qty', width: 70 },
        {
          field: 'p_wam',
          headerName: '%',
          width: 90,
          cellStyle: { fontSize: '11px' },
          valueFormatter: this.gbl.statusPercentFormatter.bind(this.gbl),
          filter: 'agNumberColumnFilter',
        },
      ],
    },
    {
      headerName: `License Hours - ${this.gbl.usagePerDay()} Hrs`,
      children: [
        { field: 'tot_du_q', headerName: 'Used', width: 110 },
        {
          field: 'tlh_24', headerName: 'Available', width: 90,
          valueFormatter: params => {
            if (!params.node) return '';
            const available = params.node.data.tlh_24 * Number(this.gbl.usagePerDay()) / 24;
            return this.gbl.valueFormat(available);
          }
        },
        {
          headerName: '%',
          width: 90,
          valueGetter: (params: any) => {
            if (!params.data || !params.data.tlh_24) return null;
            const available = (params.data.tlh_24 * Number(this.gbl.usagePerDay())) / 24;
            if (!available) return null;
            return (params.data.tot_du_q * 100) / available;
          },
          valueFormatter: this.gbl.statusPercentFormatter.bind(this.gbl),
          cellStyle: { fontSize: '11px' }
        },
      ],
    },
    { headerName: 'User', field: 'di', width: 85 },
    { headerName: 'Divn', field: 'ndivn', width: 85 },
    { headerName: 'Dept', field: 'ndept', width: 85 },
    { headerName: 'Denial Count', field: 'de', width: 95 },
    { headerName: 'Denial Users', field: 'ad', width: 95 },
    { headerName: 'True Denial', field: 'td', width: 95 },
    {
      headerName: 'Days',
      children: [
        { field: 'w_days', headerName: 'Working', width: 90 },
        { field: 'days', headerName: 'License', width: 90 },
      ],
    },
    {
      headerName: '100%',
      children: [
        { field: 'w_dp_days', headerName: 'Working', width: 90 },
        { field: 'dp_days', headerName: 'License', width: 90 },
      ],
    },
    { headerName: 'Expiry', field: 'expiry', width: 100 },
    { headerName: 'Enrolled Date', field: 'start_date', width: 100 },
    { headerName: 'Collected Date', field: 'last_date', width: 100 },
    { headerName: 'Status', field: 'status', width: 90, filter: 'agSetColumnFilter' },
  ];

  loadInit() {
    let args = {
      sql:
        "call esms_m.r_organization_grid('" +
        this.gbl.Email_ID() +
        "','" +
        this.range() +
        "','" +
        this.feature() +
        "');",
    };
    this.api.httpPost('post_view_call', args).subscribe({
      next: (result) => {
        this.rowData.set(result['message']);
        this.gbl.updateTabFilter(this.tabId, 'rowCount', result['message'].length);
        this.rowCount.set(result['message'].length);
      },
      error: (error) => {
        this.gbl.showError.set(
          error || error?.error?.message || error?.message || 'Failed to load data',
        );
      },
    });
  }

  // skipVal = [
  //   'a',
  //   'an',
  //   'the',
  //   'and',
  //   'or',
  //   'but',
  //   'if',
  //   'so',
  //   'yet',
  //   'is',
  //   'are',
  //   'was',
  //   'were',
  //   'be',
  //   'been',
  //   'being',
  //   'have',
  //   'has',
  //   'had',
  //   'having',
  //   'do',
  //   'does',
  //   'did',
  //   'doing',
  //   'will',
  //   'would',
  //   'shall',
  //   'should',
  //   'can',
  //   'could',
  //   'may',
  //   'might',
  //   'must',
  //   'what',
  //   'which',
  //   'who',
  //   'whom',
  //   'whose',
  //   'where',
  //   'when',
  //   'why',
  //   'how',
  //   'i',
  //   'me',
  //   'my',
  //   'we',
  //   'us',
  //   'our',
  //   'you',
  //   'your',
  //   'it',
  //   'its',
  //   'this',
  //   'that',
  //   'these',
  //   'those',
  //   'all',
  //   'any',
  //   'some',
  //   'many',
  //   'much',
  //   'in',
  //   'on',
  //   'at',
  //   'to',
  //   'for',
  //   'of',
  //   'with',
  //   'from',
  //   'by',
  //   'about',
  //   'into',
  //   'under',
  //   'between',
  //   'give',
  //   'show',
  //   'get',
  //   'find',
  //   'list',
  //   'tell',
  //   'display',
  //   'fetch',
  //   'search',
  //   'check',
  //   'please',
  //   'pls',
  //   'kindly',
  //   'want',
  //   'need',
  //   'like',
  //   'things',
  //   'thing',
  //   'data',
  //   'info',
  //   'details',
  //   'records',
  //   'rows',
  //   'items',
  //   'list',
  //   'everything',
  //   'anything',
  //   'user',
  // ];

  // public matchedWord = signal<any[]>([]);
  // public finalVal = signal<string>('');
  // chatBots() {
  //   const arr: string[] = [];
  //   if (this.chatBot() == '') {
  //     return;
  //   }
  //   this.chatBot()
  //     .split(' ')
  //     .forEach((item) => !this.skipVal.includes(item) && arr.push(item));

  //   console.log(arr);
  //   this.finalVal.set(arr.toString());

  //   const column = [
  //     'sw',
  //     'server',
  //     'location',
  //     'lic',
  //     'lic_name',
  //     'l_qty_i',
  //     'l_qty_r',
  //     'max_qty_i',
  //     'qty_r',
  //     'qty_db',
  //     'qty_dp',
  //     'qty_da',
  //     'qty_dpm',
  //     'qty_dam',
  //     'qty_wp',
  //     'qty_wa',
  //     'qty_wpm',
  //     'qty_wam',
  //     'p_dp',
  //     'p_da',
  //     'p_dpm',
  //     'p_dam',
  //     'p_wp',
  //     'p_wa',
  //     'p_wpm',
  //     'p_wam',
  //     'w_days',
  //     'days',
  //     'dp_days',
  //     'w_dp_days',
  //     'di',
  //     'ndivn',
  //     'ndept',
  //     'de',
  //     'ad',
  //     'td',
  //     'tlh_24',
  //     'tot_du_q',
  //     'expiry',
  //     'start_date',
  //     'last_date',
  //     'status',
  //     'bundle',
  //   ];
  //   this.matchedWord.set(
  //     column.filter((col: any) =>
  //       this.rowData().some((row: any) =>
  //         arr.some((val: string) =>
  //           String(row[col] ?? '')
  //             .toLowerCase()
  //             .includes(val.toLowerCase()),
  //         ),
  //       ),
  //     ),
  //   );
  //   console.log('the matched Word from this all cols Choose : ?', this.matchedWord());
  // }

  // selectedCols(col: string) {
  //   this.gridApi()?.setFilterModel({
  //     [col]: {
  //       filterType: 'text',
  //       type: 'contains',
  //       filter: this.finalVal(),
  //     },
  //   });
  //   this.gridApi()?.onFilterChanged();
  // }

  onGridReady(event: GridReadyEvent) {
    this.gridApi.set(event.api);
  }

  public range = computed(() => this.tabState().range);
  public feature = computed(() => this.tabState().feature);
  public searchText = computed(() => this.tabState().searchText);
  public viewMode = computed(() => this.tabState().viewMode);

  constructor() {
    effect(() => {
      this.gbl.statusReload();

      if (this.viewMode() == 'list') {
        this.displayLimit.set(20);
      }

      const currentRange = this.range();
      const currentFeature = this.feature();
      if (currentRange && currentFeature) {
        this.loadInit();
      }

      const active = this.tabState().active;
      const inactive = this.tabState().inactive;
      let statusFilterModel: any = null;
      if (active && !inactive) {
        statusFilterModel = { filterType: 'set', values: ['Installed'] };
      } else if (!active && inactive) {
        statusFilterModel = { filterType: 'set', values: ['Uninstalled'] };
      } else if (active && inactive) {
        statusFilterModel = { filterType: 'set', values: ['Installed', 'Uninstalled'] };
      } else if (!active && !inactive) {
        statusFilterModel = { filterType: 'set', values: [] };
      }

      const api = this.gridApi();
      if (api) {
        api.setColumnFilterModel('status', statusFilterModel).then(() => {
          api.onFilterChanged();
        });
      }

      if (api && api.getGridOption('quickFilterText') !== this.searchText()) {
        api.setGridOption('quickFilterText', this.searchText());
      }

      const green = this.tabState().bandUnder60;
      const orange = this.tabState().band60to80;
      const red = this.tabState().bandOver80;
      const colId = `p_${this.tabState().option}`;

      let utilizationFilterModel: any = null;
      if (green && !orange && !red) {
        utilizationFilterModel = { filterType: 'number', type: 'lessThan', filter: 59.9 };
      } else if (!green && orange && !red) {
        utilizationFilterModel = {
          filterType: 'number',
          type: 'inRange',
          filter: 60,
          filterTo: 79.9,
        };
      } else if (!green && !orange && red) {
        utilizationFilterModel = { filterType: 'number', type: 'greaterThanOrEqual', filter: 80 };
      } else if (green && orange && !red) {
        utilizationFilterModel = { filterType: 'number', type: 'lessThan', filter: 79.9 };
      } else if (green && !orange && red) {
        utilizationFilterModel = {
          filterType: 'number',
          operator: 'OR',
          conditions: [
            {
              filterType: 'number',
              type: 'lessThan',
              filter: 59.9,
            },
            {
              filterType: 'number',
              type: 'greaterThanOrEqual',
              filter: 80,
            },
          ],
        };
      } else if (!green && orange && red) {
        utilizationFilterModel = { filterType: 'number', type: 'greaterThanOrEqual', filter: 60 };
      } else if (green && orange && red) {
        utilizationFilterModel = null;
      } else if (!green && !orange && !red) {
        utilizationFilterModel = {
          filterType: 'number',
          type: 'greaterThanOrEqual',
          filter: 99999,
        };
      }

      ['p_dp', 'p_da', 'p_dpm', 'p_dam', 'p_wp', 'p_wa', 'p_wpm', 'p_wam'].map((id) => {
        this.gridApi()?.setColumnFilterModel(id, id === colId ? utilizationFilterModel : null);
      });

      // if (this.gbl.activeTabState().notExpired) {
      //   this.gridApi()?.setColumnFilterModel('expiry', { filterType: 'set', values: ['Installed'] });
      // }
    });
  }

  onCellClicked(e: any) {
    this.gbl.openCoFilterReport(e.data.sw, e.data.server, e.data.lic_name);
  }
}
