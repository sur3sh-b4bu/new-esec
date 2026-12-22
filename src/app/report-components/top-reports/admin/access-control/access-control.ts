import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  effect,
  inject,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { ColDef, ColGroupDef } from 'ag-grid-community';
import { AgGridAngular } from 'ag-grid-angular';
import { ApiService } from '@app/core/service/api.service';
import { Gblfunction, TAB_ID } from '@app/core/service/gblfunction.service';
import { FilterBar } from '@app/shared/filter-bar/filter-bar';
import { Dictionary } from '@app/core/service/dictionary.service';

export type AccessTab = 'userCreation' | 'reportAccess' | 'myReport';
export type ReportAccessTab = 'menuAccess' | 'userAccess' | 'columnAccess';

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
  public dict = inject(Dictionary);
  private readonly tabId = inject(TAB_ID, { optional: true }) ?? this.gbl.currenttab()?.Id;
  private readonly cache = new Map<string, any[]>();
  private readonly matrixBody = viewChild<ElementRef<HTMLElement>>('matrixBody');
  private readonly pieContainer = viewChild<ElementRef<HTMLElement>>('pieContainer');
  private resizeObserver?: ResizeObserver;
  private pieContainerHeight = signal<number>(0);

  public matrixLeftWidth = signal<number>(455);
  public isMatrixGridCollapsed = signal<boolean>(false);
  public userPopupGroup = signal<string | null>(null);
  public userPopupSearch = signal<string>('');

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

  public activeTab = signal<AccessTab>('userCreation');
  public reportAccessTab = signal<ReportAccessTab>('menuAccess');
  public workingDays = signal<boolean>(false);
  public rowData = signal<any[]>([]);
  public loading = signal<boolean>(false);

  private readonly tabInfo = computed(
    () => this.gbl.tabarr().find((t) => t.Id === this.tabId) ?? this.gbl.currenttab(),
  );
  public readonly software = computed(() => this.tabInfo()?.software || this.gbl.software() || '');
  public readonly server = computed(() => this.tabInfo()?.server || this.gbl.server() || '');
  public readonly feature = computed(() => this.tabInfo()?.feature || this.gbl.feature() || '');

  public readonly activeTabLabel = computed(
    () => this.mainTabs.find((t) => t.id === this.activeTab())?.label ?? 'userCreation',
  );

  public readonly breadcrumb = computed(() =>
    [
      `Usage [${this.activeTabLabel()}]`,
      this.software(),
      this.server(),
      this.feature(),
      `${this.gbl.statusStartDate()} To ${this.gbl.statusEndDate()}`,
    ]
      .filter(Boolean)
      .join(', '),
  );

  public readonly filteredRows = computed(() => {
    const rows = this.rowData();
    if (this.activeTab() === 'userCreation' || !this.workingDays()) return rows;
    return rows.filter((r) => String(r?.holi ?? r?.holi_date ?? '').toUpperCase() !== 'Y');
  });

  public readonly usageColDefs = computed<ColDef[]>(() => {
    return [
      {
        headerName: this.dict.HEADER_SERIALNO,
        valueGetter: 'node.rowIndex + 1',
        width: 65,
        pinned: 'left',
        filter: false,
      },
      {
        field: 'asset_info',
        headerName: this.dict.HEADER_ASSET_INFO,
        width: 150,
        filter: 'agSetColumnFilter',
      },
      {
        groupId: 'user',
        headerName: this.dict.HEADER_USER,
        children: [
          {
            field: 'user_id',
            headerName: this.dict.HEADER_USERID,
            width: 150,
            filter: 'agNumberColumnFilter',
          },
          {
            field: 'user_name',
            headerName: this.dict.HEADER_USERNAME,
            width: 200,
            filter: 'agSetColumnFilter',
          },
          {
            field: 'region',
            headerName: this.gbl.settings()?.['LBL_REGION'] || 'Region',
            width: 150,
            filter: 'agSetColumnFilter',
          },
          {
            field: 'country',
            headerName: this.gbl.settings()?.['LBL_COUNTRY'] || 'Country',
            width: 150,
            filter: 'agSetColumnFilter',
          },
          {
            field: 'divn',
            headerName: this.gbl.settings()?.['LBL_DIVISION'] || 'Division',
            width: 150,
            filter: 'agSetColumnFilter',
          },
          {
            field: 'dept',
            headerName: this.gbl.settings()?.['LBL_DEPARTMENT'] || 'Department',
            width: 150,
            filter: 'agSetColumnFilter',
          },

          {
            field: 'section',
            headerName: this.gbl.settings()?.['LBL_SECTION'] || 'Section',
            width: 150,
            filter: 'agSetColumnFilter',
          },
          {
            field: 'rpt_id',
            headerName: this.dict.HEADER_REPORTING_ID,
            width: 150,
            filter: 'agNumberColumnFilter',
          },
          {
            field: 'city',
            headerName: this.gbl.settings()?.['LBL_CITY'] || 'City',
            width: 150,
            filter: 'agSetColumnFilter',
          },
          {
            field: 'state',
            headerName: this.gbl.settings()?.['LBL_STATE'] || 'State',
            width: 150,
            filter: 'agSetColumnFilter',
          },
          {
            field: 'bldg',
            headerName: this.gbl.settings()?.['LBL_BUILDING'] || 'Building',
            width: 150,
            filter: 'agSetColumnFilter',
          },
        ],
      },
      {
        field: 'clus',
        headerName: this.dict.HEADER_CLUSTER,
        width: 95,
        filter: 'agSetColumnFilter',
      },
      {
        headerName: this.dict.HEADER_GROUP,
        children: [
          {
            field: 'g_type',
            headerName: this.dict.HEADER_GROUPTYPE,
            width: 90,
          },
          {
            field: 'g_name',
            headerName: this.dict.HEADER_GROUPNAME,
            width: 96,
          },
        ],
      },
      {
        field: 'ver',
        headerName: this.dict.HEADER_VERSION,
        width: 67,
      },
      {
        field: 'lic_type',
        headerName: this.dict.HEADER_LICENSE_TYPE,
        width: 90,
      },
      {
        field: 'wksn',
        headerName: this.dict.HEADER_COMPUTER,
        width: 101,
      },
      ...(this.activeTab() != 'userCreation'
        ? [
            {
              field: 'date',
              headerName: this.dict.HEADER_DATE,
              width: 101,
            },
            {
              field: 'holi_date',
              headerName: this.dict.HEADER_HOLIDAY,
              width: 101,
            },
          ]
        : []),
      ...(this.activeTab() == 'myReport'
        ? [
            {
              headerName: this.dict.HEADER_TIME,
              children: [
                {
                  field: 'i_time',
                  headerName: this.dict.HEADER_IN,
                  width: 101,
                },
                {
                  field: 'o_time',
                  headerName: this.dict.HEADER_OUT,
                  width: 101,
                },
              ],
            },
            {
              headerName: this.dict.HEADER_START,
              children: [
                {
                  field: 's_date',
                  headerName: this.dict.HEADER_DATE,
                  width: 101,
                },
                {
                  field: 's_time',
                  headerName: this.dict.HEADER_TIME,
                  width: 101,
                },
              ],
            },
            {
              field: 'qty_u',
              headerName: this.dict.HEADER_USED,
              width: 101,
            },
            {
              field: 'qty_b',
              headerName: this.dict.HEADER_BORROW,
              width: 101,
            },
          ]
        : []),
      {
        headerName: `${this.dict.HEADER_HOURS} - ${this.gbl.usagePerDay()} Hrs`,
        children: [
          {
            field: 'du',
            headerName: this.dict.HEADER_TOTAL,
            width: 90,
            filter: 'agNumberColumnFilter',
          },
          {
            field: 'du_q',
            headerName: this.dict.HEADER_PERCENTAGE,
            width: 70,
            filter: 'agNumberColumnFilter',
            valueGetter: (params: any) => {
              const du = params.data?.du;
              const countDays = params.data?.count_days || 1;
              const usagePerDay = this.gbl.usagePerDay();

              if (du == null || !countDays || !usagePerDay) {
                return null;
              }
              return (du / (countDays * usagePerDay)) * 100;
            },
            valueFormatter: this.gbl.statusPercentFormatter.bind(this.gbl),
          },
          {
            field: 'dw',
            headerName: this.dict.HEADER_WORK,
            width: 90,
            filter: 'agNumberColumnFilter',
          },
          {
            field: 'dw_q',
            headerName: this.dict.HEADER_PERCENTAGE,
            width: 70,
            filter: 'agNumberColumnFilter',
            valueGetter: (params: any) => {
              const dw = params.data?.dw;
              const countDays = params.data?.count_days || 1;
              const usagePerDay = this.gbl.usagePerDay();

              if (dw == null || !countDays || !usagePerDay) {
                return null;
              }
              return (dw / (countDays * usagePerDay)) * 100;
            },
            valueFormatter: this.gbl.statusPercentFormatter.bind(this.gbl),
          },
        ],
      },
      {
        headerName: this.dict.HEADER_LICENSE_HOURS,
        children: [
          {
            field: 'du',
            headerName: this.dict.HEADER_TOTAL,
            width: 91,
            filter: 'agNumberColumnFilter',
          },
          {
            field: 'dw',
            headerName: this.dict.HEADER_WORK,
            width: 106,
            filter: 'agNumberColumnFilter',
          },
        ],
      },
      ...(this.activeTab() === 'userCreation'
        ? [
            {
              headerName: this.dict.HEADER_COUNT,
              children: [
                {
                  field: 'count_days',
                  headerName: this.dict.HEADER_DAYS,
                  width: 90,
                  filter: 'agNumberColumnFilter',
                },
                {
                  field: 'session',
                  headerName: this.dict.HEADER_SESS_NAME,
                  width: 76,
                  filter: 'agNumberColumnFilter',
                },
              ],
            },
            {
              field: 'a_date',
              headerName: this.dict.HEADER_A_DATE,
              width: 123,
              filter: 'agSetColumnFilter',
              comparator: (a: any, b: any) => {
                if (!a) return -1;
                if (!b) return 1;
                return (
                  this.gbl.gblCustomNewDate(a).getTime() - this.gbl.gblCustomNewDate(b).getTime()
                );
              },
            },
          ]
        : []),
    ];
  });

  constructor() {
    effect(() => {
      const tab = this.activeTab();
      const server = this.gbl.esc(this.server());
      const feature = this.gbl.esc(this.feature());
      const start = this.gbl.esc(this.gbl.statusStartDate());
      const end = this.gbl.esc(this.gbl.statusEndDate());
      const isWorking = tab === 'userCreation' ? (this.workingDays() ? 'N' : 'Y') : '';

      untracked(() => this.loadUsageTab(tab, server, feature, start, end, isWorking));
    });

    effect(() => {
      const el = this.pieContainer()?.nativeElement;
      if (!el || typeof ResizeObserver === 'undefined') return;
      this.resizeObserver?.disconnect();
      this.resizeObserver = new ResizeObserver(() => {
        if (el.clientHeight > 0) this.pieContainerHeight.set(el.clientHeight);
      });
      this.resizeObserver.observe(el);
    });
  }

  ngOnDestroy() {
    this.resizeObserver?.disconnect();
  }

  toggleMatrixGrid() {
    this.isMatrixGridCollapsed.update((v) => !v);
  }

  onUserCellClicked(params: any) {
    const groupName = params?.data?.name;
    if (!groupName) return;
    this.userPopupSearch.set('');
    this.userPopupGroup.set(groupName);
  }

  closeUserPopup() {
    this.userPopupGroup.set(null);
    this.userPopupSearch.set('');
  }

  public readonly userPopupRows = computed(() => {
    const target = this.userPopupGroup();
    if (!target) return [];
    return this.rowData().filter(
      (r) => (String(r?.division ?? '').trim() || 'Not Available').toUpperCase() === target.toUpperCase(),
    );
  });

  startResize(event: MouseEvent) {
    event.preventDefault();
    const container = this.matrixBody()?.nativeElement;
    if (!container) return;
    const startX = event.clientX;
    const startWidth = this.isMatrixGridCollapsed() ? 0 : this.matrixLeftWidth();
    const maxWidth = Math.max(240, container.clientWidth - 280);

    const onMove = (e: MouseEvent) => {
      const next = Math.min(maxWidth, Math.max(220, startWidth + (e.clientX - startX)));
      this.isMatrixGridCollapsed.set(false);
      this.matrixLeftWidth.set(next);
    };
    const onUp = () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  }

  private getUsageSql(
    tab: AccessTab,
    server: string,
    feature: string,
    start: string,
    end: string,
    isWorking: string,
  ): string {
    if (tab === 'reportAccess') {
      return `call esms_m.r_organization_usage_1('${server}','${feature}','${start}','${end}')`;
    }
    if (tab === 'myReport') {
      return `call esms_m.r_organization_usage_2('${server}','${feature}','${start}','${end}')`;
    }
    return `call esms_m.r_organization_usage('${server}','${feature}','${start}','${end}','${isWorking}')`;
  }

  private loadUsageTab(
    tab: AccessTab,
    server: string,
    feature: string,
    start: string,
    end: string,
    isWorking: string,
  ) {
    const sql = this.getUsageSql(tab, server, feature, start, end, isWorking);
    const cached = this.cache.get(sql);
    if (cached) {
      this.rowData.set(cached);
      return;
    }

    this.loading.set(true);
    this.api.httpPost('post_view_call', { sql }).subscribe({
      next: (res: any) => {
        const rows = res.message;
        this.cache.set(sql, rows);
        this.rowData.set(rows);
        this.loading.set(false);
      },
      error: (err) => {
        console.error('API failed:', err);
        this.rowData.set([]);
        this.loading.set(false);
      },
    });
  }
}
