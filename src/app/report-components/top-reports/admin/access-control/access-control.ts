import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import { ColDef, ColGroupDef } from 'ag-grid-community';
import { AgGridAngular } from 'ag-grid-angular';
import { ApiService } from '@app/core/service/api.service';
import { Gblfunction } from '@app/core/service/gblfunction.service';
import { FilterBar } from '@app/shared/filter-bar/filter-bar';

export type AccessTab = 'userCreation' | 'reportAccess' | 'myReport';
export type ReportAccessTab = 'menuAccess' | 'userAccess' | 'columnAccess';
export type MyReportTab =
  | 'server'
  | 'feature'
  | 'division'
  | 'department'
  | 'group'
  | 'consolidated';

@Component({
  selector: 'app-access-control',
  imports: [FilterBar, AgGridAngular],
  templateUrl: './access-control.html',
  styleUrl: './access-control.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AccessControl {
  public api = inject(ApiService);
  public gbl = inject(Gblfunction);

  public readonly mainTabs: { id: AccessTab; label: string }[] = [
    { id: 'userCreation', label: 'User Creation' },
    { id: 'reportAccess', label: 'Report Access' },
    { id: 'myReport', label: 'My Report' },
  ];

  public readonly reportAccessTabs: { id: ReportAccessTab; label: string }[] = [
    { id: 'menuAccess', label: 'Menu Access' },
    { id: 'userAccess', label: 'User Access' },
    { id: 'columnAccess', label: 'Column Access' },
  ];

  public readonly myReportTabs: { id: MyReportTab; label: string }[] = [
    { id: 'server', label: 'Server' },
    { id: 'feature', label: 'Feature' },
    { id: 'division', label: 'Division' },
    { id: 'department', label: 'Department' },
    { id: 'group', label: 'Group' },
    { id: 'consolidated', label: 'Consolidated Software Summary' },
  ];

  public activeTab = signal<AccessTab>('userCreation');
  public reportAccessTab = signal<ReportAccessTab>('menuAccess');
  public myReportTab = signal<MyReportTab>('server');

  // --- Shared loading & data signals ---
  public loading = signal<boolean>(false);
  public users = signal<any[]>([]);
  public userSearch = signal<string>('');

  // --- Menu Access ---
  public menuLoginId = signal<string>('');
  public showUserSuggest = signal<boolean>(false);
  public menuReportFilter = signal<string>('');
  public landingReport = signal<string>('');
  public showLandingSuggest = signal<boolean>(false);
  public selectedRights = signal<Set<string>>(new Set());

  public readonly allLandingOptions = computed(() => {
    const q = this.landingReport().trim().toLowerCase();
    const out: string[] = [];
    for (const g of this.menuGroups()) {
      for (const item of g.items) {
        const val = `${g.name.toUpperCase()} - ${item.toUpperCase()}`;
        if (!q || val.toLowerCase().includes(q)) {
          out.push(val);
        }
      }
    }
    return out.slice(0, 40);
  });

  public readonly filteredUsers = computed(() => {
    const q = this.menuLoginId().trim().toLowerCase();
    const list = this.users();
    if (!q) return list.slice(0, 20);
    return list
      .filter((u) => String(u?.LOGIN_ID ?? '').toLowerCase().includes(q))
      .slice(0, 20);
  });

  public readonly menuGroups = computed(() => {
    const raw: any[] = this.gbl.readMenuJson() || [];
    const q = this.menuReportFilter().trim().toLowerCase();
    return raw
      .map((m) => ({
        name: String(m.RT_M_NAME || '').trim(),
        items: String(m.RT_M_LIST || '')
          .split(',')
          .map((s) => s.trim())
          .filter((s) => s && (!q || s.toLowerCase().includes(q))),
      }))
      .filter((g) => g.name && g.items.length > 0);
  });

  // --- User Access ---
  public userAccessFilter = signal<string>('');
  public selectedUserAccessReport = signal<{ menu: string; sub: string } | null>(null);
  public userAccessRows = signal<any[]>([]);
  public userAccessLoading = signal<boolean>(false);

  public readonly userAccessGroups = computed(() => {
    const raw: any[] = this.gbl.readMenuJson() || [];
    const q = this.userAccessFilter().trim().toLowerCase();
    return raw
      .map((m) => ({
        name: String(m.RT_M_NAME || '').trim(),
        items: String(m.RT_M_LIST || '')
          .split(',')
          .map((s) => s.trim())
          .filter((s) => s && (!q || s.toLowerCase().includes(q))),
      }))
      .filter((g) => g.name && g.items.length > 0);
  });

  // --- Column Access ---
  public colAccessFilter = signal<string>('');
  public selectedColumn = signal<string>('');
  public colAccessRows = signal<any[]>([]);
  public colAccessLoading = signal<boolean>(false);

  public readonly costColumns = computed(() => {
    const q = this.colAccessFilter().trim().toLowerCase();
    const list = ['Total Cost', 'Consumed Cost'];
    return q ? list.filter((c) => c.toLowerCase().includes(q)) : list;
  });

  // --- My Report ---
  public myReportLoginId = signal<string>('');
  public myReportRows = signal<any[]>([]);
  public myReportLoading = signal<boolean>(false);

  // --- Column Definitions ---
  public readonly userColDefs: (ColDef | ColGroupDef)[] = [
    { headerName: 'S.No', valueGetter: 'node.rowIndex + 1', width: 60, pinned: 'left', filter: false },
    { field: 'LOGIN_ID', headerName: 'Login Id', width: 240 },
    {
      headerName: 'Last Login',
      children: [
        { field: 'LAST_LOGIN_DATE', headerName: 'Date', width: 120, comparator: this.gbl.dateComparator },
        { field: 'LAST_LOGIN_TIME', headerName: 'Time', width: 100 },
      ],
    },
  ];

  public readonly accessUserColDefs: ColDef[] = [
    { headerName: 'S.No', valueGetter: 'node.rowIndex + 1', width: 60, filter: false },
    { field: 'user_id', headerName: 'Login Id', width: 180 },
    { field: 'user_name', headerName: 'User Name', width: 180 },
    { field: 'divn', headerName: 'Division', width: 140 },
    { field: 'dept', headerName: 'Department', width: 140 },
  ];

  public readonly myReportColDefs: ColDef[] = [
    { headerName: 'S.No', valueGetter: 'node.rowIndex + 1', width: 60, filter: false },
    { field: 'sw', headerName: 'Software', width: 150 },
    { field: 'server', headerName: 'Server', width: 200 },
    { field: 'location', headerName: 'Location', width: 120 },
    {
      headerName: 'Select',
      width: 80,
      checkboxSelection: true,
      headerCheckboxSelection: true,
      filter: false,
    },
  ];

  constructor() {
    this.loadUsers();
  }

  public loadUsers() {
    this.loading.set(true);
    const sql = 'SELECT RT_A_ID AS LOGIN_ID, DATE_FORMAT(RT_A_LAST_LOGIN, "%d-%b-%Y") AS LAST_LOGIN_DATE, TIME(RT_A_LAST_LOGIN) AS LAST_LOGIN_TIME FROM esms.cltx_user_rt_a ORDER BY RT_A_ID;';
    this.api.httpPost('post_view_query', { sql }).subscribe({
      next: (res: any) => {
        if (res['status'] === 'PASS') {
          this.users.set(res.message);
        } else {
          this.users.set([]);
        }
        this.loading.set(false);
      },
      error: (err: any) => {
        console.error('Failed to load users:', err);
        this.users.set([]);
        this.loading.set(false);
      },
    });
  }

  public selectLandingReport(val: string) {
    this.landingReport.set(val);
    this.showLandingSuggest.set(false);
  }

  public selectLoginUser(loginId: string) {
    this.showUserSuggest.set(false);
    this.loadUserRights(loginId);
  }

  public loadUserRights(loginId: string) {
    const id = loginId.trim();
    this.menuLoginId.set(id);
    if (!id) {
      this.selectedRights.set(new Set());
      this.landingReport.set('');
      return;
    }

    const rightsSql = `SELECT RT_A_LIST FROM esms.cltx_user_rt_a WHERE RT_A_ID='${this.gbl.esc(id)}'`;
    this.api.httpPost('post_view_query', { sql: rightsSql }).subscribe({
      next: (res: any) => {
        const set = new Set<string>();
        if (res['status'] === 'PASS' && res.message?.[0]?.RT_A_LIST) {
          String(res.message[0].RT_A_LIST)
            .split(',')
            .map((s) => s.trim().toUpperCase())
            .filter(Boolean)
            .forEach((k) => set.add(k));
        }
        this.selectedRights.set(set);
      },
      error: (err: any) => {
        console.error('Failed to load user rights:', err);
        this.selectedRights.set(new Set());
      },
    });

    const prefSql = `call esms_m.a_user_pref_load('${this.gbl.esc(id)}');`;
    this.api.httpPost('post_view_call', { sql: prefSql }).subscribe({
      next: (res: any) => {
        if (res['status'] === 'PASS' && res.message?.[0]?.pref) {
          try {
            const pref = JSON.parse(res.message[0].pref);
            this.landingReport.set(pref?.[0]?.landing_page || '');
          } catch {
            this.landingReport.set('');
          }
        } else {
          this.landingReport.set('');
        }
      },
      error: () => this.landingReport.set(''),
    });
  }

  private saveUserRights() {
    const id = this.menuLoginId().trim();
    if (!id) return;
    const list = Array.from(this.selectedRights()).join(',');
    const sql = `call esms.R_A_CLTX_USER_RT_A_INSERT('${this.gbl.esc(id)}', '${this.gbl.esc(list)}');`;
    this.api.httpPost('post_insert_update', { sql }).subscribe({
      error: (err: any) => console.error('Failed to save user rights:', err),
    });
  }

  public isChecked(menu: string, item: string): boolean {
    return this.selectedRights().has(`${menu}_${item}`.trim().toUpperCase());
  }

  public toggleRight(menu: string, item: string) {
    const key = `${menu}_${item}`.trim().toUpperCase();
    this.selectedRights.update((prev) => {
      const next = new Set(prev);
      next.has(key) ? next.delete(key) : next.add(key);
      return next;
    });
    this.saveUserRights();
  }

  public isGroupAllChecked(menu: string, items: string[]): boolean {
    return items.length > 0 && items.every((i) => this.isChecked(menu, i));
  }

  public toggleGroupAll(menu: string, items: string[]) {
    const allChecked = this.isGroupAllChecked(menu, items);
    this.selectedRights.update((prev) => {
      const next = new Set(prev);
      items.forEach((i) => {
        const key = `${menu}_${i}`.trim().toUpperCase();
        allChecked ? next.delete(key) : next.add(key);
      });
      return next;
    });
    this.saveUserRights();
  }

  public selectUserAccessReport(menu: string, sub: string) {
    this.selectedUserAccessReport.set({ menu, sub });
    this.userAccessLoading.set(true);
    const sql = `call esms_m.a_aa_report_access_list('%${this.gbl.esc(menu)}_${this.gbl.esc(sub)}%')`;
    this.api.httpPost('post_view_call', { sql }).subscribe({
      next: (res: any) => {
        this.userAccessRows.set(res['status'] === 'PASS' ? res.message : []);
        this.userAccessLoading.set(false);
      },
      error: (err: any) => {
        console.error('Failed to load report access users:', err);
        this.userAccessRows.set([]);
        this.userAccessLoading.set(false);
      },
    });
  }

  public loadMyReport(tab: MyReportTab = this.myReportTab()) {
    this.myReportTab.set(tab);
    this.myReportLoading.set(true);
    this.myReportRows.set([]);

    const procMap: Record<MyReportTab, string> = {
      server: 'call esms_m.a_my_report_server();',
      feature: 'call esms_m.a_my_report_feature();',
      division: 'call esms_m.a_my_report_divn();',
      department: 'call esms_m.a_my_report_dept();',
      group: 'call esms_m.a_my_report_group();',
      consolidated: 'call esms_d.r_my_report_software_summary_list();',
    };

    const sql = procMap[tab];
    this.api.httpPost('post_view_call', { sql }).subscribe({
      next: (res: any) => {
        this.myReportRows.set(res['status'] === 'PASS' ? res.message : []);
        this.myReportLoading.set(false);
      },
      error: (err: any) => {
        console.error('Failed to load my report:', err);
        this.myReportRows.set([]);
        this.myReportLoading.set(false);
      },
    });
  }

  public selectColumnAccess(colName: string) {
    this.selectedColumn.set(colName);
    this.colAccessLoading.set(true);
    const sql = `call esms_m.a_aa_col_list('${this.gbl.esc(colName)}')`;
    this.api.httpPost('post_view_call', { sql }).subscribe({
      next: (res: any) => {
        this.colAccessRows.set(res['status'] === 'PASS' ? res.message : []);
        this.colAccessLoading.set(false);
      },
      error: (err: any) => {
        console.error('Failed to load column access users:', err);
        this.colAccessRows.set([]);
        this.colAccessLoading.set(false);
      },
    });
  }
}
