import { Component, DestroyRef, signal, inject, ChangeDetectionStrategy, effect } from '@angular/core';
import * as Highcharts from 'highcharts';
import { LoginComponent } from './layout/login/login';
import { CommonModule } from '@angular/common';
import { Gblfunction } from './core/service/gblfunction.service';
import { ApiService } from './core/service/api.service';
import { DefaultLayout } from './layout/default-layout/default-layout';
import { catchError, forkJoin, of } from 'rxjs';

@Component({
  selector: 'app-root',
  imports: [LoginComponent, CommonModule, DefaultLayout],
  templateUrl: './app.html',
  styleUrl: './app.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})

export class App {
  protected readonly title = signal('ESEC');
  public isLoading = signal(true);
  public gbl = inject(Gblfunction);
  public api = inject(ApiService);
  public isCentralized = signal<boolean>(false);
  public destroyRef = inject(DestroyRef);

  constructor() {
    effect(() => {
      const animation = this.gbl.chartAnimation();
      Highcharts.setOptions({
        chart: { animation },
        title: { style: { color: '#000000' } },
        subtitle: { style: { color: '#000000' } },
        xAxis: { title: { style: { color: '#000000' } }, labels: { style: { color: '#000000' } } },
        yAxis: { title: { style: { color: '#000000' } }, labels: { style: { color: '#000000' } } },
        legend: {
          itemStyle: { color: '#000000' },
          itemHoverStyle: { color: '#000000' },
          itemHiddenStyle: { color: '#64748b' },
        },
        plotOptions: {
          series: {
            animation,
            dataLabels: { style: { color: '#000000', textOutline: 'none' } },
          },
          line: { animation },
          column: { animation },
          scatter: { animation },
          gauge: { animation },
        },
      });
    });
  }

  ngOnInit() {
    this.startDailyLicenseCheck();
    this.loadConfig();
  }

  public startDailyLicenseCheck() {
    let lastCheckedDay = new Date().toDateString();
    const timer = window.setInterval(() => {
      const todayStr = new Date().toDateString();
      if (todayStr !== lastCheckedDay) {
        lastCheckedDay = todayStr;
        this.checkLicense(false);
      }
    }, 3600000);
    this.destroyRef.onDestroy(() => window.clearInterval(timer));
  }

  loadConfig() {
    this.gbl.getJson('assets/config.json').subscribe({
      next: (data: any) => {
        if (!data?.[0]) {
          alert('assets/config.json file is empty.');
          return;
        }
        this.api.baseUrl.set(`${data[0].NODE_IP}:${data[0].NODE_PORT}`);
        this.isCentralized.set(String(data[0].CENTRALIZED).toLowerCase() === 'true');
        if (this.isCentralized()) {
          this.loadCentralizedConfig();
        } else {
          this.loadDefaultConfig();
        }
      },
      error: (err) => this.gbl.handleHttpError('assets/config.json', err),
    });
  }

  loadDefaultConfig() {
    forkJoin({
      settings: this.gbl.getJson('assets/settings.json').pipe(catchError(() => of(null))),
      menu: this.gbl.getJson('assets/menu.json').pipe(catchError(() => of(null))),
      swSummary: this.gbl
        .getJson('assets/software_summary_1.json')
        .pipe(catchError(() => of(null))),
    }).subscribe({
      next: (res: any) => this.applyConfig(res.menu, res.settings, res.swSummary),
      error: (err) => this.gbl.handleHttpError('assets/settings.json or menu.json', err),
    });
  }

  loadCentralizedConfig() {
    this.api.httpPost('web_report_config', {}, false).subscribe({
      next: (res: any) => {
        if (res?.status !== 'PASS') {
          alert(res?.message || 'Failed to load web_report_config.');
          return;
        }
        this.applyConfig(
          res.message?.menuData,
          res.message?.settingsData,
          res.message?.swSummaryData,
          res.message?.companyLogo,
        );
      },
      error: (err) => this.gbl.handleHttpError('web_report_config', err),
    });
  }

  public applyConfig(menu: any, settings: any, swSummary?: any, companyLogo?: string) {
    this.gbl.readMenuJson.set(menu);
    this.gbl.readSettingsJson.set(settings);
    if (swSummary !== undefined) this.gbl.swSummaryFileData.set(swSummary);
    if (companyLogo) this.gbl.CompanyLogo.set('data:image/png;base64,' + companyLogo);

    const cfg = this.gbl.settings();
    if (cfg['UNDER_MAINTENANCE'] === 'TRUE') {
      alert(cfg['UNDER_MAINTENANCE_MSG'] || 'System Under Maintenance');
      return;
    }
    this.checkLicense(true);
  }

  checkLicense(isStartup = true) {
    const args = { sql: "Select ESEC_VALUE from esms.cltx_esec where ESEC_DESC ='LICENSE_WEB'" };

    this.api.httpPost('post_view_query', args, false).subscribe({
      next: (res: any) => {
        if (res?.status !== 'PASS') {
          alert('Database Server - Connection Error');
          return;
        }

        const decrypted = this.gbl.decryptData(res.message?.[0]?.ESEC_VALUE);
        if (decrypted) {
          const detail = `License Key for ESEC_WEB till ${decrypted}`;
          const updateArgs = {
            sql: `UPDATE esms.cltx_esec SET ESEC_DESC_DETAIL = '${this.gbl.esc(detail)}' WHERE ESEC_DESC = 'LICENSE_WEB'`,
          };

          this.api.httpPost('post_insert_update', updateArgs, false).subscribe({
            error: (err) => this.gbl.handleHttpError('License Update', err, false),
          });
        }
        const ldate = this.gbl.gblCustomNewDate(decrypted);
        const today = new Date();
        ldate.setHours(0, 0, 0, 0);
        today.setHours(0, 0, 0, 0);

        const nod = Math.floor((ldate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
        if (!decrypted || Number.isNaN(nod)) {
          alert('Invalid License');
        } else if (nod < 0) {
          alert('License Expired!');
        } else {
          this.gbl.DaysLeft.set(nod + 1);
          if (isStartup) this.isLoading.set(false);
          if (nod < 10) {
            alert(
              `License will valid till ${ldate.toLocaleDateString()} (${nod + 1} day(s) left).`,
            );
          }
        }
      },
      error: (err) => this.gbl.handleHttpError('ESEC License Check', err),
    });
  }
}
