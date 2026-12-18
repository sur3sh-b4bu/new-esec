import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { ApiService } from '@app/core/service/api.service';
import { Gblfunction, TAB_ID } from '@app/core/service/gblfunction.service';
import { Usage } from '@app/report-components/common-reports/usage/usage';
import { UtilAndHours } from '@app/report-components/common-reports/util-and-hours/util-and-hours';
import { LoadGrid } from './load-grid/load-grid';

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
  imports: [LoadGrid, UtilAndHours, Usage],
  templateUrl: './report-type1.html',
  styleUrl: './report-type1.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ReportType1 implements OnInit {
  public api = inject(ApiService);
  public gbl = inject(Gblfunction);
  private readonly tabId = inject(TAB_ID, { optional: true }) ?? this.gbl.currenttab()?.Id;

  private availableRows = signal<any[]>([]);
  private templateKeys = signal<Set<string> | null>(null);
  private rowKey(r: any) {
    return JSON.stringify([r.sw, r.server, r.lic, r.lic_name]);
  }
  public dropdownData = computed(() => {
    const keys = this.templateKeys();
    return keys ? this.availableRows().filter(r => keys.has(this.rowKey(r))) : this.availableRows();
  });
  public templates = signal<any[]>([]);
  public selectedSessionNo = signal<string>('');
  public sessionName = signal<string>('');
  public showLoadDropdown = signal<boolean>(false);

  public isPanelCollapsed = signal<boolean>(false);
  public selectedMenu = signal<{name: ReportType1View, time: number}>({name: '', time: 0});
  public statusMessage = signal<string>('');

  public swSearch = signal<string>('');
  public serverSearch = signal<string>('');
  public featureSearch = signal<string>('');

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
  
  private uniq(vals: string[]): string[] {
    return [...new Set(vals.filter(Boolean))].sort();
  }

  private rowFeature(r: any): string {
    return String(r?.lic_name || r?.lic || '');
  }

  public readonly softwareList = computed(() => {
    const q = this.swSearch().trim().toLowerCase();
    const list = this.uniq(this.dropdownData().map((r) => String(r?.sw ?? '')));
    const selected = this.selectedSoftwares();
    const ramaining = list.filter((s) => !selected.includes(s));
    const final = [...selected, ...ramaining];
    return q ? final.filter((s) => s.toLowerCase().includes(q)) : final;
  });

  public readonly serverList = computed(() => {
    const q = this.serverSearch().trim().toLowerCase();
    const list = this.uniq(this.dropdownData().map((r) => String(r?.server ?? '')));
    const selected = this.selectedServers();
    const ramaining = list.filter((s) => !selected.includes(s));
    const final = [...selected, ...ramaining];
    return q ? final.filter((s) => s.toLowerCase().includes(q)) : final;
  });

  public readonly featureList = computed(() => {
    const q = this.featureSearch().trim().toLowerCase();
    const list = this.uniq(this.dropdownData().map((r) => this.rowFeature(r)));
    const selected = this.selectedFeatures();
    const ramaining = list.filter((s) => !selected.includes(s));
    const final = [...selected, ...ramaining];
    return q ? final.filter((f) => f.toLowerCase().includes(q)) : final;
  });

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

  public readonly reportParams = computed(() =>
    this.selectedParamRows().map((r) => ({ svr: r.server, ftr: r.lic || r.lic_name })),
  );

  public readonly canSelectReport = computed(() => this.selectedParamRows().length > 0);

  ngOnInit() {
    this.initProcess();
    this.loadTemplates();
  }

  initProcess() {
    const args = { sql: 'call esms_m.r_report_view_1_select_parameters();' };
    this.api.httpPost('post_view_call', args).subscribe({
      next: (res: any) => {
        this.availableRows.set(Array.isArray(res.message) ? res.message : []);
      },
      error: (err) => {
        console.error('API failed:', err);
        this.availableRows.set([]);
      },
    });
  }

  loadTemplates() {
    const user = this.gbl.esc(this.gbl.Email_ID());
    const args = { sql: `call esms_m.r_report_view_1_load('${user}');` };
    this.api.httpPost('post_view_call', args).subscribe({
      next: (res: any) => {
        this.templates.set(res['message'] || []);
      },
      error: (err) => {
        console.error('API failed:', err);
        this.templates.set([]);
      },
    });
  }

  toggleItem(sig: { update: (fn: (v: string[]) => string[]) => void }, value: string) {
    sig.update((curr) =>
      curr.includes(value) ? curr.filter((v) => v !== value) : [...curr, value],
    );
  }

  toggleAll(sig: { (): string[]; set: (v: string[]) => void }, visibleItems: string[]) {
    const allSelected = visibleItems.length > 0 && visibleItems.every((v) => sig().includes(v));
    sig.set(allSelected ? sig().filter(v => !visibleItems.includes(v)) : [...new Set([...sig(), ...visibleItems])]);
    if (sig === this.selectedSoftwares) this.cascadeFromSoftwares();
    else if (sig === this.selectedServers) this.cascadeFromServers();
    else this.cascadeFromFeatures();
  }

  toggleSoftware(sw: string) {
    this.toggleItem(this.selectedSoftwares, sw);
    this.cascadeFromSoftwares();
  }

  toggleServer(svr: string) {
    this.toggleItem(this.selectedServers, svr);
    this.cascadeFromServers();
  }

  toggleFeature(ftr: string) {
    this.toggleItem(this.selectedFeatures, ftr);
    this.cascadeFromFeatures();
  }

  private cascadeFromSoftwares() {
    const swSel = new Set(this.selectedSoftwares());
    if (!swSel.size) {
      this.selectedServers.set([]);
      this.selectedFeatures.set([]);
      this.selectedMenu.set({name: '', time: 0});
      return;
    }
    const rows = this.dropdownData().filter((r) => swSel.has(String(r?.sw ?? '')));
    this.selectedServers.set(this.uniq(rows.map((r) => String(r?.server ?? ''))));
    this.selectedFeatures.set(this.uniq(rows.map((r) => this.rowFeature(r))));
    this.syncSelectedToTab();
  }

  private cascadeFromServers() {
    const svrSel = new Set(this.selectedServers());
    if (!svrSel.size) {
      this.selectedSoftwares.set([]);
      this.selectedFeatures.set([]);
      this.selectedMenu.set({name: '', time: 0});
      return;
    }
    const rows = this.dropdownData().filter((r) => svrSel.has(String(r?.server ?? '')));
    this.selectedSoftwares.set(this.uniq(rows.map((r) => String(r?.sw ?? ''))));
    this.selectedFeatures.set(this.uniq(rows.map((r) => this.rowFeature(r))));
    this.syncSelectedToTab();
  }

  private cascadeFromFeatures() {
    const ftrSel = new Set(this.selectedFeatures());
    if (!ftrSel.size) {
      this.selectedSoftwares.set([]);
      this.selectedServers.set([]);
      this.selectedMenu.set({name: '', time: 0});
      return;
    }
    const rows = this.dropdownData().filter((r) => ftrSel.has(this.rowFeature(r)));
    this.selectedSoftwares.set(this.uniq(rows.map((r) => String(r?.sw ?? ''))));
    this.selectedServers.set(this.uniq(rows.map((r) => String(r?.server ?? ''))));
    this.syncSelectedToTab();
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
        tabs.map((t) =>
          t.Id === this.tabId ? { ...t, software: sw, server: svr, feature: ftr } : t,
        ),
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
    if (!no) return this.clearAll();

    const args = { sql: `call esms_m.r_report_view_1_load_1('${this.gbl.esc(no)}');` };
    this.api.httpPost('post_view_call', args).subscribe({
      next: (res: any) => {
        const msg = res['message'] || [];
        if (!msg.length || !msg[0]['output']) return;

        if (this.selectedSessionNo() !== no) return;
        let saved: any[];
        try {
          saved = JSON.parse(msg[0].output);
          if (!Array.isArray(saved) || saved.some(r => !r)) throw new Error();
        } catch {
          this.statusMessage.set('Invalid session data');
          return;
        }
        this.templateKeys.set(new Set(saved.map(r => this.rowKey(r))));
        const rows = this.dropdownData();
        this.selectedSoftwares.set(this.uniq(rows.map(r => r.sw)));
        this.selectedServers.set(this.uniq(rows.map(r => r.server)));
        this.selectedFeatures.set(this.uniq(rows.map(r => this.rowFeature(r))));
        this.syncSelectedToTab();
        this.selectedMenu.set({name: '', time: 0});
        this.statusMessage.set(`Loaded template (${rows.length})`);
      },
      error: (err) => {
        console.error('API failed:', err);
        this.statusMessage.set('Failed to load template');
      },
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
    this.api.httpPost('post_insert_update', args).subscribe({
      next: (res: any) => {
        this.statusMessage.set(
          res['status'] === 'PASS' ? 'Data Saved' : res['message'] || 'Save failed',
        );
        this.loadTemplates();
      },
      error: (err) => {
        console.error('API failed:', err);
        this.statusMessage.set('Save failed');
      },
    });
  }

  clearAll() {
    this.templateKeys.set(null);
    this.selectedSoftwares.set([]);
    this.selectedServers.set([]);
    this.selectedFeatures.set([]);
    this.swSearch.set('');
    this.serverSearch.set('');
    this.featureSearch.set('');
    this.selectedSessionNo.set('');
    this.sessionName.set('');
    this.selectedMenu.set({ name: '', time: 0 });
    this.statusMessage.set('');
    this.gbl.resetTabFilter(this.tabId);
  }

  selectReport(name: Exclude<ReportType1View, ''>) {
    if (!this.canSelectReport()) return;
    this.gbl.setSubTab(this.tabId, name);
    this.syncSelectedToTab();
    this.selectedMenu.set({ name, time: Date.now() });
  }
}