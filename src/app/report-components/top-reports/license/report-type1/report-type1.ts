import { ChangeDetectionStrategy, Component, computed, inject, OnInit, signal } from '@angular/core';
import { ApiService } from '@app/core/service/api.service';
import { Gblfunction, TAB_ID } from '@app/core/service/gblfunction.service';
import { Borrow } from '@app/report-components/common-reports/borrow/borrow';
import { CheckoutUsers } from '@app/report-components/common-reports/checkout-users/checkout-users';
import { Date as DateReport } from '@app/report-components/common-reports/date/date';
import { Denial } from '@app/report-components/common-reports/denial/denial';
import { History } from '@app/report-components/common-reports/history/history';
import { LongDuration } from '@app/report-components/common-reports/long-duration/long-duration';
import { Month } from '@app/report-components/common-reports/month/month';
import { Summary } from '@app/report-components/common-reports/summary/summary';
import { Usage } from '@app/report-components/common-reports/usage/usage';
import { UtilAndHours } from '@app/report-components/common-reports/util-and-hours/util-and-hours';
import { Utilization } from '@app/report-components/common-reports/utilization/utilization';

export type ReportType1View =
  | ''
  | 'Dashboard'
  | 'Utilization'
  | 'Group'
  | 'Date'
  | 'Merge'
  | 'License Month'
  | 'Percentile'
  | 'Usage'
  | 'Utilization and Hours'
  | 'Checkout User'
  | 'Long Duration'
  | 'Denial'
  | 'Borrow';

