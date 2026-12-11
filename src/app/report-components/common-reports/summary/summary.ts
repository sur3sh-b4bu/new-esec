import { ChangeDetectionStrategy, Component, signal, inject, computed, effect } from '@angular/core';
import { ColDef } from 'ag-grid-community';
import * as Highcharts from 'highcharts';
import { HighchartsChartComponent } from 'highcharts-angular';
import { AgGridAngular } from 'ag-grid-angular';
import { ApiService } from '@app/core/service/api.service';
import { Gblfunction } from '@app/core/service/gblfunction.service';
import { FilterBar, FilterToggleGroup } from '@app/shared/filter-bar/filter-bar';

@Component({
  selector: 'app-summary',
  imports: [HighchartsChartComponent, AgGridAngular, FilterBar],
  templateUrl: './summary.html',
  styleUrl: './summary.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Summary {
  public api = inject(ApiService);
  public gbl = inject(Gblfunction);

  public rawIndicatorRows = signal<any[]>([]);
  public rowData = computed(() => this.transposeData(this.rawIndicatorRows()));
  public colDefs = signal<ColDef[]>([
    { field: 'description', headerName: 'Description', width: 140, pinned: 'left' },
    { field: 'ytd', headerName: 'YTD', width: 70 },
    { field: '07', headerName: '07 Days', width: 70 },
    { field: '30', headerName: '30 Days', width: 70 },
    { field: '60', headerName: '60 Days', width: 70 },
    { field: '90', headerName: '90 Days', width: 70 },
    { field: '180', headerName: '180 Days', width: 70 },
    { field: '360', headerName: '360 Days', width: 70 },
  ]);

  public plotType = signal<string>('value');
  public dayPeak = signal<boolean>(false);
  public dayAvg = signal<boolean>(false);
  public dayPeakMean = signal<boolean>(false);
  public dayAvgMean = signal<boolean>(false);
  public workPeak = signal<boolean>(true);
  public workAvg = signal<boolean>(false);
  public workPeakMean = signal<boolean>(false);
  public workAvgMean = signal<boolean>(false);
  public issued = signal<boolean>(true);
  public workingDays = signal<boolean>(true);
  public readonly filterGroups = computed<FilterToggleGroup[]>(() => [
    {
      title: 'Plot',
      options: [
        { label: 'Value', cls: 'val', active: this.plotType() === 'value', onClick: () => this.plotType.set('value') },
        { label: 'Percentage', cls: 'pct', active: this.plotType() === 'percentage', onClick: () => this.plotType.set('percentage') },
      ],
    },
    {
      options: [
        { label: 'DP', cls: 'dp', active: this.dayPeak(), onClick: () => this.dayPeak.set(!this.dayPeak()) },
        { label: 'DA', cls: 'da', active: this.dayAvg(), onClick: () => this.dayAvg.set(!this.dayAvg()) },
        { label: 'DPM', cls: 'dpm', active: this.dayPeakMean(), onClick: () => this.dayPeakMean.set(!this.dayPeakMean()) },
        { label: 'DAM', cls: 'dam', active: this.dayAvgMean(), onClick: () => this.dayAvgMean.set(!this.dayAvgMean()) },
      ],
    },
    {
      options: [
        { label: 'WP', cls: 'wp', active: this.workPeak(), onClick: () => this.workPeak.set(!this.workPeak()) },
        { label: 'WA', cls: 'wa', active: this.workAvg(), onClick: () => this.workAvg.set(!this.workAvg()) },
        { label: 'WPM', cls: 'wpm', active: this.workPeakMean(), onClick: () => this.workPeakMean.set(!this.workPeakMean()) },
        { label: 'WAM', cls: 'wam', active: this.workAvgMean(), onClick: () => this.workAvgMean.set(!this.workAvgMean()) },
      ],
    },
    {
      options: [
        { label: 'Issued', cls: 'issued', active: this.issued(), onClick: () => this.issued.set(!this.issued()) },
      ],
    },
  ]);

  public data30 = signal<any[]>([]);
  public dataWeek = signal<any[]>([]);
  public dataMonth = signal<any[]>([]);
  public dataYear = signal<any[]>([]);
  public filteredRows30 = computed(() => this.getWorkingDaysData(this.data30()));

  public software = computed(() => this.gbl.currenttab()?.software || this.gbl.software() || '');
  public server = computed(() => this.gbl.currenttab()?.server || this.gbl.server() || '');
  public feature = computed(() => this.gbl.currenttab()?.feature || this.gbl.feature() || '');

  constructor() {
    effect(() => {
      this.Init30();
    });
  }

  getWorkingDaysData(data: any[]) {
    if (this.workingDays() == false) return data;
    return data.filter((item: any) => item.holi.toUpperCase() !== 'Y');
  }

  Init30() {
    const server = this.gbl.esc(this.server());
    const feature = this.gbl.esc(this.feature());
    if (!server || !feature) return;

    let argsgrid = {
      sql: `call esms_m.r_organization_indicator('${server}','${feature}')`,
    };

    this.api.httpPost('post_view_call', argsgrid).subscribe((res) => {
      this.rawIndicatorRows.set(Array.isArray(res?.['message']) ? res['message'] : []);
    });

    let args30 = {
      sql: `call esms_m.r_organization_chart_30('${server}','${feature}')`,
    };

    this.api.httpPost('post_view_call', args30).subscribe((res) => {
      this.data30.set(Array.isArray(res?.['message']) ? res['message'] : []);
    });

    let argsWeek = {
      sql: `call esms_m.r_organization_chart_week('${server}','${feature}')`,
    };

    this.api.httpPost('post_view_call', argsWeek).subscribe((res) => {
      this.dataWeek.set(Array.isArray(res?.['message']) ? res['message'] : []);
    });
    let argsMonth = {
      sql: `call esms_m.r_organization_chart_month('${server}','${feature}')`,
    };

    this.api.httpPost('post_view_call', argsMonth).subscribe((res) => {
      this.dataMonth.set(Array.isArray(res?.['message']) ? res['message'] : []);
    });
    let argsYear = {
      sql: `call esms_m.r_organization_chart_year('${server}','${feature}')`,
    };

    this.api.httpPost('post_view_call', argsYear).subscribe((res) => {
      this.dataYear.set(Array.isArray(res?.['message']) ? res['message'] : []);
    });
  }

  public selectedOptions = computed(() => {
    return {
      plotType: this.plotType(),
      dayPeak: this.dayPeak(),
      dayAvg: this.dayAvg(),
      dayPeakMean: this.dayPeakMean(),
      dayAvgMean: this.dayAvgMean(),
      workPeak: this.workPeak(),
      workAvg: this.workAvg(),
      workPeakMean: this.workPeakMean(),
      workAvgMean: this.workAvgMean(),
      issued: this.issued(),
    };
  });

  chartOption30 = computed(() => {
    return this.buildChart(this.filteredRows30(), this.selectedOptions(), 'Day');
  });
  chartOptionWeek = computed(() => {
    return this.buildChart(this.dataWeek(), this.selectedOptions(), 'Week');
  });
  chartOptionMonth = computed(() => {
    return this.buildChart(this.dataMonth(), this.selectedOptions(), 'Month');
  });
  chartOptionYear = computed(() => {
    return this.buildChart(this.dataYear(), this.selectedOptions(), 'Year');
  });

  buildChart(rowVals: any, selectedType: any, chartType: string): Highcharts.Options {
    const rows = rowVals;
    const type = selectedType;
    const isPct = type.plotType === 'percentage';
    const chartTilte = chartType;
    const series: any[] = [];

    if (type.issued && !isPct) {
      series.push({
        name: 'ISSUED',
        type: 'line',
        color: '#4b2288ff',
        data: rows.map((x: any) => Number(x.qty_i)),
      });
    }

    if (type.dayPeak) {
      series.push({
        name: 'DAY PEAK',
        type: chartTilte == 'Month' || chartTilte == 'Year' ? 'column' : 'line',
        color: '#0000d6',
        data: rows.map((x: any) => (isPct ? Number(x.p_dp) : Number(x.qty_dp))),
      });
    }

    if (type.dayAvg) {
      series.push({
        name: 'DAY AVERAGE',
        type: chartTilte == 'Month' || chartTilte == 'Year' ? 'column' : 'line',
        color: '#0ea5e9',
        data: rows.map((x: any) => (isPct ? Number(x.p_da) : Number(x.qty_da))),
      });
    }

    if (type.dayPeakMean) {
      series.push({
        name: 'DAY PEAK MEAN',
        ttype: chartTilte == 'Month' || chartTilte == 'Year' ? 'column' : 'line',
        color: '#0ea5e9',
        data: rows.map((x: any) => (isPct ? Number(x.p_dpm) : Number(x.qty_dpm))),
      });
    }

    if (type.dayAvgMean) {
      series.push({
        name: 'DAY AVERAGE MEAN',
        type: chartTilte == 'Month' || chartTilte == 'Year' ? 'column' : 'line',
        color: '#0ea5e9',
        data: rows.map((x: any) => (isPct ? Number(x.p_dam) : Number(x.qty_dam))),
      });
    }

    if (type.workPeak) {
      series.push({
        name: 'WORK PEAK',
        type: chartTilte == 'Month' || chartTilte == 'Year' ? 'column' : 'line',
        color: '#bf5000ff',
        data: rows.map((x: any) => (isPct ? Number(x.p_wp) : Number(x.qty_wp))),
      });
    }

    if (type.workAvg) {
      series.push({
        name: 'WORK AVERAGE',
        type: chartTilte == 'Month' || chartTilte == 'Year' ? 'column' : 'line',
        color: '#0ea5e9',
        data: rows.map((x: any) => (isPct ? Number(x.p_wa) : Number(x.qty_wa))),
      });
    }

    if (type.workPeakMean) {
      series.push({
        name: 'WORK PEAK MEAN',
        type: chartTilte == 'Month' || chartTilte == 'Year' ? 'column' : 'line',
        color: '#0ea5e9',
        data: rows.map((x: any) => (isPct ? Number(x.p_wpm) : Number(x.qty_wpm))),
      });
    }

    if (type.workAvgMean) {
      series.push({
        name: 'WORK AVERAGE MEAN',
        type: chartTilte == 'Month' || chartTilte == 'Year' ? 'column' : 'line',
        color: '#0ea5e9',
        data: rows.map((x: any) => (isPct ? Number(x.p_wam) : Number(x.qty_wam))),
      });
    }
    return {
      credits: {
        enabled: false,
      },
      chart: {
        type: 'line',
        zoomType: 'x',
        backgroundColor: 'transparent',
        style: { fontFamily: 'Inter, system-ui, sans-serif' },
        spacingTop: 35,
        spacingBottom: 10,
        spacingLeft: 6,
        spacingRight: 8,
        height: 360,
        panning: {
          enabled: true,
          type: 'x',
        },
        panKey: 'shift',
      },
      title: {
        text: undefined,
      },
      xAxis: {
        crosshair: {
          width: 1,
          color: '#887e7eff',
          dashStyle: 'Solid',
        },
        title: {
          text: chartTilte,
        },
        categories: rows.map((x: any) => {
          if (x.holi) {
            return x.holi.toUpperCase() == 'Y'
              ? "<span style='color: red;'>" + x.date + '</span>'
              : x.date;
          } else {
            return x.date;
          }
        }),
        gridLineColor: '#e0dedeff',
        gridLineWidth: 1,
        lineColor: '#3b3535ff',
        lineWidth: 1,
        labels: {
          rotation: -45,
          style: {
            color: '#000000ff',
            fontSize: '10px',
          },
        },
      },
      yAxis: {
        title: {
          text: undefined,
        },
        labels: {
          x: -10,
          format: isPct ? '{value} %' : '{value}',
          style: {
            color: '#000000ff',
            fontSize: '10px',
          },
        },
        lineColor: '#202023ff',
        lineWidth: 1,
        alternateGridColor: '#f6f6f6ff',
        gridLineWidth: 0,
      },
      series: series,
      plotOptions: {
        line: {
          dataLabels: {
            enabled: true,
            formatter: function (this: any) {
              const pointIndex = this.point?.index;
              if (pointIndex === 0) {
                return this.y;
              }
              const prevY = this.series?.data?.[pointIndex - 1]?.y;
              if (this.y !== prevY) {
                return this.y;
              }
              return null;
            },
          },
        },
        column: {
          dataLabels: {
            enabled: true,
            formatter: function (this: any) {
              const pointIndex = this.point?.index;
              if (pointIndex === 0) {
                return this.y;
              }
              const prevY = this.series?.data?.[pointIndex - 1]?.y;
              if (this.y !== prevY) {
                return this.y;
              }
              return null;
            },
          },
        },
      },
      legend: {
        enabled: false,
      },
      tooltip: {
        shared: true,
        backgroundColor: '#fff',
        style: {
          color: '#000',
        },
      },
    };
  }

  transposeData(rows: any) {
    const inverse = [
      { key: 'max_qty_i', label: 'Issued' },
      { key: 'max_qty_r', label: 'Reserved' },
      { key: 'qty_db', label: 'Borrow' },
      { key: 'qty_dp', label: 'Day Peak' },
      { key: 'qty_da', label: 'Day Avg' },
      { key: 'qty_dpm', label: 'Day Peak Mean' },
      { key: 'qty_dam', label: 'Day Avg Mean' },
      { key: 'qty_wp', label: 'Work Peak' },
      { key: 'qty_wa', label: 'Work Avg' },
      { key: 'qty_wpm', label: 'Work Peak Mean' },
      { key: 'qty_wam', label: 'Work Avg Mean' },
      { key: 'di', label: 'Users' },
      { key: 'ad', label: 'Denial Users' },
      { key: 'td', label: 'True Denial' },
      { key: 'avg_du', label: 'License Hours Used' },
      { key: 'tlh_24', label: 'License Hours Available' },
      { key: 'tot_du_q', label: `License Hours % - ${this.gbl.usagePerDay()} Hrs` },
    ];

    return inverse.map((m) => {
      const row: any = { description: m.label };
      for (const r of rows) {
        const available = (r.tlh_24 * this.gbl.usagePerDay()) / 24;
        if (m.key === 'tlh_24') {
          row[r.type] = this.gbl.valueFormat(available);
        } else if (m.key === 'tot_du_q') {
          const pct = (r.tot_du_q / available) * 100;
          row[r.type] = this.gbl.statusPercentFormatter({ value: pct });
        } else {
          row[r.type] = r[m.key];
        }
      }
      return row;
    });
  }
}
