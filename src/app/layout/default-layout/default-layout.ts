import { Component, inject, signal, effect, ChangeDetectionStrategy } from '@angular/core';
import { Gblfunction, Tab } from '@app/core/service/gblfunction.service';
import { HttpClient } from '@angular/common/http';
import { ApiService } from '@app/core/service/api.service';
import { StatusBar } from '@app/shared/status-bar/status-bar';
import { ALoadComponents } from '@app/report-components/a-load-components/a-load-components';
import { initAgGrid } from '@app/core/service/grid.service';

@Component({
  selector: 'app-default-layout',
  imports: [ALoadComponents, StatusBar],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './default-layout.html',
  styleUrl: './default-layout.css',
})
export class DefaultLayout {
  public gbl = inject(Gblfunction);
  public api = inject(ApiService);
  public http = inject(HttpClient);

  public MenuMap = signal<Map<string, string[]>>(new Map());
  public MenuMapDB = signal<Map<string, string[]>>(new Map());
  public expandedMenu = signal<string>('');
  public loadData = signal<
    { MenuName: string; ListName: { Name: string; Icon: string }[]; MenuIcon: string }[]
  >([]);
  public loadBottomData = signal<Map<string, string>>(new Map());
  public showPanel = signal<boolean>(false);
  public panelTop = signal<number>(0);
  public panelList = signal<{ Name: string; Icon: string }[]>([]);

  public floatingTab = signal<boolean>(true);
  public floatingTabArr = signal<{ MenuName: string; subMenuName: string }[]>([]);

  constructor() {
    effect(() => {
      this.loadDBMenu();
    });
  }

  ngOnInit() {
    initAgGrid();
    this.getmenu();
    this.loadTopMenu();
    this.openTab('License', 'Report Type 1');
  }

  loadDBMenu() {
    const dbData: any = this.gbl.readMenuData_DB();
    const rawString: string = dbData?.RT_A_LIST || '';
    const newMap = new Map<string, string[]>();
    if (rawString) {
      const items = rawString.split(',');
      items.forEach((item) => {
        const idx = item.indexOf('_');
        if (idx !== -1) {
          const menu = item.substring(0, idx).trim().toUpperCase();
          const subMenu = item.substring(idx + 1).trim().toUpperCase();
          if (!newMap.has(menu)) {
            newMap.set(menu, []);
          }
          newMap.get(menu)!.push(subMenu);
        }
      });
    }
    this.MenuMapDB.set(newMap);
  }

  openTab(menuName: string, subMenuName: string) {
    // this.gbl.selectedMenu.set(menuName);
    const menu = this.loadData().find((val: any) => val.MenuName === menuName);
    const subItem = menu?.ListName?.find((val: any) => val.Name === subMenuName);
    const icon = subItem ? subItem.Icon : 'assets/images/list-images/sub_organization.png';
    const newTab: Tab = {
      Id: Date.now(),
      MenuName: menuName,
      subMenuName: subMenuName,
      MenuIcon: icon,
    };
    this.gbl.tabarr.update((data) => [newTab, ...data]);
    this.gbl.currenttab.set(newTab);
    this.gbl.selectedCoFilter.set('Summary');
  }

  selectedTab(tab: Tab) {
    this.gbl.currenttab.set(tab);
    this.gbl.selectedCoFilter.set('Summary');
  }

  tabClose(event: Event, index: number) {
    event.stopPropagation();
    const tabToRemove = this.gbl.tabarr()[index];

    if (tabToRemove) {
      this.gbl.tabFilters.update((map) => {
        const next = new Map(map);
        next.delete(tabToRemove.Id);
        return next;
      });
      this.gbl.tabStates.update((map) => {
        const next = new Map(map);
        next.delete(tabToRemove.Id);
        return next;
      });
    }
    this.gbl.tabarr.update((data) => data.filter((_, i) => i !== index));
    this.gbl.currenttab.set(this.gbl.tabarr()[index > 0 ? index - 1 : 0]);
    this.gbl.selectedCoFilter.set('Summary');
  }

