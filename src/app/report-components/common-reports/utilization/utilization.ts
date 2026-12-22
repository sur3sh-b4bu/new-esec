import { ChangeDetectionStrategy, Component, signal, inject, computed, effect } from '@angular/core';
import * as Highcharts from 'highcharts';
import { HighchartsChartComponent } from 'highcharts-angular';
import { ColDef, ColGroupDef } from 'ag-grid-community';
import { AgGridAngular } from 'ag-grid-angular';
import { ApiService } from '@app/core/service/api.service';
import { Gblfunction } from '@app/core/service/gblfunction.service';
import { FilterBar, FilterToggleGroup } from '@app/shared/filter-bar/filter-bar';
import { Scatter } from './scatter';

@Component({
  selector: 'app-utilization',
  imports: [HighchartsChartComponent, AgGridAngular, FilterBar, Scatter],
  templateUrl: './utilization.html',
  styleUrl: './utilization.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Utilization {
  public api = inject(ApiService);
  public gbl = inject(Gblfunction);
  public chartValueType = signal<string>('year');
  public showGrid = signal<boolean>(false);

  public rowData = signal<any[]>([]);
  public loading = signal<boolean>(false);

  public plotType = signal<string>('value');
  public readonly plotGroups = computed<FilterToggleGroup[]>(() => [
    {
      title: 'Plot',
      options: [
        { label: 'Value', active: this.plotType() === 'value', onClick: () => this.plotType.set('value') },
        { label: 'Percentage', active: this.plotType() === 'percentage', onClick: () => this.plotType.set('percentage') },
      ],
    },
  ]);
  public dayPeak = signal<boolean>(true);
  public dayAvg = signal<boolean>(true);
  public dayPeakMean = signal<boolean>(true);
  public dayAvgMean = signal<boolean>(true);
  public workPeak = signal<boolean>(true);
  public workAvg = signal<boolean>(true);
  public workPeakMean = signal<boolean>(true);
  public workAvgMean = signal<boolean>(true);
  public issued = signal<boolean>(true);
  public distinctUsers = signal<boolean>(true);
  public workingDays = signal<string>('y');

  constructor() {
    effect(() => {
      this.initProcess(this.chartValueType());
    });
  }
  public colDefs = computed<(ColDef | ColGroupDef)[]>(() => this.loadColDefs());

  public software = computed(() => this.gbl.currenttab()?.software || this.gbl.software());
  public server = computed(() => this.gbl.currenttab()?.server || this.gbl.server());
  public feature = computed(() => this.gbl.currenttab()?.feature || this.gbl.feature());
  public startDate = computed(() => this.gbl.statusStartDate());
  public endDate = computed(() => this.gbl.statusEndDate());
  public startTime = computed(() => this.gbl.statusStartTime());
  public endTime = computed(() => this.gbl.statusEndTime());

  public filteredRows = computed(() => this.getWorkingDaysData(this.rowData() || []));

  public breadcrumbText = computed(() => {
    const intervalLabels: Record<string, string> = {
      scatter: 'Scatter',
      day: 'Day',
      week: 'Week',
      month: 'Month',
      quarter: 'Quarter',
      year: 'Year',
    };
    const interval = intervalLabels[this.chartValueType()] || this.chartValueType();
    const rows = this.filteredRows();
    const lastIssued = rows.length ? (rows[rows.length - 1]?.qty_i ?? '-') : '-';
    const parts = [
      'Utilization',
      interval,
      this.software(),
      this.server(),
      this.feature(),
      `${this.startDate()} To ${this.endDate()}`,
      `${this.startTime()} - ${this.endTime()}`,
      `Last Issued : ${lastIssued}`,
    ].filter(Boolean);
    return parts.join(', ');
  });

  initProcess(val: string) {
    if (val === 'scatter') {
      return;
    }
    const server = this.gbl.esc(this.server() || '');
    const feature = this.gbl.esc(this.feature() || '');
    if (!server || !feature) {
      this.rowData.set([]);
      return;
    }

    const startDate = this.gbl.esc(this.startDate());
    const endDate = this.gbl.esc(this.endDate());
    const startTime = this.gbl.esc(this.startTime());
    const endTime = this.gbl.esc(this.endTime());

    const procMap: Record<string, string> = {
      day: 'r_organization_utilization_date',
      week: 'r_organization_utilization_week',
      month: 'r_organization_utilization_month',
      quarter: 'r_organization_utilization_qtr',
      year: 'r_organization_utilization_year',
    };

    const sql =
      val === 'scatter'
        ? `call esms_m.r_organization_utilization_scatter('${server}','${feature}','${startDate}','${endDate}','${this.gbl.esc(this.workingDays())}')`
        : procMap[val]
          ? `call esms_m.${procMap[val]}('${server}','${feature}','${startDate}','${endDate}','${startTime}','${endTime}')`
          : '';

    this.loading.set(true);
    this.api.httpPost('post_view_call', { sql }).subscribe({
      next: (result: any) => {
        this.rowData.set(result?.['message']);
        this.loading.set(false);
      },
      error: (err) => {
        this.gbl.handleHttpError('Utilization Load', err, false);
        this.loading.set(false);
      },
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
      distinctUsers: this.distinctUsers(),
    };
  });

  chartOptions = computed<Highcharts.Options>(() => {
    const rows = this.filteredRows();
    const type = this.selectedOptions();
    const chartType = this.chartValueType();
    const isPct = type.plotType === 'percentage';
    const self = this;

    if (chartType === 'scatter') {
      const scatter = this.getScatterData(rows);
      return {
        credits: { enabled: false },
        accessibility: { enabled: false },
        chart: {
          type: 'line',
          zooming: { type: 'x' },
          backgroundColor: 'transparent',
          height: 700,
        },
        title: { text: undefined },
        xAxis: {
          categories: scatter.categories,
          crosshair: { width: 1, color: '#887e7eff' },
          labels: { rotation: -45, style: { color: '#000', fontSize: '10px' } },
        },
        yAxis: {
          title: { text: 'Utilization' },
          gridLineWidth: 1,
          gridLineDashStyle: 'LongDash',
          alternateGridColor: '#fbfbfb',
        },
        series: scatter.series as Highcharts.SeriesOptionsType[],
        legend: { enabled: true },
        tooltip: { shared: false },
      };
    }

    const isLineInterval = chartType === 'day' || chartType === 'week';
    const mainSeriesType: 'line' | 'column' = isLineInterval ? 'line' : 'column';
    const series: Highcharts.SeriesOptionsType[] = [];
    const plotLines: Highcharts.YAxisPlotLinesOptions[] = [];
    const currentStats = this.stats();

    const metricConfigs = [
      {
        enabled: type.dayPeak,
        name: 'DP',
        field: isPct ? 'p_dp' : 'qty_dp',
        lineColor: '#1414e1',
        colColor: 'rgba(20, 20, 225, 0.25)',
      },
      {
        enabled: type.dayAvg,
        name: 'DA',
        field: isPct ? 'p_da' : 'qty_da',
        lineColor: '#5c8001',
        colColor: 'rgba(92, 128, 1, 0.25)',
      },
      {
        enabled: type.workPeak,
        name: 'WP',
        field: isPct ? 'p_wp' : 'qty_wp',
        lineColor: '#fb6107',
        colColor: 'rgba(251, 97, 7, 0.25)',
      },
      {
        enabled: type.workAvg,
        name: 'WA',
        field: isPct ? 'p_wa' : 'qty_wa',
        lineColor: '#fbb02d',
        colColor: 'rgba(251, 176, 45, 0.25)',
      },
    ];

    for (const m of metricConfigs) {
      if (!m.enabled) continue;
      series.push({
        name: m.name,
        type: mainSeriesType,
        color: mainSeriesType === 'column' ? m.colColor : m.lineColor,
        data: rows.map((x: any) => Number(x?.[m.field]) || 0),
        zIndex: 2,
      } as Highcharts.SeriesOptionsType);
    }

    const meanConfigs = [
      {
        enabled: type.dayPeakMean,
        id: 'id_dpm',
        name: 'DPM',
        color: '#ff006e',
        value: currentStats.dpm.value,
      },
      {
        enabled: type.dayAvgMean,
        id: 'id_dam',
        name: 'DAM',
        color: '#3a86ff',
        value: currentStats.dam.value,
      },
      {
        enabled: type.workPeakMean,
        id: 'id_wpm',
        name: 'WPM',
        color: '#7a4419',
        value: currentStats.wpm.value,
      },
      {
        enabled: type.workAvgMean,
        id: 'id_wam',
        name: 'WAM',
        color: '#7cb518',
        value: currentStats.wam.value,
      },
    ];

    for (const mean of meanConfigs) {
      if (!mean.enabled) continue;
      series.push({
        name: mean.name,
        type: 'line',
        color: mean.color,
        lineWidth: 2,
        zIndex: 6,
        marker: {
          enabled: false,
          radius: 0,
          states: { hover: { enabled: true, radius: 4 } },
        },
        dataLabels: { enabled: false },
        data: rows.map(() => mean.value),
      });
      plotLines.push({
        id: mean.id,
        color: 'transparent',
        width: 2,
        zIndex: 99,
        value: mean.value,
        label: {
          text: mean.name,
          verticalAlign: 'bottom',
          textAlign: 'right',
          y: -4,
          x: 28,
          rotation: 0,
          style: { fontSize: '10px', fontWeight: '600', color: '#1e293b' },
        },
      });
    }

    const changeOnlyDataLabels = {
      enabled: true,
      style: {
        fontSize: '11px',
        textOutline: 'none',
        fontWeight: '500',
      },
      formatter: function (this: any) {
        const idx = this.point?.index;
        const prevY = idx > 0 ? this.series?.data?.[idx - 1]?.y : null;
        if (idx === 0 || this.y !== prevY) {
          return self.formatYAxisValue(Number(this.y)) || String(this.y);
        }
        return null;
      },
    };

    if (!isPct && type.issued) {
      series.push({
        name: 'ISSUED',
        type: 'line',
        color: '#a855f7',
        lineWidth: 1.5,
        zIndex: 4,
        dataLabels: changeOnlyDataLabels,
        data: rows.map((x: any) => Number(x?.qty_i) || 0),
      });
    }

    if (type.distinctUsers) {
      series.push({
        name: 'DISTINCT USER',
        type: 'line',
        color: '#0f766e',
        lineWidth: 1.5,
        zIndex: 5,
        dataLabels: changeOnlyDataLabels,
        data: rows.map((x: any) => Number(isPct ? x?.p_c_user : x?.c_user) || 0),
      });
    }

    const categories = rows.map((x: any) => String(x?.date ?? ''));
    const holidaySet = new Set(
      rows
        .filter((x: any) => String(x?.holi_date ?? x?.holi ?? '').toUpperCase() === 'Y')
        .map((x: any) => String(x?.date ?? '')),
    );

    return {
      credits: { enabled: false },
      accessibility: { enabled: false },
      chart: {
        type: 'line',
        zooming: { type: 'x' },
        backgroundColor: 'transparent',
        style: { fontFamily: 'Inter, system-ui, sans-serif' },
        spacingTop: 25,
        spacingBottom: 10,
        spacingLeft: 6,
        spacingRight: 12,
        height: 700,
      },
      title: { text: undefined },
      xAxis: {
        crosshair: { width: 1, color: '#887e7eff', dashStyle: 'Solid' },
        title: {
          text:
            chartType === 'year'
              ? 'Year'
              : chartType === 'month'
                ? 'Month'
                : chartType === 'quarter'
                  ? 'Quarter'
                  : chartType === 'week'
                    ? 'Week'
                    : 'Date',
        },
        categories,
        gridLineColor: '#e0dedeff',
        gridLineWidth: 1,
        lineColor: '#3b3535ff',
        lineWidth: 1,
        labels: {
          rotation: isLineInterval ? -45 : 0,
          useHTML: chartType === 'day',
          style: { color: '#000000', fontSize: '10px' },
          formatter: function (this: any) {
            const val = String(this.value ?? '');
            if (chartType === 'day' && holidaySet.has(val)) {
              return `<span style="color: red;">${val}</span>`;
            }
            const parts = val.split('-');
            if (parts.length === 3) {
              if (chartType === 'year') return parts[2];
              if (chartType === 'month') return `${parts[1]}-${parts[2]}`;
            }
            return val;
          },
        },
      },
      yAxis: {
        crosshair: { width: 1, color: 'grey' },
        title: { text: 'Utilization' },
        min: isPct ? 0 : undefined,
        plotLines,
        labels: {
          style: { color: '#000000', fontSize: '10px' },
          formatter: function (this: any) {
            return self.formatYAxisValue(Number(this.value));
          },
        },
        lineColor: '#202023ff',
        lineWidth: 1,
        alternateGridColor: '#fbfbfb',
        gridLineWidth: 1,
        gridLineDashStyle: 'LongDash',
      },
      series,
      plotOptions: {
        series: {
          marker: { enabled: true, symbol: 'circle', radius: 3 },
        },
        column: {
          borderWidth: 0,
          dataLabels: {
            enabled: true,
            style: { color: '#334155', fontSize: '10px', textOutline: 'none', fontWeight: '500' },
            formatter: function (this: any) {
              if (!this.y) return null;
              return self.formatYAxisValue(Number(this.y)) || String(this.y);
            },
          },
        },
      },
      legend: { enabled: false },
      tooltip: {
        shared: false,
        useHTML: true,
        backgroundColor: '#fff',
        headerFormat: '<div>{point.key}</div>',
        pointFormat:
          '<div><span style="color:{series.color}">&#9679;</span> {series.name}: <b>{point.y}</b></div>',
        style: { color: '#000' },
      },
    };
  });

  public nonZeroDayData = computed(() =>
    this.filteredRows().filter((val: any) => Number(val?.qty_dp) !== 0),
  );

  public nonZeroWorkData = computed(() =>
    this.filteredRows().filter((val: any) => Number(val?.qty_wp) !== 0),
  );

  public stats = computed(() => ({
    nonZeroDayLen: this.nonZeroDayData().length,
    nonZeroWorkLen: this.nonZeroWorkData().length,
    dp: this.calculateMax('dp'),
    da: this.calculateMax('da'),
    wp: this.calculateMax('wp'),
    wa: this.calculateMax('wa'),
    dpm: this.calculateMean('dp'),
    dam: this.calculateMean('da'),
    wpm: this.calculateMean('wp'),
    wam: this.calculateMean('wa'),
  }));

  private getNonZeroByKey(key: 'dp' | 'da' | 'wp' | 'wa') {
    return key === 'dp' || key === 'da' ? this.nonZeroDayData() : this.nonZeroWorkData();
  }

  calculateMean(key: 'dp' | 'da' | 'wp' | 'wa') {
    const data = this.getNonZeroByKey(key);
    if (!data.length) return { value: 0, label: `${key.toUpperCase()}M` };

    const vals = data.map((e: any) => Number(e['qty_' + key]) || 0);
    const meanValue = Number((vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(1));
    const pctVals = data.map((e: any) => Number(e['p_' + key]) || 0).filter((p) => p !== 0);
    const meanPercentage = pctVals.length
      ? Number((pctVals.reduce((a, b) => a + b, 0) / pctVals.length).toFixed(1))
      : 0;

    const above = vals.filter((v) => v >= meanValue).length;
    const abovePct = ((above / data.length) * 100).toFixed(1);

    return {
      value: this.plotType() === 'percentage' ? meanPercentage : meanValue,
      label: `${key.toUpperCase()}M ${meanValue.toLocaleString()} (${meanPercentage}%) [${above.toLocaleString()}/${data.length.toLocaleString()} => ${abovePct}%]`,
    };
  }

  calculateMax(key: 'dp' | 'da' | 'wp' | 'wa') {
    const data = this.getNonZeroByKey(key);
    if (!data.length) return { value: 0, label: key.toUpperCase() };

    const vals = data.map((e: any) => Number(e['qty_' + key]) || 0);
    const maxVal = Math.max(...vals);
    const maxPctList = data
      .filter((e: any) => (Number(e['qty_' + key]) || 0) === maxVal)
      .map((e: any) => Number(e['p_' + key]) || 0);
    const maxPct = maxPctList.length ? Math.max(...maxPctList) : 0;
    const above = vals.filter((v) => v >= maxVal).length;
    const abovePct = ((above / data.length) * 100).toFixed(1);

    return {
      value: maxVal,
      label: `${key.toUpperCase()} ${maxVal.toLocaleString()} (${maxPct}%) [${above.toLocaleString()}/${data.length.toLocaleString()} => ${abovePct}%]`,
    };
  }

  getWorkingDaysData(data: any[]) {
    if (this.chartValueType() !== 'day' || this.workingDays() !== 'y') return data;
    return (data || []).filter(
      (item: any) => String(item?.holi_date ?? item?.holi ?? '').toUpperCase() !== 'Y',
    );
  }

  getScatterData(data: any[]) {
    const grouped: Record<string, Map<string, number>> = {};
    const times = new Set<string>();

    for (const item of data || []) {
      const dateKey = String(item?.c_date ?? '');
      const timeKey = String(item?.c_time ?? '');
      if (!dateKey || !timeKey) continue;
      times.add(timeKey);
      if (!grouped[dateKey]) grouped[dateKey] = new Map();
      grouped[dateKey].set(timeKey, Number(item?.qty_u ?? 0));
    }

    const categories = Array.from(times).sort();
    const series = Object.keys(grouped).map((date, idx) => ({
      name: date,
      type: 'line',
      visible: idx === 0,
      data: categories.map((t) => grouped[date].get(t) ?? null),
    }));

    return { categories, series };
  }

  formatYAxisValue(value: number): string {
    if (value === 0) return '';
    if (this.plotType() === 'percentage') {
      return !this.distinctUsers() && value >= 110 ? '' : `${value}%`;
    }
    if (value < 1000) return String(value);
    if (value < 1000000) return `${(value / 1000).toFixed(1)} K`;
    if (value < 1000000000) return `${(value / 1000000).toFixed(1)} M`;
    if (value < 1000000000000) return `${(value / 1000000000).toFixed(1)} B`;
    return `${(value / 1000000000000).toFixed(1)} T`;
  }

  loadColDefs(): (ColDef | ColGroupDef)[] {
    const headerMap: Record<string, string> = {
      day: 'Date',
      week: 'Week',
      month: 'Month',
      quarter: 'Quarter',
      year: 'Year',
    };

    const colfirst = headerMap[this.chartValueType()] ?? 'Date';

    return [
      { headerName: 'S.No', valueGetter: 'node.rowIndex + 1', width: 65, pinned: 'left' },
      { headerName:  colfirst, field: 'date', width: 100 },
      ...(this.chartValueType() === 'day' ? [{ headerName: 'Holiday', field: 'holi_date', width: 90 }] : []),
      { headerName: '(Max)Issued', field: 'qty_i', width: 100 },
      { headerName: 'Reserved', field: 'qty_r', width: 90 },
      { headerName: 'Borrow', field: 'qty_db', width: 80 },
      {
        headerName: 'Day Peak',
        children: [
          { headerName: 'Qty', field: 'qty_dp', width: 90 },
          {
            headerName: '%',
            field: 'p_dp',
            width: 70,
            valueFormatter: this.gbl.statusPercentFormatter.bind(this.gbl),
          },
        ],
      },
      {
        headerName: 'Day Average',
        children: [
          { headerName: 'Qty', field: 'qty_da', width: 90 },
          {
            headerName: '%',
            field: 'p_da',
            width: 70,
            valueFormatter: this.gbl.statusPercentFormatter.bind(this.gbl),
          },
        ],
      },
      ...(this.chartValueType() != "day" ? [{
        headerName: 'Day Peak Mean',
        children: [
          { headerName: 'Qty', field: 'qty_dpm', width: 90 },
          {
            headerName: '%',
            field: 'p_dpm',
            width: 70,
            valueFormatter: this.gbl.statusPercentFormatter.bind(this.gbl),
          },
        ],
      }] : []),
      ...(this.chartValueType() != "day" ? [{
        headerName: 'Day Average Mean',
        children: [
          { headerName: 'Qty', field: 'qty_dam', width: 90 },
          {
            headerName: '%',
            field: 'p_dam',
            width: 70,
            valueFormatter: this.gbl.statusPercentFormatter.bind(this.gbl),
          },
        ],
      }] : []),
      {
        headerName: 'Work Peak',
        children: [
          { headerName: 'Qty', field: 'qty_wp', width: 90 },
          {
            headerName: '%',
            field: 'p_wp',
            width: 70,
            valueFormatter: this.gbl.statusPercentFormatter.bind(this.gbl),
          },
        ],
      },
      {
        headerName: 'Work Average',
        children: [
          { headerName: 'Qty', field: 'qty_wa', width: 90 },
          {
            headerName: '%',
            field: 'p_wa',
            width: 70,
            valueFormatter: this.gbl.statusPercentFormatter.bind(this.gbl),
          },
        ],
      },
      ...(this.chartValueType() != "day" ? [{
        headerName: 'Work Peak Mean',
        children: [
          { headerName: 'Qty', field: 'qty_wpm', width: 90 },
          {
            headerName: '%',
            field: 'p_wpm',
            width: 70,
            valueFormatter: this.gbl.statusPercentFormatter.bind(this.gbl),
          },
        ],
      }] : []),
      ...(this.chartValueType() != "day" ? [{
        headerName: 'Work Average Mean',
        children: [
          { headerName: 'Qty', field: 'qty_wam', width: 90 },
          {
            headerName: '%',
            field: 'p_wam',
            width: 70,
            valueFormatter: this.gbl.statusPercentFormatter.bind(this.gbl),
          },
        ],
      }] : []),
      {
        headerName: 'Distinct User',
        children: [
          { headerName: 'User', field: 'c_user', width: 90 },
          { headerName: '%', field: 'p_c_user', width: 70 },
        ],
      },
      ...(colfirst == 'day' ? [{ headerName: '%100', field: 'p100', width: 80 }] : []),
    ];
  }
}
