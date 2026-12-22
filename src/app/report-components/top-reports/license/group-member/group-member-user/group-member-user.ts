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
  selector: 'app-group-member-user',
  imports: [AgGridAngular, FilterBar],
  templateUrl: './group-member-user.html',
  styleUrl: './group-member-user.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GroupMemberUser implements OnDestroy {
  public api = inject(ApiService);
  public gbl = inject(Gblfunction);
  public dict = inject(Dictionary);
  private readonly tabId = inject(TAB_ID, { optional: true }) ?? this.gbl.currenttab()?.Id;
  private activeSub?: Subscription;

  public tabState = computed(() => this.gbl.getTabState(this.tabId));
  private readonly tabInfo = computed(
    () => (this.gbl.tabarr().find((t) => t.Id === this.tabId) ?? this.gbl.currenttab()) as any,
  );

  public gridApi = signal<GridApi | null>(null);
  public rowData = signal<any[]>([]);
  public loading = signal<boolean>(false);

  public readonly software = computed(() => this.tabInfo()?.software || '');
  public readonly server = computed(() => this.tabInfo()?.server || '');
  public readonly feature = computed(() => this.tabInfo()?.feature || '');
  public readonly groupType = computed(() => this.tabInfo()?.groupType || '');
  public readonly groupName = computed(() => this.tabInfo()?.groupName || '');
  public readonly groupMember = computed(() => this.tabInfo()?.groupMember || '');

  public readonly breadcrumb = computed(() =>
    [
      'Date',
      this.software(),
      this.server(),
      this.feature(),
      this.groupType(),
      this.groupName(),
      this.groupMember(),
      `${this.gbl.fmtDate(this.gbl.statusStartDate())} To ${this.gbl.fmtDate(this.gbl.statusEndDate())}`,
    ]
      .filter(Boolean)
      .join(', '),
  );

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
      groupId: 'User',
      headerName: this.dict.HEADER_USER,
      children: [
        { field: 'user_id', headerName: this.dict.HEADER_USERID, width: 100 },
        { field: 'user_name', headerName: this.dict.HEADER_USERNAME, width: 130 },
      ],
    },
    {
      field: 'c_date',
      headerName: this.dict.HEADER_DATE,
      width: 110,
      filter: 'agSetColumnFilter',
      comparator: this.gbl.dateComparator,
    },
    { field: 'qty_b', headerName: this.dict.HEADER_BORROW, width: 100, filter: 'agNumberColumnFilter' },
    { field: 'du', headerName: this.dict.HEADER_DURATION, width: 100, filter: 'agNumberColumnFilter' },
  ]);

  constructor() {
    effect(() => {
      this.gbl.statusReload();
      const server = this.server();
      const feature = this.feature();
      const gType = this.groupType();
      const gName = this.groupName();
      const gMember = this.groupMember();
      const start = this.gbl.statusStartDate();
      const end = this.gbl.statusEndDate();
      untracked(() => this.initProcess(server, feature, gType, gName, gMember, start, end));
    });
  }

  ngOnDestroy() {
    this.activeSub?.unsubscribe();
  }

  onGridReady(event: GridReadyEvent) {
    this.gridApi.set(event.api);
  }

  initProcess(
    server: string,
    feature: string,
    gType: string,
    gName: string,
    gMember: string,
    start: string,
    end: string,
  ) {
    this.activeSub?.unsubscribe();
    this.rowData.set([]);
    if (!server || !feature) return;

    this.loading.set(true);
    const sql = `call esms_m.r_license_group_member_date('${this.gbl.esc(server)}','${this.gbl.esc(feature)}','${this.gbl.esc(gType)}','${this.gbl.esc(gName)}','${this.gbl.esc(gMember)}','${this.gbl.esc(start)}','${this.gbl.esc(end)}');`;

    this.activeSub = this.api.httpPost('post_view_call', { sql }).subscribe({
      next: (res: any) => {
        if (res['status'] !== 'PASS') {
          this.rowData.set([]);
          this.loading.set(false);
          return;
        }
        const rows = res.message;
        rows.forEach((r: any) => {
          r.qty_b = Number(r?.qty_b) || 0;
        });
        this.rowData.set(rows);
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
