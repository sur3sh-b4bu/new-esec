import { ChangeDetectionStrategy, Component, WritableSignal, computed, effect, inject, signal } from '@angular/core';
import * as Highcharts from 'highcharts';
import { Subscription, forkJoin } from 'rxjs';
import { HighchartsChartComponent } from 'highcharts-angular';
import { ApiService } from '@app/core/service/api.service';
import { Gblfunction } from '@app/core/service/gblfunction.service';
import { FilterBar, FilterToggleGroup } from '@app/shared/filter-bar/filter-bar';

@Component({
  selector: 'app-qos',
  imports: [HighchartsChartComponent, FilterBar],
  templateUrl: './qos.html',
  styleUrl: './qos.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Qos {
  public api = inject(ApiService);
  public gbl = inject(Gblfunction);
  private activeSub?: Subscription;

  public mode = signal<'linear' | 'actual'>('linear');
  public dataType = signal<'date' | 'data'>('date');
  public hoursType = signal<'24hours' | 'workingHours'>('24hours');
  public workingDays = signal<boolean>(false);
  public reductionInput = signal<number>(1);
  public percentageInput = signal<number>(90);
  public showExtrapolation = signal<boolean>(false);
  public hoursPerDay = signal<boolean>(false);

  public showNormalAnnotation = signal<boolean>(true);
  public showLinearRegression = signal<boolean>(false);
  public showPolyRegression = signal<boolean>(false);
  public polyOrder = signal<number>(2);

  public rowData = signal<any[]>([]);
  public rowData2 = signal<any[]>([]);
  public actualData = signal<any[]>([]);
  public linearData = signal<any[]>([]);
  public linearUsageData = signal<any[]>([]);
  public xaxisCount = signal<number>(0);

  public software = computed(() => this.gbl.currenttab()?.software || this.gbl.software() || '');
  public server = computed(() => this.gbl.currenttab()?.server || this.gbl.server() || '');
  public feature = computed(() => this.gbl.currenttab()?.feature || this.gbl.feature() || '');
  public readonly filterGroups = computed<FilterToggleGroup[]>(() => [
    {
      options: [
        { label: 'Linear', active: this.mode() === 'linear', onClick: () => this.mode.set('linear') },
        { label: 'Actual', active: this.mode() === 'actual', onClick: () => this.mode.set('actual') },
      ],
    },
    {
      options: [
        { label: 'Date', active: this.dataType() === 'date', onClick: () => this.dataType.set('date') },
        { label: 'Data', active: this.dataType() === 'data', onClick: () => this.dataType.set('data') },
      ],
    },
    {
      options: [
        { label: '24 Hours', active: this.hoursType() === '24hours', onClick: () => this.hoursType.set('24hours') },
        {
          label: `Working Hours Usage ${this.gbl.statusStartTime()} - ${this.gbl.statusEndTime()}`,
          active: this.hoursType() === 'workingHours',
          onClick: () => this.hoursType.set('workingHours'),
        },
      ],
    },
  ]);

  constructor() {
    effect(() => {
      this.initProcess();
    });

    effect(() => {
      this.gbl.usagePerDay();
      if (this.rowData2().length > 0) {
        this.processUsageDataLinear();
      }
    });
  }

  initProcess() {
    const server = this.gbl.esc(this.server());
    const feature = this.gbl.esc(this.feature());
    const category = this.dataType();
    const wrkingHrs = this.hoursType() === '24hours' ? '24' : 'workingHours';
    const isWorking = this.workingDays() ? 'N' : 'Y';
    const reduction = Number(this.reductionInput()) || 1;
    const startDate = this.gbl.esc(this.gbl.statusStartDate());
    const endDate = this.gbl.esc(this.gbl.statusEndDate());
    const startTime =
      this.hoursType() === '24hours' ? '00:00' : this.gbl.esc(this.gbl.statusStartTime());
    const endTime =
      this.hoursType() === '24hours' ? '24:00' : this.gbl.esc(this.gbl.statusEndTime());
    this.gbl.statusReload();

    this.activeSub?.unsubscribe();
    if (!server || !feature) {
      this.rowData.set([]);
      this.rowData2.set([]);
      this.linearData.set([]);
      this.actualData.set([]);
      this.linearUsageData.set([]);
      return;
    }

    const args = {
      sql: `call esms_m.r_organization_qos('${server}','${feature}','${category}','${wrkingHrs}','${isWorking}','${reduction}','${startDate}','${endDate}','${startTime}','${endTime}')`,
    };
    const args2 = {
      sql: `call esms_m.r_organization_qos_1('${server}','${feature}','${wrkingHrs}','${isWorking}','${reduction}','${startDate}','${endDate}')`,
    };

    this.activeSub = forkJoin({
      qosData: this.api.httpPost('post_view_call', args),
      usageData: this.api.httpPost('post_view_call', args2),
    }).subscribe({
      next: ({ qosData, usageData }: any) => {
        this.rowData.set(qosData['message']);
        this.rowData2.set(usageData['message']);
        this.processDataLinear();
        this.processDataActual();
        this.processUsageDataLinear();
      },
      error: (err) => {
        this.gbl.handleHttpError('QOS Load', err, false);
      },
    });
  }

  setNum(sig: WritableSignal<number>, raw: string, min = 0, max = Infinity) {
    const val = Number(raw);
    if (raw.trim() && val >= min && val <= max) {
      sig.set(val);
    }
  }

  processDataLinear() {
    const rows = this.rowData();
    if (!rows.length) {
      this.linearData.set([]);
      return;
    }

    const resultArray: number[] = [];
    for (let i = 0; i < rows.length; i++) {
      const data = Number(rows[i]?.['used']) || 0;
      for (let j = 1; j <= data; j++) {
        resultArray[j] = (resultArray[j] || 0) + 1;
      }
    }

    const limitFromSettings = Number(this.gbl.settings()['QOS_REDUCTION_POPUP_VALUE']) || 10000;
    const arrayLength = Math.max(0, resultArray.length - 1);
    const result = Array.from({ length: arrayLength }, (_, i) => {
      const licUsed = i + 1;
      const dayUsed = resultArray[i + 1] ?? 0;
      const percentage = (dayUsed / rows.length) * 100;
      return {
        licUsed,
        dayUsed,
        percentage: Number(percentage.toFixed(1)),
      };
    });

    if (arrayLength > limitFromSettings && this.reductionInput() === 1) {
      this.xaxisCount.set(arrayLength);
    }
    this.linearData.set(result);
  }

  processDataActual() {
    const rows = this.rowData();
    if (!rows.length) {
      this.xaxisCount.set(0);
      this.actualData.set([]);
      return;
    }

    const nonZeroData = rows.filter((item) => Number(item?.used) !== 0);
    const uniqueUsed = [...new Set(nonZeroData.map((item) => Number(item.used)))];
    this.xaxisCount.set(uniqueUsed.length);

    const result = uniqueUsed
      .map((licUsed) => {
        const dayUsed = nonZeroData.filter((item) => Number(item.used) >= licUsed).length;
        const percentage = (dayUsed / rows.length) * 100;
        return {
          licUsed,
          dayUsed,
          percentage: Number(percentage.toFixed(1)),
        };
      })
      .sort((a, b) => a.licUsed - b.licUsed);

    this.actualData.set(result);
  }

  processUsageDataLinear() {
    const rows = this.rowData2();
    const inputHrs = Number(this.gbl.usagePerDay()) || 10;
    if (!rows.length || inputHrs <= 0) {
      this.linearUsageData.set([]);
      return;
    }

    const resultArray: number[] = [];
    for (let i = 0; i < rows.length; i++) {
      const data = Number(rows[i]?.['used']) || 0;
      const licVal = Math.ceil(data / inputHrs);
      for (let j = 1; j <= licVal; j++) {
        resultArray[j] = (resultArray[j] || 0) + 1;
      }
    }

    const arrayLength = Math.max(0, resultArray.length - 1);
    const result = Array.from({ length: arrayLength }, (_, i) => {
      const licUsed = i + 1;
      const dayUsed = resultArray[i + 1] ?? 0;
      const percentage = (dayUsed / rows.length) * 100;
      return {
        licUsed,
        dayUsed,
        percentage: Number(percentage.toFixed(1)),
      };
    });

    this.linearUsageData.set(result);
  }

  totalLabel = computed(() => {
    const prefix = this.dataType() === 'date' ? 'Total Days : ' : 'Total Data points : ';
    return prefix + this.gbl.valueFormat(this.rowData().length);
  });

  unusedLabel = computed(() => {
    const zeroCount = this.rowData().filter((item) => Number(item?.used) === 0).length;
    const prefix = this.dataType() === 'date' ? 'Unused Days : ' : 'Unused Data points : ';
    return prefix + this.gbl.valueFormat(zeroCount);
  });

  breadcrumb = computed(() => {
    const startTime = this.hoursType() === '24hours' ? '00:00' : this.gbl.statusStartTime();
    const endTime = this.hoursType() === '24hours' ? '24:00' : this.gbl.statusEndTime();
    const parts = [
      'QOS',
      this.software(),
      this.server(),
      this.feature(),
      `${this.gbl.statusStartDate()} To ${this.gbl.statusEndDate()}`,
      `${startTime} - ${endTime}`,
    ].filter(Boolean);
    return parts.join(', ');
  });

  qosAnalysis = computed(() => {
    const isLinear = this.mode() === 'linear';
    const data = isLinear ? this.linearData() : this.actualData();
    const usageData = this.linearUsageData();
    const reduction = Number(this.reductionInput()) || 1;
    const targetQos = Number(this.percentageInput()) || 90;
    const targetPct = 100 - targetQos;

    const normalPred = this.getPercentageValue(
      data.map((d) => d.licUsed),
      data.map((d) => d.percentage),
      targetPct,
      reduction,
    );

    const usagePred = this.getPercentageValue(
      usageData.map((d) => d.licUsed),
      usageData.map((d) => d.percentage),
      targetPct,
      reduction,
    );

    const rawPairs: [number, number][] = data.map((d) => [d.licUsed, d.percentage]);
    const linearModel = isLinear
      ? this.buildExtrapolation(rawPairs, 1, targetPct, reduction)
      : { points: [] as [number, number][], prediction: normalPred };
    const polyModel = isLinear
      ? this.buildExtrapolation(rawPairs, this.polyOrder(), targetPct, reduction)
      : { points: [] as [number, number][], prediction: normalPred };

    return { targetQos, normalPred, usagePred, linearModel, polyModel };
  });

  chartOptions = computed<Highcharts.Options>(() => {
    const isLinear = this.mode() === 'linear';
    const data = isLinear ? this.linearData() : this.actualData();
    const totalCount = this.rowData().length;
    const analysis = this.qosAnalysis();
    const series: Highcharts.SeriesOptionsType[] = [];

    series.push({
      name: 'Percentage',
      type: 'column',
      yAxis: 0,
      color: '#46C2CB',
      data: isLinear
        ? data.map((d) => [d.licUsed, d.percentage] as [number, number])
        : data.map((d) => d.percentage),
    });

    series.push({
      name: this.dataType() === 'date' ? 'Days Used' : 'Data Points',
      type: 'line',
      yAxis: 1,
      color: '#eab308',
      data: isLinear
        ? data.map((d) => [d.licUsed, d.dayUsed] as [number, number])
        : data.map((d) => d.dayUsed),
      dataLabels: {
        enabled: true,
        format: '{point.y}',
        borderRadius: 3,
        backgroundColor: 'rgba(255, 165, 0, 0.25)',
        padding: 3,
        y: -6,
        style: { fontSize: '10px', fontWeight: '600', color: '#334155', textOutline: 'none' },
      },
    });

    if (this.showNormalAnnotation() && analysis.normalPred.achievable && totalCount > 0) {
      const markerX = isLinear ? analysis.normalPred.xaxisVal : analysis.normalPred.index;
      series.push({
        name: `Percentage (${analysis.targetQos})`,
        type: 'line',
        yAxis: 1,
        color: '#1414e1',
        marker: { radius: 0 },
        data: [
          [markerX, 0],
          [markerX, totalCount],
        ],
        dataLabels: {
          enabled: true,
          formatter: function () {
            return this.y === 0 ? null : analysis.normalPred.licCntText;
          },
          borderRadius: 3,
          backgroundColor: 'rgba(20, 20, 225, 0.22)',
          padding: 3,
          y: -6,
          style: { fontSize: '10px', fontWeight: '600', color: '#1414e1', textOutline: 'none' },
        },
      });
    }

    if (isLinear && this.hoursPerDay() && this.linearUsageData().length > 0) {
      const usageData = this.linearUsageData();
      series.push({
        name: 'Usage Percentage',
        type: 'line',
        yAxis: 0,
        color: '#c508c5',
        lineWidth: 1.5,
        data: usageData.map((d) => [d.licUsed, d.percentage] as [number, number]),
      });

      if (analysis.usagePred.achievable && totalCount > 0) {
        const usageX = analysis.usagePred.xaxisVal;
        series.push({
          name: `Usage Percentage (${analysis.targetQos})`,
          type: 'line',
          yAxis: 1,
          color: '#c508c5',
          marker: { radius: 0 },
          data: [
            [usageX, 0],
            [usageX, totalCount],
          ],
          dataLabels: {
            enabled: true,
            formatter: function () {
              return this.y === 0 ? null : analysis.usagePred.licCntText;
            },
            style: { fontSize: '10px', fontWeight: '600', color: '#c508c5', textOutline: 'none' },
          },
        });
      }
    }

    if (isLinear && this.showLinearRegression() && analysis.linearModel.points.length > 0) {
      series.push({
        name: 'Percentage (Linear Regression)',
        type: 'line',
        yAxis: 0,
        color: '#ef4444',
        dashStyle: 'Dash',
        marker: { enabled: true, radius: 2 },
        data: analysis.linearModel.points,
      });
    }

    if (isLinear && this.showPolyRegression() && analysis.polyModel.points.length > 0) {
      series.push({
        name: `Percentage (Polynomial Order ${this.polyOrder()})`,
        type: 'line',
        yAxis: 0,
        color: '#16a34a',
        dashStyle: 'ShortDash',
        marker: { enabled: true, radius: 2 },
        data: analysis.polyModel.points,
      });
    }

    return {
      credits: { enabled: false },
      accessibility: { enabled: false },
      chart: {
        type: 'line',
        height: 820,
        width: 2080,
        zooming: { type: 'x' },
        panning: { enabled: true },
        panKey: 'shift',
        backgroundColor: 'transparent',
        style: { fontFamily: 'Inter, system-ui, sans-serif' },
        spacingTop: 10,
        spacingBottom: 10,
        spacingLeft: 6,
        spacingRight: 8,
      },
      title: { text: undefined },
      xAxis: {
        categories: isLinear ? undefined : data.map((d) => String(d.licUsed)),
        tickInterval: 1,
        crosshair: { width: 1, color: '#887e7eff', dashStyle: 'Solid' },
        title: { text: 'License Used', style: { fontSize: '11px', color: '#64748b' } },
        gridLineColor: '#e0dedeff',
        gridLineWidth: 1,
        lineColor: '#3b3535ff',
        lineWidth: 1,
        labels: { style: { color: '#000000ff', fontSize: '10px' } },
      },
      yAxis: [
        {
          title: { text: 'Percentage', style: { fontSize: '11px', color: '#64748b' } },
          min: 0,
          endOnTick: false,
          labels: { format: '{value}%', style: { color: '#000000ff', fontSize: '10px' } },
          lineColor: '#202023ff',
          lineWidth: 1,
          alternateGridColor: '#f6f6f6ff',
          gridLineWidth: 1,
        },
        {
          title: { text: 'Days Used', style: { fontSize: '11px', color: '#64748b' } },
          opposite: true,
          min: 0,
          max: totalCount > 0 ? totalCount * 1.1 : undefined,
          endOnTick: false,
          labels: { style: { color: '#eab308', fontSize: '10px' } },
          gridLineWidth: 0,
        },
      ],
      series,
      plotOptions: {
        series: {
          pointRange: 1,
        },
        column: {
          borderWidth: 0,
          dataLabels: {
            enabled: true,
            format: '{point.y}',
            style: { fontSize: '9px', fontWeight: '500', color: '#334155' },
          },
        },
        line: {
          dataLabels: {
            enabled: true,
            style: { fontSize: '9px', fontWeight: '500', color: '#334155' },
          },
        },
      },
      legend: { enabled: true },
      tooltip: { shared: true, backgroundColor: '#fff', style: { color: '#000' } },
    };
  });

  getPercentageValue(xValues: number[], yValues: number[], targetPct: number, reduction: number) {
    const target = Number(targetPct.toFixed(1));
    if (!yValues.length || !xValues.length) {
      return { achievable: false, index: -1, licCntText: 'QOS not achievable', xaxisVal: 0 };
    }

    let idx = -1;
    let pctIdx = -1;
    let xFraction = 0;

    for (let i = 0; i < yValues.length - 1; i++) {
      const cur = yValues[i];
      const next = yValues[i + 1];
      if (target <= cur && target >= next && cur !== next) {
        xFraction = (cur - target) / (cur - next);
        idx = i + xFraction;
        pctIdx = i;
        break;
      }
      if (cur === target && next === target) {
        idx = i + 1;
        pctIdx = i;
        break;
      }
    }

    if (idx === -1) {
      const exactIdx = yValues.findIndex((v) => Number(v.toFixed(1)) === target);
      if (exactIdx === -1) {
        return { achievable: false, index: -1, licCntText: 'QOS not achievable', xaxisVal: 0 };
      }
      idx = exactIdx;
      pctIdx = exactIdx;
    }

    const xDiff =
      xValues.length > 1 && pctIdx + 1 < xValues.length ? xValues[pctIdx + 1] - xValues[pctIdx] : 0;
    const xaxisVal = xValues[pctIdx] + xFraction * xDiff;
    const scaledLic = Number(xaxisVal.toFixed(1)) * reduction;

    return {
      achievable: true,
      index: idx,
      licCntText: String(this.gbl.valueFormat(Number(scaledLic.toFixed(1)))),
      xaxisVal,
    };
  }

  buildExtrapolation(
    rawPoints: [number, number][],
    degree: number,
    targetPct: number,
    reduction: number,
  ) {
    const coeffs = this.fitPolynomial(rawPoints, degree);
    if (!coeffs || !rawPoints.length) {
      return {
        points: [] as [number, number][],
        prediction: { achievable: false, index: -1, licCntText: 'QOS not achievable', xaxisVal: 0 },
      };
    }

    const predict = (x: number) => coeffs.reduce((sum, c, power) => sum + c * x ** power, 0);
    const xBase = rawPoints.map(([x]) => x);
    const maxObservedX = Math.max(...xBase);
    const maxStepX = Math.max(maxObservedX + 200, maxObservedX * 3);
    const extendedX = [...xBase];

    for (let nextX = maxObservedX + 1; nextX <= maxStepX; nextX += 1) {
      extendedX.push(nextX);
      if (predict(nextX) <= 0) break;
    }

    const points: [number, number][] = extendedX.map((x) => [x, Number(predict(x).toFixed(2))]);
    const prediction = this.getPercentageValue(
      points.map(([x]) => x),
      points.map(([, y]) => y),
      targetPct,
      reduction,
    );
    return { points, prediction };
  }

  fitPolynomial(points: [number, number][], degree: number): number[] | null {
    if (points.length <= degree) return null;
    const n = degree + 1;
    const a = Array.from({ length: n }, () => Array<number>(n + 1).fill(0));

    for (const [x, y] of points) {
      for (let r = 0; r < n; r++) {
        a[r][n] += y * x ** r;
        for (let c = 0; c < n; c++) {
          a[r][c] += x ** (r + c);
        }
      }
    }

    for (let col = 0; col < n; col++) {
      let pivotRow = col;
      for (let r = col + 1; r < n; r++) {
        if (Math.abs(a[r][col]) > Math.abs(a[pivotRow][col])) pivotRow = r;
      }
      if (Math.abs(a[pivotRow][col]) < 1e-12) return null;
      [a[col], a[pivotRow]] = [a[pivotRow], a[col]];

      const pivot = a[col][col];
      for (let k = col; k <= n; k++) a[col][k] /= pivot;

      for (let r = 0; r < n; r++) {
        if (r === col) continue;
        const factor = a[r][col];
        for (let k = col; k <= n; k++) a[r][k] -= factor * a[col][k];
      }
    }
    return a.map((row) => row[n]);
  }
}