  SelectMenu(event: Event, menu: string) {
    event.stopPropagation();
    this.gbl.selectedMenu.set(menu);
    const findSelectedMenu = this.loadData().filter((val: any) => val.MenuName === menu);
    this.panelList.set(
      findSelectedMenu.length > 0
        ? findSelectedMenu[0].ListName.map((val: { Name: string; Icon: string }) => ({
            Name: val.Name,
            Icon: val.Icon,
          }))
        : [],
    );

    if (!this.gbl.isExpand()) {
      this.showPanel.set(false);
      this.expandedMenu.update((prev) => (prev === menu ? '' : menu));
    } else {
      this.showPanel.set(true);
      this.panelTop.set((event.currentTarget as HTMLElement).offsetTop);
    }
  }

  public isSubMenuAllowed(menuName: string, subName: string): boolean {
    const m = menuName.toUpperCase().trim();
    const s = subName.toUpperCase().trim();
    return Boolean(this.MenuMap().get(m)?.includes(s) && this.MenuMapDB().get(m)?.includes(s));
  }

  SelectBottomMenu(menu: string, icon: string) {
    this.showPanel.set(false);
    this.gbl.selectedMenu.set(menu);
    const newTab: Tab = {
      Id: Date.now(),
      MenuName: menu,
      subMenuName: menu,
      MenuIcon: icon,
    };
    this.gbl.tabarr.update((data) => [newTab, ...data]);
    this.gbl.currenttab.set(newTab);
    this.gbl.selectedCoFilter.set('Summary');
  }

  selectedList(subMenu: string, index: number) {
    const findselectedMenu = this.loadData().filter(
      (val: any) => val.MenuName === this.gbl.selectedMenu(),
    );
    const img = findselectedMenu[0].ListName.filter((val: any) => val.Name === subMenu);
    const icon = img[0].Icon;

    const newTab: Tab = {
      Id: Date.now(),
      MenuName: this.gbl.selectedMenu(),
      subMenuName: subMenu,
      MenuIcon: icon,
    };
    this.gbl.tabarr.update((data) => [newTab, ...data]);
    // this.floatingTabArr.update((data) => [{ MenuName: this.gbl.selectedMenu(), subMenuName: subMenu}, ...data]);
    this.gbl.currenttab.set(newTab);
    this.gbl.selectedCoFilter.set('Summary');
  }

  closePanel(event: Event) {
    this.showPanel.set(false);
    event.stopPropagation();
  }

  getmenu() {
    const newMap = new Map<string, string[]>();
    this.gbl.readMenuJson().forEach((val: any) => {
      newMap.set(
        val.RT_M_NAME.trim().toUpperCase(),
        val.RT_M_LIST.split(',').map((s: string) => s.trim().toUpperCase()),
      );
    });
    this.MenuMap.set(newMap);
  }

  floatingClose(event: Event, index: number) {
    this.floatingTabArr.update((data) => data.filter((_, i) => i !== index));
  }

  logoutFunction() {
    localStorage.clear();
    sessionStorage.clear();
    window.location.reload();
  }