@Component({
  selector: 'app-report-type1',
  standalone: true,
  imports: [
    Summary,
    Utilization,
    DateReport,
    Month,
    History,
    Usage,
    UtilAndHours,
    CheckoutUsers,
    LongDuration,
    Denial,
    Borrow,
  ],
  templateUrl: './report-type1.html',
  styleUrl: './report-type1.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ReportType1 implements OnInit {
  public api = inject(ApiService);
  public gbl = inject(Gblfunction);
  private readonly tabId = inject(TAB_ID, { optional: true }) ?? this.gbl.currenttab()?.Id;

  public dropdownData = signal<any[]>([]);
  public templates = signal<any[]>([]);
  public selectedSessionNo = signal<string>('');
  public sessionName = signal<string>('');
  public showLoadDropdown = signal<boolean>(false);

  public isPanelCollapsed = signal<boolean>(false);
  public selectedMenu = signal<ReportType1View>('');
  public statusMessage = signal<string>('');

  // Search filters inside the 3 cascading boxes
  public swSearch = signal<string>('');
  public serverSearch = signal<string>('');
  public featureSearch = signal<string>('');

  // Selected values inside Software -> Server -> Feature
  public selectedSoftwares = signal<string[]>([]);
  public selectedServers = signal<string[]>([]);
  public selectedFeatures = signal<string[]>([]);

  public readonly reportList: { name: Exclude<ReportType1View, ''>; id: string }[] = [
    { name: 'Dashboard', id: 'id_rpt1_Dashboard' },
    { name: 'Utilization', id: 'id_rpt1_Utilization' },
    { name: 'Group', id: 'id_rpt1_Group' },
    { name: 'Date', id: 'id_rpt1_Lic_Date' },
    { name: 'Merge', id: 'id_rpt1_Merge' },
    { name: 'License Month', id: 'id_rpt1_Lic_Month' },
    { name: 'Percentile', id: 'id_rpt1_Percentile' },
    { name: 'Usage', id: 'id_rpt1_Usage' },
    { name: 'Utilization and Hours', id: 'id_rpt1_UtilizationHrsDate' },
    { name: 'Checkout User', id: 'id_rpt1_Lic_Checkout' },
    { name: 'Long Duration', id: 'id_rpt1_Lic_LongDuration' },
    { name: 'Denial', id: 'id_rpt1_Denial' },
    { name: 'Borrow', id: 'id_rpt1_Borrow' },
  ];

  // 1. Software list (unique values)
  public readonly softwareList = computed(() => {
    const q = this.swSearch().trim().toLowerCase();
    const list = [...new Set(this.dropdownData().map((r) => String(r?.sw ?? '')).filter(Boolean))].sort();
    return q ? list.filter((s) => s.toLowerCase().includes(q)) : list;
  });

  // 2. Server list filtered by selected Softwares
  public readonly serverList = computed(() => {
    const swSel = new Set(this.selectedSoftwares());
    const q = this.serverSearch().trim().toLowerCase();
    const rows = swSel.size ? this.dropdownData().filter((r) => swSel.has(r.sw)) : this.dropdownData();
    const list = [...new Set(rows.map((r) => String(r?.server ?? '')).filter(Boolean))].sort();
    return q ? list.filter((s) => s.toLowerCase().includes(q)) : list;
  });

  // 3. Feature list filtered by selected Softwares + Servers
  public readonly featureList = computed(() => {
    const swSel = new Set(this.selectedSoftwares());
    const svrSel = new Set(this.selectedServers());
    const q = this.featureSearch().trim().toLowerCase();
    const rows = this.dropdownData().filter(
      (r) => (!swSel.size || swSel.has(r.sw)) && (!svrSel.size || svrSel.has(r.server)),
    );
    const list = [...new Set(rows.map((r) => String(r?.lic_name || r?.lic || '')).filter(Boolean))].sort();
    return q ? list.filter((f) => f.toLowerCase().includes(q)) : list;
  });

  // Selected rows matching current Software / Server / Feature picks
  public readonly selectedParamRows = computed(() => {
    const swSel = new Set(this.selectedSoftwares());
    const svrSel = new Set(this.selectedServers());
    const ftrSel = new Set(this.selectedFeatures());
    if (!ftrSel.size) return [];

    return this.dropdownData().filter(
      (r) =>
        (!swSel.size || swSel.has(r.sw)) &&
        (!svrSel.size || svrSel.has(r.server)) &&
        ftrSel.has(r.lic_name || r.lic),
    );
  });

  public readonly canSelectReport = computed(() => this.selectedFeatures().length > 0);

  ngOnInit() {
    this.initProcess();
    this.loadTemplates();
  }

  initProcess() {
    const args = { sql: 'call esms_m.r_report_view_1_select_parameters();' };
    this.api.httpPost('post_view_call', args).subscribe((res: any) => {
      this.dropdownData.set(res['message'] || []);
    });
  }

  loadTemplates() {
    const user = this.gbl.esc(this.gbl.Email_ID());
    const args = { sql: `call esms_m.r_report_view_1_load('${user}');` };
    this.api.httpPost('post_view_call', args).subscribe((res: any) => {
      this.templates.set(res['message'] || []);
    });
  }

  toggleItem(sig: { update: (fn: (v: string[]) => string[]) => void }, value: string) {
    sig.update((curr) => (curr.includes(value) ? curr.filter((v) => v !== value) : [...curr, value]));
  }

  toggleAll(sig: { (): string[]; set: (v: string[]) => void }, visibleItems: string[]) {
    const allSelected = visibleItems.length > 0 && visibleItems.every((v) => sig().includes(v));
    sig.set(allSelected ? [] : [...visibleItems]);
    this.pruneCascade();
    this.syncSelectedToTab();
  }

  toggleSoftware(sw: string) {
    this.toggleItem(this.selectedSoftwares, sw);
    this.pruneCascade();
    this.syncSelectedToTab();
  }

  toggleServer(svr: string) {
    this.toggleItem(this.selectedServers, svr);
    this.pruneCascade();
    this.syncSelectedToTab();
  }

  toggleFeature(ftr: string) {
    this.toggleItem(this.selectedFeatures, ftr);
    this.syncSelectedToTab();
  }

  private pruneCascade() {
    const validServers = new Set(this.serverList());
    this.selectedServers.update((s) => s.filter((v) => validServers.has(v)));
    const validFeatures = new Set(this.featureList());
    this.selectedFeatures.update((f) => f.filter((v) => validFeatures.has(v)));
  }

  private syncSelectedToTab() {
    const first = this.selectedParamRows()[0];
    if (!first) return;
    const sw = first.sw || '';
    const svr = first.server || '';
    const ftr = first.lic_name || first.lic || '';
    this.gbl.software.set(sw);
    this.gbl.server.set(svr);
    this.gbl.feature.set(ftr);
    if (this.tabId !== undefined) {
      this.gbl.tabarr.update((tabs) =>
        tabs.map((t) => (t.Id === this.tabId ? { ...t, software: sw, server: svr, feature: ftr } : t)),
      );
      const curr = this.gbl.currenttab();
      if (curr?.Id === this.tabId) {
        this.gbl.currenttab.set({ ...curr, software: sw, server: svr, feature: ftr });
      }
    }
  }

  onLoadTemplate(no: string) {
    this.selectedSessionNo.set(no);
    this.showLoadDropdown.set(false);
    const match = this.templates().find((t) => String(t.no) === no);
    if (match) this.sessionName.set(match.session || '');
    if (!no) return;

    const args = { sql: `call esms_m.r_report_view_1_load_1('${this.gbl.esc(no)}');` };
    this.api.httpPost('post_view_call', args).subscribe((res: any) => {
      const msg = res['message'] || [];
      if (!msg.length || !msg[0]['output']) return;

      const saved = JSON.parse(msg[0]['output']) as any[];
      this.selectedSoftwares.set([...new Set(saved.map((r) => r.sw).filter(Boolean))]);
      this.selectedServers.set([...new Set(saved.map((r) => r.server).filter(Boolean))]);
      this.selectedFeatures.set([...new Set(saved.map((r) => r.lic_name || r.lic).filter(Boolean))]);
      this.syncSelectedToTab();
      this.selectedMenu.set('');
      this.statusMessage.set(`Loaded template (${saved.length})`);
    });
  }

  saveTemplate() {
    const name = this.sessionName().trim();
    if (!name || !this.selectedParamRows().length) return;

    const user = this.gbl.esc(this.gbl.Email_ID());
    const payload = this.gbl.esc(JSON.stringify(this.selectedParamRows()));
    const range = this.gbl.activeTabState().range || 'YTD';
    const args = {
      sql: `call esms_m.r_report_view_1_save('${user}', '${this.gbl.esc(name)}', '${range}|${range}', '${payload}');`,
    };
    this.api.httpPost('post_insert_update', args).subscribe((res: any) => {
      this.statusMessage.set(res['status'] === 'PASS' ? 'Data Saved' : res['message'] || 'Save failed');
      this.loadTemplates();
    });
  }

  clearAll() {
    this.selectedSoftwares.set([]);
    this.selectedServers.set([]);
    this.selectedFeatures.set([]);
    this.swSearch.set('');
    this.serverSearch.set('');
    this.featureSearch.set('');
    this.selectedSessionNo.set('');
    this.sessionName.set('');
    this.selectedMenu.set('');
    this.statusMessage.set('');
  }

  selectReport(name: Exclude<ReportType1View, ''>) {
    if (!this.canSelectReport()) return;
    this.syncSelectedToTab();
    this.selectedMenu.set(name);
  }
}
