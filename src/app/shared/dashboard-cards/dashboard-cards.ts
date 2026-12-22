import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  signal,
} from '@angular/core';
import * as Highcharts from 'highcharts';
import { HighchartsChartComponent } from 'highcharts-angular';

@Component({
  selector: 'app-dashboard-cards',
  imports: [HighchartsChartComponent],
  templateUrl: './dashboard-cards.html',
  styleUrl: './dashboard-cards.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardCards {
  public rows = input<any[]>([]);
  public loading = input<boolean>(false);
  public loadingText = input<string>('Loading dashboard...');
  public emptyText = input<string>('');

  public displayLimit = signal<number>(20);
  public displayedCharts = computed(() => this.rows().slice(0, this.displayLimit()));

  private isThrottled = false;
  private chartOptionsCache = new Map<number, Highcharts.Options>();

  onScroll(event: Event) {
    if (this.isThrottled) return;
    this.isThrottled = true;
    setTimeout(() => {
      this.isThrottled = false;
      const el = event.target as HTMLElement;
      if (el && el.scrollTop + el.clientHeight >= el.scrollHeight - 250) {
        if (this.displayLimit() < this.rows().length) {
          this.displayLimit.update((n) => n + 20);
        }
      }
    }, 100);
  }

  chartOptions(val: number): Highcharts.Options {
    const cached = this.chartOptionsCache.get(val);
    if (cached) return cached;
    const opts = this.buildGaugeOptions(val);
    this.chartOptionsCache.set(val, opts);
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
}
