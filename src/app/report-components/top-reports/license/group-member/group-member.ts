import {
  ChangeDetectionStrategy,
  Component,
  OnDestroy,
  computed,
  effect,
  inject,
  signal,
  untracked,
} from '@angular/core';
import { Subscription } from 'rxjs';
import { ColDef, ColGroupDef, GridApi, GridReadyEvent } from 'ag-grid-community';
import { AgGridAngular } from 'ag-grid-angular';
import { ApiService } from '@app/core/service/api.service';
import { Dictionary } from '@app/core/service/dictionary.service';
import { Gblfunction, TAB_ID } from '@app/core/service/gblfunction.service';
import { FilterBar } from '@app/shared/filter-bar/filter-bar';

@Component({
  selector: 'app-license-group-member',
  imports: [AgGridAngular, FilterBar],
  templateUrl: './group-member.html',
  styleUrl: './group-member.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LicenseGroupMember implements OnDestroy {
  public api = inject(ApiService);
  public gbl = inject(Gblfunction);
  public dict = inject(Dictionary);
  private readonly tabId = inject(TAB_ID, { optional: true }) ?? this.gbl.currenttab()?.Id;
  private activeSub?: Subscription;

  public tabState = computed(() => this.gbl.getTabState(this.tabId));
  public gridApi = signal<GridApi | null>(null);
  public rowData = signal<any[]>([]);
  public loading = signal<boolean>(false);

  public readonly breadcrumb = computed(() => 'Group Member');

  public readonly filteredRowData = computed(() => {
    const rows = this.rowData();
    const search = this.tabState().searchText?.trim().toLowerCase();
    if (!search) return rows;
    return rows.filter((item) =>
      Object.values(item).some(
        (val) => val !== null && val !== undefined && String(val).toLowerCase().includes(search),
      ),
    );
  });

  public readonly colDefs = computed<(ColDef | ColGroupDef)[]>(() => [
    {
      headerName: this.dict.HEADER_SERIALNO,
      valueGetter: 'node.rowIndex + 1',
      width: 60,
      pinned: 'left',
      filter: false,
    },
    {
      field: 'sw',
      headerName: this.dict.HEADER_SOFTWARE,
      width: 100,
      cellStyle: { color: '#7a0cd4', textDecoration: 'underline', cursor: 'pointer' },
      onCellClicked: (params: any) => {
        if (params.data) this.openMemberUser(params.data);
      },
    },
    { field: 'server', headerName: this.dict.HEADER_SERVER, width: 150 },
    { field: 'location', headerName: this.dict.HEADER_LOCATION, width: 100, hide: true },
    { field: 'lic', headerName: this.dict.HEADER_LICENSE, width: 150, hide: true },
    { field: 'lic_name', headerName: this.dict.HEADER_FEATURE, width: 150 },
    {
      groupId: 'group',
      headerName: 'Group',
      children: [
        { field: 'g_type', headerName: this.dict.HEADER_GROUPTYPE, width: 100 },
        { field: 'g_name', headerName: this.dict.HEADER_GROUPNAME, width: 180 },
        { field: 'g_member', headerName: this.dict.HEADER_GROUPMEMBER, width: 150 },
      ],
    },
    {
      groupId: 'start',
      headerName: 'Start',
      children: [
        {
          field: 'start_date',
          headerName: this.dict.HEADER_DATE,
          width: 100,
          filter: 'agSetColumnFilter',
          comparator: this.gbl.dateComparator,
        },
        { field: 's_time', headerName: this.dict.HEADER_TIME, width: 70 },
      ],
    },
    { field: 'u_flag', headerName: this.dict.HEADER_FLAG, width: 70 },
    { field: 'user_id', headerName: this.dict.HEADER_USERID, width: 100 },
    { field: 'wksn', headerName: this.dict.HEADER_COMPUTER, width: 130 },
    {
      groupId: 'lastupdate',
      headerName: this.dict.HEADER_UPDATED,
      children: [
        {
          field: 'last_date',
          headerName: this.dict.HEADER_DATE,
          width: 100,
          filter: 'agSetColumnFilter',
          comparator: this.gbl.dateComparator,
        },
        { field: 'u_time', headerName: this.dict.HEADER_TIME, width: 110 },
      ],
    },
  ]);

  constructor() {
    effect(() => {
      this.gbl.statusReload();
      untracked(() => this.loadInit());
    });
  }

  ngOnDestroy() {
    this.activeSub?.unsubscribe();
  }

  onGridReady(event: GridReadyEvent) {
    this.gridApi.set(event.api);
  }

  openMemberUser(row: any) {
    const member = String(row?.g_member || row?.user_id || '').trim();
    if (!member) return;
    const newTab = {
      Id: Date.now(),
      MenuName: 'License_GroupMemberUser',
      subMenuName: member,
      MenuIcon: 'assets/images/list-images/sub_group_member.png',
      software: row.sw || '',
      server: row.server || '',
      feature: row.lic || row.lic_name || '',
      groupType: row.g_type || '',
      groupName: row.g_name || '',
      groupMember: row.g_member || '',
    } as any;
    this.gbl.tabarr.update((tabs) => [newTab, ...tabs]);
    this.gbl.currenttab.set(newTab);
  }

  loadInit() {
    this.activeSub?.unsubscribe();
    this.rowData.set([]);
    this.loading.set(true);

    const sql = 'call esms_m.r_license_group_member();';
    this.activeSub = this.api.httpPost('post_view_call', { sql }).subscribe({
      next: (res: any) => {
        if (res['status'] !== 'PASS') {
          this.rowData.set([]);
          this.loading.set(false);
          return;
        }
        this.rowData.set(res.message);
        this.loading.set(false);
      },
      error: (err: any) => {
        console.error('API failed:', err);
        this.rowData.set([]);
        this.loading.set(false);
      },
    });
  }
}