  loadTopMenu() {
    this.loadData.set([
      {
        MenuName: 'Dashboard',
        ListName: [
          { Name: 'Agent (Linux)', Icon: 'assets/images/list-images/sub_agent_linux.png' },
          { Name: 'Agent (Windows)', Icon: 'assets/images/list-images/sub_agent_windows.png' },
          { Name: 'Configuration', Icon: 'assets/images/list-images/sub_configuration.png' },
          {
            Name: 'Consolidated Software Summary',
            Icon: 'assets/images/list-images/sub_consolidated_software_summary.png',
          },
          { Name: 'Department', Icon: 'assets/images/list-images/sub_department.png' },
          {
            Name: 'Department Summary 1',
            Icon: 'assets/images/list-images/sub_department_summary_1.png',
          },
          { Name: 'Division', Icon: 'assets/images/list-images/sub_division.png' },
          { Name: 'On Cloud', Icon: 'assets/images/list-images/sub_on_cloud.png' },
          { Name: 'On Platform', Icon: 'assets/images/list-images/sub_on_platform.png' },
          { Name: 'On Prem', Icon: 'assets/images/list-images/sub_on_prem.png' },
          { Name: 'Process', Icon: 'assets/images/list-images/sub_process.png' },
          { Name: 'Process Type 1', Icon: 'assets/images/list-images/sub_process_type_1.png' },
          { Name: 'Process Type 2', Icon: 'assets/images/list-images/sub_process_type_2.png' },
          { Name: 'Process Type 3', Icon: 'assets/images/list-images/sub_process_type_3.png' },
          {
            Name: 'Software Inventory',
            Icon: 'assets/images/list-images/sub_software_inventory.png',
          },
          { Name: 'Software Summary', Icon: 'assets/images/list-images/sub_software_summary.png' },
          {
            Name: 'Software Summary 1',
            Icon: 'assets/images/list-images/sub_software_summary_1.png',
          },
          {
            Name: 'Vendor-Expiry-Utilization',
            Icon: 'assets/images/list-images/sub_vendor_expiry_utilization.png',
          },
          { Name: 'Kiosk License', Icon: 'assets/images/list-images/sub_kiosk_license.png' },
        ],
        MenuIcon: 'assets/images/menu-images/dashboard.png',
      },
      {
        MenuName: 'License',
        ListName: [
          { Name: 'Borrow', Icon: 'assets/images/list-images/sub_borrow.png' },
          { Name: 'Computer', Icon: 'assets/images/list-images/sub_computer.png' },
          { Name: 'Debug Data', Icon: 'assets/images/list-images/sub_debug_data.png' },
          { Name: 'Denial', Icon: 'assets/images/list-images/sub_denial.png' },
          { Name: 'Department', Icon: 'assets/images/list-images/sub_department.png' },
          { Name: 'Division', Icon: 'assets/images/list-images/sub_division.png' },
          { Name: 'Group', Icon: 'assets/images/list-images/sub_group.png' },
          { Name: 'Group Member', Icon: 'assets/images/list-images/sub_group_member.png' },
          {
            Name: 'License and Agent Combined',
            Icon: 'assets/images/list-images/sub_license_and_agent_combined.png',
          },
          { Name: 'My Feature', Icon: 'assets/images/list-images/sub_my_feature.png' },
          { Name: 'Organization', Icon: 'assets/images/list-images/sub_organization.png' },
          {
            Name: 'Organization By Week',
            Icon: 'assets/images/list-images/sub_organization_by_week.png',
          },
          {
            Name: 'Organization By Year Month',
            Icon: 'assets/images/list-images/sub_organization_by_year_month.png',
          },
          { Name: 'Report Type 1', Icon: 'assets/images/list-images/sub_report_type_1.png' },
          { Name: 'Usage', Icon: 'assets/images/list-images/sub_usage.png' },
          { Name: 'User', Icon: 'assets/images/list-images/sub_user.png' },
          { Name: 'Bundle', Icon: 'assets/images/list-images/sub_debug_data.png' },
        ],
        MenuIcon: 'assets/images/menu-images/license.png',
      },
      {
        MenuName: 'Cloud',
        ListName: [
          { Name: 'Cloud Uploader', Icon: 'assets/images/list-images/sub_cloud_uploader.png' },
          { Name: 'Adobe', Icon: 'assets/images/list-images/sub_adobe.png' },
          { Name: 'AFT', Icon: 'assets/images/list-images/sub_aft.png' },
          { Name: 'Altium', Icon: 'assets/images/list-images/sub_altium.png' },
          { Name: 'AnyDesk', Icon: 'assets/images/list-images/sub_anydesk.png' },
          { Name: 'Autodesk', Icon: 'assets/images/list-images/sub_autodesk.png' },
          {
            Name: 'Automation Anywhere',
            Icon: 'assets/images/list-images/sub_automation_anywhere.png',
          },
          { Name: 'Aveva', Icon: 'assets/images/list-images/sub_aveva.png' },
          { Name: 'Bentley', Icon: 'assets/images/list-images/sub_bentley.png' },
          { Name: 'Bentley Real', Icon: 'assets/images/list-images/sub_bentley_real.png' },
          { Name: 'Box', Icon: 'assets/images/list-images/sub_box.png' },
          { Name: 'Brixlab', Icon: 'assets/images/list-images/sub_brixlab.png' },
          { Name: 'Citrix', Icon: 'assets/images/list-images/sub_citrix.png' },
          { Name: 'Cloud Manual', Icon: 'assets/images/list-images/sub_cloud_manual.png' },
          { Name: 'Confluence', Icon: 'assets/images/list-images/sub_confluence.png' },
          { Name: 'CrowdStrike', Icon: 'assets/images/list-images/sub_crowdstrike.png' },
          { Name: 'CSI', Icon: 'assets/images/list-images/sub_csi.png' },
          { Name: 'Figma', Icon: 'assets/images/list-images/sub_figma.png' },
          { Name: 'Forescout', Icon: 'assets/images/list-images/sub_forescout.png' },
          { Name: 'GitHub', Icon: 'assets/images/list-images/sub_github.png' },
          { Name: 'Google Maps', Icon: 'assets/images/list-images/sub_google_maps.png' },
          { Name: 'Hexagon', Icon: 'assets/images/list-images/sub_hexagon.png' },
          { Name: 'iServe', Icon: 'assets/images/list-images/sub_iserve.png' },
          { Name: 'Jira', Icon: 'assets/images/list-images/sub_jira.png' },
          { Name: 'Kepware', Icon: 'assets/images/list-images/sub_kepware.png' },
          { Name: 'McAfee', Icon: 'assets/images/list-images/sub_mcafee.png' },
          { Name: 'Mentimeter', Icon: 'assets/images/list-images/sub_mentimeter.png' },
          { Name: 'Microsoft', Icon: 'assets/images/list-images/sub_microsoft.png' },
          { Name: 'Milestone', Icon: 'assets/images/list-images/sub_milestone.png' },
          { Name: 'MT-Linki', Icon: 'assets/images/list-images/sub_mt_linki.png' },
          { Name: 'MuleSoft', Icon: 'assets/images/list-images/sub_mulesoft.png' },
          { Name: 'Palo Alto', Icon: 'assets/images/list-images/sub_palo_alto.png' },
          { Name: 'Omnissa', Icon: 'assets/images/list-images/sub_omnissa.png' },
          { Name: 'OpenText ECM', Icon: 'assets/images/list-images/sub_opentext_ecm.png' },
          { Name: 'Oracle', Icon: 'assets/images/list-images/sub_oracle.png' },
          { Name: 'Qlik', Icon: 'assets/images/list-images/sub_qlik.png' },
          { Name: 'Qualys', Icon: 'assets/images/list-images/sub_qualys.png' },
          { Name: 'Red Hat', Icon: 'assets/images/list-images/sub_red_hat.png' },
          { Name: 'Seclore', Icon: 'assets/images/list-images/sub_seclore.png' },
          {
            Name: 'SecurityScorecard',
            Icon: 'assets/images/list-images/sub_securityscorecard.png',
          },
          { Name: 'Serena', Icon: 'assets/images/list-images/sub_serena.png' },
          { Name: 'Snyk', Icon: 'assets/images/list-images/sub_snyk.png' },
          { Name: 'Sprinklr', Icon: 'assets/images/list-images/sub_sprinklr.png' },
          { Name: 'Thales', Icon: 'assets/images/list-images/sub_thales.png' },
          { Name: 'Veritas', Icon: 'assets/images/list-images/sub_veritas.png' },
          { Name: 'Wiz', Icon: 'assets/images/list-images/sub_wiz.png' },
          { Name: 'Zoiper', Icon: 'assets/images/list-images/sub_zoiper.png' },
          { Name: 'MapmyIndia', Icon: 'assets/images/list-images/sub_mapmyindia.png' },
          { Name: 'Bluebeam', Icon: 'assets/images/list-images/sub_bluebeam.png' },
          { Name: 'AspenTech', Icon: 'assets/images/list-images/sub_aspentech.png' },
          { Name: 'Aconex', Icon: 'assets/images/list-images/sub_aconex.png' },
        ],
        MenuIcon: 'assets/images/menu-images/cloud.png',
      },
      {
        MenuName: 'Process',
        ListName: [
          { Name: 'Computer Process', Icon: 'assets/images/list-images/sub_computer_process.png' },
          { Name: 'Exe Usage', Icon: 'assets/images/list-images/sub_exe_usage.png' },
          { Name: 'License Harvest', Icon: 'assets/images/list-images/sub_license_harvest.png' },
          {
            Name: 'License Harvest Summary',
            Icon: 'assets/images/list-images/sub_license_harvest_summary.png',
          },
          { Name: 'Process Id', Icon: 'assets/images/list-images/sub_process_id.png' },
          { Name: 'Software Harvest', Icon: 'assets/images/list-images/sub_software_harvest.png' },
          { Name: 'Software Usage', Icon: 'assets/images/list-images/sub_software_usage.png' },
          { Name: 'User', Icon: 'assets/images/list-images/sub_user.png' },
          { Name: 'User Computer', Icon: 'assets/images/list-images/sub_user_computer.png' },
          { Name: 'User Process', Icon: 'assets/images/list-images/sub_user_process.png' },
          {
            Name: 'User Process Computer',
            Icon: 'assets/images/list-images/sub_user_process_computer.png',
          },
          { Name: 'Website', Icon: 'assets/images/list-images/sub_website.png' },
        ],
        MenuIcon: 'assets/images/menu-images/process.png',
      },
      {
        MenuName: 'Asset',
        ListName: [
          {
            Name: '',
            Icon: '',
          },
        ],
        MenuIcon: 'assets/images/menu-images/asset.png',
      },
      {
        MenuName: 'Compliance',
        ListName: [
          {
            Name: '',
            Icon: '',
          },
        ],
        MenuIcon: 'assets/images/menu-images/compliance.png',
      },
      {
        MenuName: 'HPC',
        ListName: [
          {
            Name: '',
            Icon: '',
          },
        ],
        MenuIcon: 'assets/images/menu-images/hpc.png',
      },
      {
        MenuName: 'Multi Site',
        ListName: [{ Name: '', Icon: '' }],
        MenuIcon: 'assets/images/menu-images/multi_site.png',
      },
      {
        MenuName: 'Software Register',
        ListName: [{ Name: '', Icon: '' }],
        MenuIcon: 'assets/images/menu-images/software_register.png',
      },
      {
        MenuName: 'Software Reservation',
        ListName: [{ Name: '', Icon: '' }],
        MenuIcon: 'assets/images/menu-images/software_reservation.png',
      },
      {
        MenuName: 'Chatbot',
        ListName: [{ Name: '', Icon: '' }],
        MenuIcon: 'assets/images/menu-images/chatbot.png',
      },
      {
        MenuName: 'Software Dashboard',
        ListName: [{ Name: '', Icon: '' }],
        MenuIcon: 'assets/images/menu-images/software_dashboard.png',
      },
      {
        MenuName: 'Admin',
        ListName: [{ Name: 'Access Control', Icon: '' }],
        MenuIcon: 'assets/images/menu-images/admin.png',
      },
    ]);
    this.loadBottomMenu();
  }

  loadBottomMenu() {
    this.loadBottomData.set(
      new Map([
        ['Bentley', 'assets/images/menu-images/letter_b_bentley.png'],
        ['Service', 'assets/images/menu-images/letter_s_service.png'],
        ['Logs', 'assets/images/menu-images/letter_l_logs.png'],
        ['Opt', 'assets/images/menu-images/letter_o_opt.png'],
        ['Denial', 'assets/images/menu-images/letter_d_denial.png'],
        ['Expiry', 'assets/images/menu-images/letter_e_expiry.png'],
        ['Checkout', 'assets/images/menu-images/letter_c_checkout.png'],
        ['Feature View', 'assets/images/menu-images/letter_f_feature_view.png'],
        ['Feature', 'assets/images/menu-images/letter_f_feature.png'],
        ['Vendor', 'assets/images/menu-images/letter_v_vendor.png'],
      ]),
    );
  }
}
