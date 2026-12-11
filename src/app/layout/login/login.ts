import { Component, inject, signal, input, ChangeDetectionStrategy } from '@angular/core';
import { ApiService } from '@app/core/service/api.service';
import { Gblfunction } from '@app/core/service/gblfunction.service';
import { HighchartsChartComponent } from 'highcharts-angular';
import * as Highcharts from 'highcharts';

@Component({
  selector: 'app-login',
  imports: [HighchartsChartComponent],
  templateUrl: './login.html',
  styleUrl: './login.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoginComponent {
  public api = inject(ApiService);
  public gbl = inject(Gblfunction);

  public selectedVal = signal<string>('Esec');

  public email_ID = signal<string>('');
  public login_ID = signal<string>('');
  public user_ID = signal<string>('');
  public Password = signal<string>('');
  public showPassword = false;
  public optionAdmin = false;
  public isLoading = signal<boolean>(false);

  setAuthType(type: string) {
    this.selectedVal.set(type);
    if (type === 'Admin') {
      this.login_ID.set('admin');
    } else if (this.login_ID() === 'admin') {
      this.login_ID.set('');
    }
  }

  togglePassword() {
    this.showPassword = !this.showPassword;
  }

  getValidUser(email: string): Promise<number> {
    const args = {
      username: email,
    };
    return new Promise((resolve, reject) => {
      this.api.httpPost('check_esec_user', args).subscribe({
        next: (response: any) => {
          resolve(response.message);
          this.loadmenu();
        },
        error: (error: any) => {
          reject(error);
        },
      });
    });
  }

  ValidateAdUser() {
    const args = {
      username: this.login_ID(),
      password: this.Password(),
    };
    this.api.httpPost('ad_login', args).subscribe({
      next: (response: any) => {
        this.gbl.isAccessValid.set(response.message[0].cnt);
      },
      error: (error: any) => {
        console.log(error);
      },
    });
  }

  ValidateEsecUser() {
    const args = {
      username: this.login_ID(),
      password: this.Password(),
    };
    this.api.httpPost('esec_login', args).subscribe({
      next: (response: any) => {
        this.gbl.isAccessValid.set(response.message);
        this.loadPreference();
      },
      error: (error: any) => {
        console.log(error);
      },
    });
  }

  ValidateAdminUser() {
    const args = {
      password: this.Password(),
    };
    this.api.httpPost('admin_login', args).subscribe({
      next: (response: any) => {
        this.gbl.isAccessValid.set(response.message);
      },
      error: (error: any) => {
        console.log(error);
      },
    });
  }

  async checkLogin() {
    const emailToValidate =
      this.selectedVal() === 'Admin' ? 'admin' : this.gbl.esc(this.login_ID());
    if (!emailToValidate) {
      alert('Please enter your User ID');
      return;
    }
    if (!this.Password()) {
      alert('Please enter your Password');
      return;
    }
    this.isLoading.set(true);
    try {
      const isValid = Number(await this.getValidUser(emailToValidate));
      if (isValid == 1) {
        this.gbl.Email_ID.set(emailToValidate);
        this.gbl.isUserValid.set(true);

        switch (this.selectedVal()) {
          case 'Ad':
            this.ValidateAdUser();
            break;
          case 'Esec':
            this.ValidateEsecUser();
            break;
          case 'Admin':
            this.ValidateAdminUser();
            break;
          default:
            break;
        }
      } else {
        alert('User Not Found!');
      }
    } catch (error) {
      console.error(error);
      alert('Login failed. Please verify network connection or credentials.');
    } finally {
      this.isLoading.set(false);
    }
  }

  loadmenu() {
    var args = {
      sql:
        "SELECT RT_A_LIST FROM esms.cltx_user_rt_a where RT_A_ID='" +
        this.gbl.esc(this.login_ID()) +
        "'",
    };
    this.api.httpPost('post_view_query', args).subscribe({
      next: (response: any) => {
        this.gbl.readMenuData_DB.set(response.message[0]);
      },
      error: (error: any) => {
        console.log(error);
      },
    });
  }

  loadPreference() {
    var args = {
      sql: "call esms_m.a_user_pref_load('" + this.gbl.esc(this.login_ID()) + "')",
    };
    this.api.httpPost('post_view_call', args).subscribe({
      next: (response: any) => {
        let pref = JSON.parse(response.message[0].pref);
        this.gbl.readPreference.set(pref); // for load landing page & cofilter things ??
        this.loadLoginDetails();
        this.loadDefaultPreference();
      },
      error: (error: any) => {
        console.log(error);
      },
    });
  }

  loadDefaultPreference() {
    var args = {
      sql: "call R_A_CLTX_ESEC_MF_LOAD('" + this.gbl.esc(this.login_ID()) + "')",
    };
    this.api.httpPost('post_view_call', args).subscribe({
      next: (response: any) => {
        // console.log(response); // COLLECTION_NAME:"AUTOCAD" uses??
      },
      error: (error: any) => {
        console.log(error);
      },
    });
  }

  loadLoginDetails() {
    var args = {
      sql: "call esms_m.r_login_details('" + this.gbl.esc(this.login_ID()) + "')",
    };
    this.api.httpPost('post_view_call', args).subscribe({
      next: (response: any) => {
        this.login_ID.set(response.message[0].login_id);
        this.user_ID.set(response.message[0].user_id);
        this.email_ID.set(response.message[0].email_id);
      },
      error: (error: any) => {
        console.log(error);
      },
    });
  }

  chartOptions = <Highcharts.Options>{
      accessibility: { enabled: false },
      chart: {
        type: 'gauge',
        animation: true,
        backgroundColor: 'transparent',
      },
      title: { text: undefined },
      credits: { enabled: false },
      exporting: { enabled: false },
       pane: {
    startAngle: -130,
    endAngle: 130,
    center: ['50%', '62%'],
    size: '95%',
    background: [
      {
        backgroundColor: {
          linearGradient: { x1: 0, y1: 0, x2: 0, y2: 1 },
          stops: [
            [0, 'rgba(248, 250, 252, 0.9)'],
            [1, 'rgba(226, 232, 240, 0.4)'],
          ],
        },
        borderWidth: 1,
        borderColor: 'rgba(203, 213, 225, 0.6)',
        outerRadius: '108%',
        innerRadius: '86%',
        shape: 'arc',
      },
    ],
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
          style: { color: '#1e293b', fontWeight: '500' },
        },
        plotBands: [
          { from: 0, to: 60, color: '#4ade80', innerRadius: '88%', outerRadius: '104%' },
          { from: 60, to: 80, color: '#fb923c', innerRadius: '88%', outerRadius: '104%' },
          { from: 80, to: 100, color: '#ef4444', innerRadius: '88%', outerRadius: '104%' },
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
          animation: true,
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
          data: [100],
          dataLabels: { enabled: false },
          animation: {
            duration: 1800,
          },
        },
      ],
    };
}
