import {
  Component,
  Injector,
  inject,
  input,
  signal,
  effect,
  Type,
  ChangeDetectionStrategy,
} from '@angular/core';
import { CommonModule, NgComponentOutlet } from '@angular/common';
import { Gblfunction, TAB_ID } from '@app/core/service/gblfunction.service';

@Component({
  selector: 'app-a-load-components',
  imports: [CommonModule, NgComponentOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './a-load-components.html',
  styleUrl: './a-load-components.css',
})

export class ALoadComponents {
  public gbl = inject(Gblfunction);
  private injector = inject(Injector);
  private tabInjectors = new Map<number, Injector>();
  public tabKey = input<string>();
  public loadedComponents = signal<Map<string, Type<any>>>(new Map());

  constructor() {
    effect(() => {
      const activeIds = new Set(this.gbl.tabarr().map((t) => t.Id));
      for (const id of this.tabInjectors.keys()) {
        if (!activeIds.has(id)) {
          this.tabInjectors.delete(id);
        }
      }

      const singleKey = this.tabKey();
      if (singleKey) { this.loadComponentClass(singleKey); return}

      const current = this.gbl.currenttab();
      if (current) {
        const key = `${current.MenuName}_${current.subMenuName}`;
        this.loadComponentClass(REPORT_LOADERS[key] ? key : current.MenuName);
      }
    });
  }

  public getTabInjector(tabId: number): Injector {
    let tabInjector = this.tabInjectors.get(tabId);
    if (!tabInjector) {
      tabInjector = Injector.create({
        providers: [{ provide: TAB_ID, useValue: tabId }],
        parent: this.injector,
      });
      this.tabInjectors.set(tabId, tabInjector);
    }
    return tabInjector;
  }

  public getComponent(key: string): Type<any> | null {
    return this.loadedComponents().get(key) || null;
  }

  public getTabKey(tab: { MenuName: string; subMenuName: string }): string {
    const full = `${tab.MenuName}_${tab.subMenuName}`;
    return REPORT_LOADERS[full] ? full : tab.MenuName;
  }

  private async loadComponentClass(key: string) {
    if (this.loadedComponents().has(key)) return;
    const loader = REPORT_LOADERS[key];
    if (loader) {
        const componentClass = await loader();
        this.loadedComponents.update((map) => {
          const next = new Map(map);
          next.set(key, componentClass);
          return next;
        });
    }
  }
}

export const REPORT_LOADERS: Record<string, () => Promise<Type<any>>> = {
  'License_Active Licenses': () =>
    import('@app/report-components/top-reports/license/active-licenses/active-licenses').then((m) => m.ActiveLicenses),
  'Dashboard_Agent (Linux)': () =>
    import('@app/report-components/top-reports/dashboard/agent-linux/agent-linux').then((m) => m.AgentLinux),
  License_Organization: () => import('@app/report-components/top-reports/license/org/org').then((m) => m.Org),
  'License_Organization By Week': () =>
    import('@app/report-components/top-reports/license/org-by-week/org-by-week').then((m) => m.OrgByWeek),
  'License_Report Type 1': () =>
    import('@app/report-components/top-reports/license/report-type1/report-type1').then((m) => m.ReportType1),
  License_Computer: () =>
    import('@app/report-components/top-reports/license/computer/computer').then((m) => m.Computer),
  License_ComputerDetail: () =>
    import('@app/report-components/top-reports/license/computer/computer-detail/computer-detail').then((m) => m.ComputerDetail),
  License_Borrow: () =>
    import('@app/report-components/top-reports/license/borrow/borrow').then((m) => m.LicenseBorrow),
  License_BorrowDetail: () =>
    import('@app/report-components/top-reports/license/borrow/borrow-detail/borrow-detail').then((m) => m.BorrowDetail),
  'License_Debug Data': () =>
    import('@app/report-components/top-reports/license/debug-data/debug-data').then((m) => m.LicenseDebugData),
  License_Denial: () =>
    import('@app/report-components/top-reports/license/denial/denial').then((m) => m.LicenseDenial),
  License_DenialHeatmap: () =>
    import('@app/report-components/top-reports/license/denial/denial-heatmap/denial-heatmap').then((m) => m.DenialHeatmap),
  Bentley_Bentley: () => import('@app/report-components/bottom-reports/bentley/bentley').then((m) => m.Bentley),
  LicenseOrganization_Summary: () =>
    import('@app/report-components/common-reports/summary/summary').then((m) => m.Summary),
  LicenseOrganization_Utilization: () =>
    import('@app/report-components/common-reports/utilization/utilization').then((m) => m.Utilization),
  LicenseOrganization_History: () =>
    import('@app/report-components/common-reports/history/history').then((m) => m.History),
  LicenseOrganization_QOS: () =>
    import('@app/report-components/common-reports/qos/qos').then((m) => m.Qos),
  LicenseOrganization_Heatmap: () =>
    import('@app/report-components/common-reports/heatmap/heatmap').then((m) => m.Heatmap),
  LicenseOrganization_Month: () =>
    import('@app/report-components/common-reports/month/month').then((m) => m.Month),
  LicenseOrganization_Member: () =>
    import('@app/report-components/common-reports/member/member').then((m) => m.Member),
  LicenseOrganization_Date: () =>
    import('@app/report-components/common-reports/date/date').then((m) => m.Date),
  LicenseOrganization_Hours: () =>
    import('@app/report-components/common-reports/hours/hours').then((m) => m.Hours),
  LicenseOrganization_Usage: () =>
    import('@app/report-components/common-reports/usage/usage').then((m) => m.Usage),
  'LicenseOrganization_Utilization and Hours': () =>
    import('@app/report-components/common-reports/util-and-hours/util-and-hours').then((m) => m.UtilAndHours),
  'LicenseOrganization_Checkout User': () =>
    import('@app/report-components/common-reports/checkout-users/checkout-users').then((m) => m.CheckoutUsers),
  'LicenseOrganization_Checkout Count': () =>
    import('@app/report-components/common-reports/checkout-count/checkout-count').then((m) => m.CheckoutCount),
  'LicenseOrganization_Long Duration': () =>
    import('@app/report-components/common-reports/long-duration/long-duration').then((m) => m.LongDuration),
  LicenseOrganization_Denial: () =>
    import('@app/report-components/common-reports/denial/denial').then((m) => m.Denial),
  LicenseOrganization_Borrow: () =>
    import('@app/report-components/common-reports/borrow/borrow').then((m) => m.Borrow),
  LicenseOrganization_Division: () =>
    import('@app/report-components/common-reports/division/division').then((m) => m.Division),
  License_Division: () =>
    import('@app/report-components/common-reports/division/division').then((m) => m.Division),
  LicenseOrganization_Department: () =>
    import('@app/report-components/common-reports/department/department').then((m) => m.Department),
  License_Department: () =>
    import('@app/report-components/common-reports/department/department').then((m) => m.Department),
  License_Group: () =>
    import('@app/report-components/common-reports/reservation/reservation').then((m) => m.Reservation),
  'License_Group Member': () =>
    import('@app/report-components/top-reports/license/group-member/group-member').then((m) => m.LicenseGroupMember),
  License_GroupMemberUser: () =>
    import('@app/report-components/top-reports/license/group-member/group-member-user/group-member-user').then((m) => m.GroupMemberUser),
  LicenseOrganization_Reservation: () =>
    import('@app/report-components/common-reports/reservation/reservation').then((m) => m.Reservation),
  'LicenseOrganization_Asset Info': () =>
    import('@app/report-components/common-reports/asset-info/asset-info').then((m) => m.AssetInfo),
  'LicenseOrganization_Debug Data': () =>
    import('@app/report-components/common-reports/debug-data/debug-data').then((m) => m.DebugData),
  LicenseOrganization_Bundle: () =>
    import('@app/report-components/common-reports/bundle/bundle').then((m) => m.Bundle),
  'Admin_Access Control': () =>
    import('@app/report-components/top-reports/admin/access-control/access-control').then((m) => m.AccessControl),
};
