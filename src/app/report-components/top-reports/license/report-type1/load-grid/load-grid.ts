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
import { FilterBar } from '@app/shared/filter-bar/filter-bar';
import { ApiService } from '@app/core/service/api.service';
import { Gblfunction, TAB_ID } from '@app/core/service/gblfunction.service';
import { Dictionary } from '@app/core/service/dictionary.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-load-grid',
  imports: [AgGridAngular, FilterBar, HighchartsChartComponent],
  templateUrl: './load-grid.html',
  styleUrl: './load-grid.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoadGrid implements OnDestroy {
  public gbl = inject(Gblfunction);
  public dict = inject(Dictionary);

  public selectedReport = input<string>('');
  public parameters = input<{server: string; lic: string}[]>([]);
  public radioVal = input<string>('server');

  private readonly tabId = inject(TAB_ID, { optional: true }) ?? this.gbl.currenttab()?.Id;
  public tabState = computed(() => this.gbl.getTabState(this.tabId));
  private gridApi = signal<GridApi | null>(null);
  private activeSub?: Subscription;
  public api = inject(ApiService);
  public dictionary = inject(Dictionary);

  public rowData = signal<any[]>([]);
  public isLoading = signal<boolean>(false);
  public selectedType: string = '';
  public rowCount = signal<number>(0);
  public chatBot = signal<string>('');
  public displayLimit = signal<number>(20);
  public displayedCharts = computed(() => this.filteredRowData().slice(0, this.displayLimit()));

  public filteredRowData = computed(() => this.gbl.filterGridRows(this.rowData(), this.tabState()));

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
                  // onCellClicked: this.loadActions.bind(this),
                },
              ]
            : []),
          {
            field: 'lic_name',
            headerName: this.dict.HEADER_FEATURE,
            width: 120,
            pinned: 'left',
            hide: this.radioVal() == 'consolidated' ? true : false,
            suppressColumnsToolPanel: this.radioVal() == 'consolidated' ? true : false,
            suppressFiltersToolPanel: this.radioVal() == 'consolidated' ? true : false,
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
          // {
          //   field: 'expiry',
          //   headerName: this.dict.HEADER_EXPIRY_DATE,
          //   width: 100,
          //   // pinned: true,
          // },
          // {
          //   field: 'status',
          //   headerName: this.dict.HEADER_INSTALL_STATUS,
          //   wrapHeaderText: true,
          //   width: 80,
          // },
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
      case 'License Month':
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
            field: 'server',
            headerName: this.dict.HEADER_SERVER,
            width: 140,
            pinned: 'left',
          },
          {
            field: 'lic_name',
            headerName: this.dict.HEADER_FEATURE,
            width: 130,
            pinned: 'left',
          },
          {
            field: 'l_qty_i',
            headerName: this.dict.HEADER_LAST_ISSUED_FULL,
            width: 95,
            filter: 'agNumberColumnFilter',
            valueFormatter: (params: any) => this.gbl.numberWithCommas(params.data?.l_qty_i),
          },
          {
            field: 'expiry',
            headerName: this.dict.HEADER_EXPIRY_DATE,
            width: 105,
          },
          {
            field: 'status',
            headerName: this.dict.HEADER_STATUS,
            width: 95,
          },
          {
            field: 'c_month',
            headerName: this.dict.HEADER_MONTH,
            width: 95,
          },
          {
            field: 'qty_i',
            headerName: this.dict.HEADER_ISSUED,
            width: 90,
            filter: 'agNumberColumnFilter',
            valueFormatter: (params: any) => this.gbl.numberWithCommas(params.data?.qty_i),
          },
          {
            field: 'qty_dp',
            headerName: this.dict.HEADER_DAY_PEAK,
            width: 95,
            filter: 'agNumberColumnFilter',
            valueFormatter: (params: any) => this.gbl.numberWithCommas(params.data?.qty_dp),
          },
          {
            field: 'du',
            headerName: this.dict.HEADER_USED,
            width: 95,
            filter: 'agNumberColumnFilter',
            valueFormatter: (params: any) => this.gbl.valueFormat(params.data?.du),
          },
          {
            field: 'tlh',
            headerName: this.dict.HEADER_AVAILABLE,
            width: 100,
            filter: 'agNumberColumnFilter',
            valueFormatter: (params: any) => this.gbl.valueFormat(params.data?.tlh),
          },
        ] as (ColDef | ColGroupDef)[];
        break;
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
      case 'Usage':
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
          ...(this.selectedType == 'Svr-Ftr' || this.selectedType == 'Ftr'
            ? [
                {
                  field: 'sw',
                  headerName: this.dict.HEADER_SOFTWARE,
                  width: 100,
                },
              ]
            : []),

          ...(this.selectedType == 'Svr-Ftr'
            ? [
                {
                  field: 'server',
                  headerName: this.dict.HEADER_SERVER,
                  width: 150,
                },
              ]
            : []),

          ...(this.selectedType == 'Svr-Ftr'
            ? [
                {
                  field: 'location',
                  headerName: this.dict.HEADER_LOCATION,
                  width: 100,
                  hide: true,
                },
              ]
            : []),

          ...(this.selectedType == 'Svr-Ftr' || this.selectedType == 'Ftr'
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
          ...(this.selectedType == 'Svr-Ftr' || this.selectedType == 'Ftr'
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
                field: 'c_du',
                headerName: this.dict.HEADER_PERCENTAGE,
                width: 120,
                filter: 'agNumberColumnFilter',
                cellRenderer: (params: any) => {
                  const daysValue = params.value;
                  let dotColor;
                  if (daysValue < Number(window.localStorage.getItem('LS_CBAND_1_VALUE'))) {
                    dotColor = window.localStorage.getItem('CBAND_1_COLOR'); // Change color for values <= 10
                  } else if (
                    daysValue >= Number(window.localStorage.getItem('LS_CBAND_1_VALUE')) &&
                    daysValue < Number(window.localStorage.getItem('LS_CBAND_2_VALUE'))
                  ) {
                    dotColor = window.localStorage.getItem('CBAND_2_COLOR');
                    // Change color for values between 11 and 20
                  } // Change color for values > 20
                  else {
                    dotColor = window.localStorage.getItem('CBAND_3_COLOR');
                  }
                  return `<div style="display: flex; align-items: center;"><div style="width: 10px; height: 10px; border-radius: 50%; background-color: ${dotColor}; margin-right: 5px;"></div>${daysValue}</div>`;
                },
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
                  this.selectedType == 'Svr-Ftr'
                    ? this.dict.HEADER_DAYS
                    : this.dict.HEADER_LICENSE_DAYS,
                width: this.selectedType == 'Svr-Ftr' ? 90 : 120,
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
      case 'Utilization and Hours':
        cols = [
          { headerName: '#', width: 60, valueGetter: 'node.rowIndex+1', pinned: 'left' },
          { field: 'sw', headerName: 'Software' }, { field: 'server' }, { field: 'location' },
          { field: 'lic', headerName: 'Feature' }, { field: 'lic_name', headerName: 'Feature Name' },
          { field: 'asset_info' },
          { headerName: 'Organization', children: ['region','country','divn','dept','section','city','state','bldg'].map(field => ({field})) },
          { headerName: 'Group', children: [{field:'g_type',headerName:'Type'}, {field:'g_name',headerName:'Name'}] },
          { field: 'ver', headerName: 'Version' }, { field: 'lic_type', headerName: 'License Type' },
          { headerName: 'Start', children: [{field:'s_date',headerName:'Date'}, {field:'s_time',headerName:'Time'}] },
          { field: 'date' },
          { headerName: 'Time', children: [{field:'o_time',headerName:'Out'}, {field:'i_time',headerName:'In'}] },
          { field: 'holi_date', headerName: 'Holiday' }, { field: 'qty_u', headerName: 'Used' },
          { field: 'qty_b', headerName: 'Borrow' },
          { headerName: 'Duration', children: [
            {field:'du', headerName:'Total'}, {field:'p_du', headerName:'Total %'},
            {field:'dw', headerName:'Work'}, {field:'p_dw', headerName:'Work %'}
          ] }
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

  private getReportSql(report: string, sDate: string, eDate: string, jsonParam: string): string {
    const holiday = this.tabState().workingDays ? '' : 'y';
    switch (report) {
      case 'Dashboard':
        return `call esms_m.r_report_view_1_dashboard('${sDate}', '${eDate}', '${holiday}', '${jsonParam}')`;
      case 'Utilization':
        return `call esms_m.r_report_view_1_utilization_p('${sDate}', '${eDate}', '${holiday}', '${jsonParam}')`;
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
      case 'Usage':
        return `call esms_m.r_report_view_1_usage_svr_ftr('${sDate}', '${eDate}', '${jsonParam}', '${holiday}')`;
      case 'Utilization and Hours':
        return `call esms_m.r_report_view_1_usage_summary('${sDate}', '${eDate}', '${jsonParam}')`;
      case 'Checkout User':
        return `call esms_m.r_report_view_1_checkout_user('${sDate}', '${eDate}', '${jsonParam}')`;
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

  loadInit() {
    this.activeSub?.unsubscribe();
    const pairs = this.parameters().map(row => ({ svr: row.server, ftr: row.lic }));
    const jsonParam = this.gbl.esc(JSON.stringify(pairs));
    const sDate = this.gbl.statusStartDate();
    const eDate = this.gbl.statusEndDate();
    const sql = this.getReportSql(this.selectedReport(), sDate, eDate, jsonParam);
    if (!sql || !pairs.length) {
      this.rowData.set([]);
      this.isLoading.set(false);
      return;
    }

    this.isLoading.set(true);
    const args = { sql };

    this.activeSub = this.api.httpPost('post_view_call', args).subscribe({
      next: (result) => {
        const rows = Array.isArray(result?.message) ? [...new Set(result.message)] : [];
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
  public showNotExpired = signal<boolean>(false);
  private workingDaysFilter = computed(() => this.tabState().workingDays);
  public workingDays = signal<boolean>(false);

  private setBarFlags(report: string) {
    const set = (
      views: boolean,
      opt: boolean,
      bands: boolean,
      server: boolean,
      notExp: boolean,
      work: boolean,
      count = true,
      search = true,
    ) => {
      this.showViews.set(views);
      this.showOption.set(opt);
      this.showBands.set(bands);
      this.showServer.set(server);
      this.showNotExpired.set(notExp);
      this.workingDays.set(work || ['Utilization', 'Group', 'Merge', 'License Month', 'Percentile', 'Usage'].includes(report));
      this.showRowCount.set(count);
      this.showSearch.set(search);
    };

    switch (report) {
      case 'Dashboard':
        set(true, true, true, true, true, true, true, true);
        break;
      case 'Utilization':
        set(false, true, true, false, false, false, true, false);
        break;
      case 'Group':
        set(false, true, true, true, true, true, true, false);
        break;
      case 'Date':
        set(false, true, true, false, false, true, true, false);
        break;
      case 'Merge':
        set(false, true, true, true, true, true, true, false);
        break;
      case 'License Month':
        set(false, false, false, true, true, true, true, false);
        break;
      case 'Percentile':
        set(false, false, false, true, true, true, true, false);
        break;
      case 'Usage':
        set(false, false, false, false, false, false, true, false);
        break;
      case 'Utilization and Hours':
        set(false, false, false, false, false, false, true, false);
        break;
      case 'Checkout User':
        set(false, false, false, false, false, false, true, false);
        break;
      case 'Long Duration':
        set(false, false, false, false, false, false, true, false);
        break;
      case 'Denial':
        set(false, false, false, false, false, false, true, false);
        break;
      case 'Borrow':
        set(false, false, false, false, false, false, true, false);
        break;
      default:
        set(false, false, false, false, false, false, true, false);
        break;
    }
  }

  constructor() {
    effect(() => {
      this.gbl.statusReload();
      this.gbl.statusStartDate();
      this.gbl.statusEndDate();
      this.parameters();
      this.workingDaysFilter();
      if (this.selectedReport() === 'Long Duration') this.gbl.longDuration();
      const report = this.selectedReport();

      this.setBarFlags(report);

      if (report) {
        untracked(() => this.loadInit());
      }
    });

    effect(() => {
      if (this.viewMode() == 'list') {
        this.displayLimit.set(20);
      }

      const api = this.gridApi();
      this.colDefs();
      if (!api) return;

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

      if (api.getColumn('status')) {
        api.setColumnFilterModel('status', statusFilterModel).then(() => {
          api.onFilterChanged();
        });
      }

      if (api.getGridOption('quickFilterText') !== this.searchText()) {
        api.setGridOption('quickFilterText', this.searchText());
      }
    });
  }
}
