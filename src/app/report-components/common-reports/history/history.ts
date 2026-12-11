import { ChangeDetectionStrategy, Component, inject, computed, signal } from '@angular/core';
import { forkJoin } from 'rxjs';
import * as Highcharts from 'highcharts';
import { HighchartsChartComponent } from 'highcharts-angular';
import { ApiService } from '@app/core/service/api.service';
import { Gblfunction } from '@app/core/service/gblfunction.service';
import { FilterBar } from '@app/shared/filter-bar/filter-bar';

@Component({
  selector: 'app-history',
  imports: [HighchartsChartComponent, FilterBar],
  templateUrl: './history.html',
  styleUrl: './history.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class History {
  public api = inject(ApiService);
  public gbl = inject(Gblfunction);

  public rowData = signal<any[]>([]);
  public LabelRowData = signal<any[]>([]);
  public workingDays = signal<boolean>(false);

  ngOnInit() {
    this.initProcess();
  }

  initProcess() {
    const args = {
      sql: `call esms_m.r_organization_history('${this.gbl.server()}', '${this.gbl.feature()}','${this.gbl.statusStartDate()}','${this.gbl.statusEndDate()}','Y','1')`,
    };
    const Labelargs = {
      sql: `call esms_m.r_organization_history_1('${this.gbl.server()}', '${this.gbl.feature()}','${this.gbl.statusStartDate()}','${this.gbl.statusEndDate()}','Y')`,
    };
    forkJoin({
      mainData: this.api.httpPost('post_view_call', args),
      labelData: this.api.httpPost('post_view_call', Labelargs),
    }).subscribe({
      next: ({ mainData, labelData }: any) => {
        this.rowData.set(mainData['message']);
        this.LabelRowData.set(labelData['message']);
      },
      error: (err) => {
        console.error('API call failed:', err);
      },
    });
  }

  chartOptions = computed<Highcharts.Options>(() => {
    const rows = this.rowData();
    const series: any[] = [];

    const nonZeroDayData = this.rowData().filter((val: any) => Number(val?.qty_dp) !== 0);
    const zeroDayData = this.rowData().filter((val: any) => Number(val?.qty_dp) == 0);
    const uniqueQtyDp = [...new Set(this.rowData().map((item) => item.qty_dp))];
    const total = this.rowData().length;
    const uniqueDaylength = uniqueQtyDp.length;
    const result = uniqueQtyDp.map((qty_dp) => {
      let matching;
      let maxQtyI;
      let count;
      let percentage;
      qty_dp == 0
        ? (matching = this.rowData().filter((item) => item.qty_dp == 0))
        : (matching = this.rowData().filter((item) => item.qty_dp >= qty_dp));
      maxQtyI = Math.max(...matching.map((item) => item.qty_i));
      count = matching.length;
      percentage = (count / total) * 100;
      return {
        qty_dp,
        count,
        qty_i: maxQtyI,
        percentage: percentage.toFixed(1),
      };
    });
    const sorted = [...result].sort((a, b) => b.qty_dp - a.qty_dp);
    const sortedLen = sorted.length;
    const finalResult = sorted.map((item, index) => ({
      ...item,
      percentile: Number((((sortedLen - index) / sortedLen) * 100).toFixed(1)),
    }));

    const p = Number(this.gbl.percentile()) || 50;

    const asc = [...uniqueQtyDp].sort((a, b) => a - b);
    const pos = (p / 100) * (asc.length - 1);
    const lo = Math.floor(pos);
    const hi = Math.ceil(pos);
    const percVal = Number((asc[lo] + (asc[hi] - asc[lo]) * (pos - lo)).toFixed(1));
    const percDays = this.rowData().filter((r) => Number(r.qty_dp) >= percVal).length;

    series.push({
      name: 'License Used',
      type: 'column',
      color: '#26c6da',
      data: finalResult.map((val) => val.qty_dp),
    });

    series.push({
      name: 'Issued',
      type: 'line',
      color: '#8b3dff',
      data: finalResult.map((val) => val.qty_i),
    });

    series.push({
      name: 'Percentile (Based on Days)',
      type: 'line',
      color: '#ff6d00',
      yAxis: 1,
      data: finalResult.map((val) => val.percentile),
    });

    series.push({
      name: `Percentile(${p}) -> ${percVal} License(s) used in ${percDays} Day(s)`,
      type: 'line',
      color: '#1e88e5',
      yAxis: 0,
      marker: { enabled: false },
      data: finalResult.map(() => percVal),
    });

    return {
      credits: {
        enabled: false,
      },
      chart: {
        type: 'line',
        zooming: { type: 'x' },
        backgroundColor: 'transparent',
        style: { fontFamily: 'Inter, system-ui, sans-serif' },
        spacingTop: 0,
        spacingBottom: 10,
        spacingLeft: 6,
        spacingRight: 8,
        height: 720,
      },
      title: {
        text: undefined,
      },
      xAxis: {
        categories: finalResult.map((val) => String(val.count)),
        crosshair: {
          width: 1,
          color: '#887e7eff',
          dashStyle: 'Solid',
        },
        title: { text: 'Days Used' },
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
      yAxis: [
        {
          title: { text: 'License Used' },
          labels: {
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
        {
          title: { text: 'Percentile' },
          opposite: true,
          labels: {
            format: '{value}%',
            style: { color: '#000', fontSize: '10px' },
          },
          gridLineWidth: 0,
        },
      ],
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
      },
      legend: {
        enabled: true,
      },
      tooltip: {
        shared: true,
        backgroundColor: '#fff',
        style: {
          color: '#000',
        },
      },
    };
  });
}
