import { Injectable, InjectionToken, computed, inject, signal, NgZone } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import * as CryptoJS from 'crypto-js';
import { injectChangeDetectorRef } from 'node_modules/@angular/core/types/_discovery-chunk';

export const TAB_ID = new InjectionToken<number>('TAB_ID');

export interface Tab {
  Id: number;
  MenuName: string;
  subMenuName: string;
  MenuIcon: string;
  software?: string;
  server?: string;
  feature?: string;
  scope?: 'organization' | 'division' | 'department' | 'group' | 'Access' | 'Denied';
  division?: string;
  department?: string;
  groupType?: string;
  groupName?: string;
}

export interface TabFilterService {
  viewMode: string;
  searchText: string;
  range: string;
  option: string;
  feature: string;
  serverActive: boolean;
  serverInactive: boolean;
  notExpired: boolean;
  bandUnder60: boolean;
  band60to80: boolean;
  bandOver80: boolean;
  workingDays: boolean;
  active: boolean;
  inactive: boolean;
  groupActive: boolean;
  groupInactive: boolean;
  rowCount: number;
}

export const DEFAULT_TAB_FILTER_STATE: TabFilterService = {
  viewMode: 'list',
  searchText: '',
  range: 'YTD',
  option: 'dp',
  feature: 'All',
  serverActive: true,
  serverInactive: false,
  notExpired: false,
  bandUnder60: true,
  band60to80: true,
  bandOver80: true,
  workingDays: true,
  active: true,
  inactive: true,
  groupActive: true,
  groupInactive: true,
  rowCount: 0,
};

@Injectable({ providedIn: 'root' })
export class Gblfunction {
  public http = inject(HttpClient);
  public api = inject(ApiService);

  public Email_ID = signal<string>('');
  public isUserValid = signal<boolean>(false);
  public isAccessValid = signal<boolean>(false);
  public DaysLeft = signal<number>(0);

  public encryptSecretKey: string = 'cGFzcyQxMjM0';
  public CompanyLogo = signal<string>('/assets/images/esec.png');

  public readMenuJson = signal<string[]>([]);
  public readSettingsJson = signal<string[]>([]);
  public currenttab = signal<Tab | null>(null);
  public tabarr = signal<Tab[]>([]);
  public readMenuData_DB = signal<any>([]);
  public swSummaryFileData = signal<any>(null);
  public readPreference = signal<any[]>([]);
  public settings = computed(() => {
    const map: any = {};
    for (const item of (this.readSettingsJson() as any[]) || []) {
      if (item?._DESC) {
        map[item._DESC] = item._VALUE;
      }
    }
    return map;
  });

  public chartAnimation = computed<boolean>(() => {
    const raw = this.settings()['CHART_ANIMATION'];
    if (raw === undefined || raw === null || raw === '') return false;
    return String(raw).trim().toLowerCase() === 'true';
  });

  public selectedMenu = signal<string>('');
  public currentTabKey = computed(() => {
    const tab = this.currenttab();
    return tab ? `${tab.MenuName}_${tab.subMenuName}` : '';
  });

  public showHeaderContext = signal<boolean>(false);

  public showStatusBar = signal<boolean>(true);
  public showTimer = signal<boolean>(false);
  public showParameter = signal<boolean>(false);

  public isExpand = signal<boolean>(true);

  public showError = signal<string>('');
  public darkMode = signal<boolean>(
    typeof localStorage !== 'undefined' && localStorage.getItem('theme') === 'dark',
  );

  constructor() {
    if (typeof document !== 'undefined' && this.darkMode()) {
      document.body.classList.add('dark-mode');
    }
  }

  public toggleDarkMode() {
    const next = !this.darkMode();
    this.darkMode.set(next);
    if (typeof document !== 'undefined') {
      document.body.classList.toggle('dark-mode', next);
    }
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem('theme', next ? 'dark' : 'light');
    }
  }

  public tabStates = signal<Map<number | string, TabFilterService>>(new Map());
  public subTabByTab = signal<Map<number, string>>(new Map());
  public tabFilters = signal<Map<number, string>>(new Map());

  private stateKey(tabId?: number, subKey?: string): number | string | undefined {
    const id = tabId ?? this.currenttab()?.Id;
    if (id === undefined || id === null) return undefined;
    const sub = subKey ?? this.subTabByTab().get(id);
    return sub ? `${id}:${sub}` : id;
  }

  public setSubTab(tabId: number | undefined, subKey: string) {
    const id = tabId ?? this.currenttab()?.Id;
    if (id === undefined || id === null) return;
    this.subTabByTab.update((map) => {
      if (map.get(id) === subKey) return map;
      const next = new Map(map);
      if (subKey) next.set(id, subKey);
      else next.delete(id);
      return next;
    });
  }

  public activeTabState = computed<TabFilterService>(() => {
    const key = this.stateKey();
    if (key === undefined) return DEFAULT_TAB_FILTER_STATE;
    return this.tabStates().get(key) || DEFAULT_TAB_FILTER_STATE;
  });

  public getTabState(tabId?: number, subKey?: string): TabFilterService {
    const key = this.stateKey(tabId, subKey);
    if (key === undefined) {
      return this.activeTabState();
    }
    return this.tabStates().get(key) || DEFAULT_TAB_FILTER_STATE;
  }

  public updateTabFilter<K extends keyof TabFilterService>(
    tabId: number | undefined,
    key: K,
    value: TabFilterService[K],
  ) {
    const targetKey = this.stateKey(tabId);
    if (targetKey === undefined) return;

    this.tabStates.update((map) => {
      const existing = map.get(targetKey);
      const currentState = existing || { ...DEFAULT_TAB_FILTER_STATE };
      if (existing && currentState[key] === value) {
        return map;
      }
      const nextMap = new Map(map);
      nextMap.set(targetKey, {
        ...currentState,
        [key]: value,
      });
      return nextMap;
    });
  }

  public updateActiveFilter<K extends keyof TabFilterService>(key: K, value: TabFilterService[K]) {
    this.updateTabFilter(this.currenttab()?.Id, key, value);
  }

  public resetTabFilter(tabId?: number) {
    const id = tabId ?? this.currenttab()?.Id;
    if (id === undefined || id === null) return;
    const prefix = `${id}:`;
    this.tabStates.update((map) => {
      const nextMap = new Map(map);
      nextMap.delete(id);
      for (const k of nextMap.keys()) {
        if (typeof k === 'string' && k.startsWith(prefix)) {
          nextMap.delete(k);
        }
      }
      return nextMap;
    });
    this.setSubTab(id, '');
  }

  public software = signal<string>('');
  public server = signal<string>('');
  public feature = signal<string>('');
  public activeSoftware = computed(() => this.currenttab()?.software || this.software() || '');
  public activeServer = computed(() => this.currenttab()?.server || this.server() || '');
  public activeFeature = computed(() => this.currenttab()?.feature || this.feature() || '');
  public selectedCoFilter = signal<string>('Summary');

  public statusStartTime = signal<string>('10:00');
  public statusEndTime = signal<string>('17:00');
  public statusStartDate = signal<string>('2021-01-01');
  public statusEndDate = signal<string>(new Date().toISOString().split('T')[0]);
  public statusSelectedOption = signal<string>('YTD');
  public statusReload = signal<boolean>(false);

  public cpuHoursPerDay = signal<string>('24');
  public usagePerDay = signal<number>(10);
  public usagePerDayHours = signal<string>('10');
  public usagePerDayMinutes = signal<string>('00');
  public percentile = signal<number>(50);
  public longDuration = signal<string>('8');

  public setUsagePerDayTime(hoursRaw: string, minutesRaw: string, normalize = false) {
    const hDigits = String(hoursRaw ?? '')
      .replace(/\D/g, '')
      .slice(0, 2);
    const mDigits = String(minutesRaw ?? '')
      .replace(/\D/g, '')
      .slice(0, 2);
    const hNum = Math.min(24, Math.max(0, Number(hDigits || (normalize ? 10 : 0))));
    const mNum = Math.min(59, Math.max(0, Number(mDigits || 0)));

    this.usagePerDayHours.set(normalize ? String(hNum).padStart(2, '0') : hDigits);
    this.usagePerDayMinutes.set(normalize ? String(mNum).padStart(2, '0') : mDigits);

    const decimalHours = hNum + mNum / 60;
    this.usagePerDay.set(Number(decimalHours.toFixed(2)));
  }

  private ngZone = inject(NgZone);
  public isDragging = signal<boolean>(false);
  public startX = signal<number>(0);
  public startY = signal<number>(0);
  public activeElement: HTMLElement | null = null;
  public zIndex = signal<number>(10);

  private onDragMove = (e: MouseEvent) => this.mouseMove(e);
  private onDragEnd = () => this.ngZone.run(() => this.mouseUp());

  mouseDown(event: MouseEvent) {
    const div = event.target as HTMLElement;
    if (div.closest('.floating-contents')) return;
    if (div.closest('.tab-box')) console.log(div);

    this.isDragging.set(true);
    this.activeElement = event.currentTarget as HTMLElement;

    this.zIndex.set(this.zIndex() + 1);

    this.startX.set(event.clientX - this.activeElement.offsetLeft);
    this.startY.set(event.clientY - this.activeElement.offsetTop);
    event.stopPropagation();

    this.stopDragListeners();
    this.ngZone.runOutsideAngular(() => {
      window.addEventListener('mousemove', this.onDragMove);
      window.addEventListener('mouseup', this.onDragEnd);
    });
  }

  mouseMove(event: MouseEvent) {
    if (!this.isDragging() || !this.activeElement) return;

    this.activeElement.style.left = event.clientX - this.startX() + 'px';
    this.activeElement.style.top = event.clientY - this.startY() + 'px';
    this.activeElement.style.zIndex = this.zIndex().toString();
  }

  mouseUp(event?: Event) {
    this.stopDragListeners();
    this.isDragging.set(false);
    this.activeElement = null;
  }

  private stopDragListeners() {
    window.removeEventListener('mousemove', this.onDragMove);
    window.removeEventListener('mouseup', this.onDragEnd);
  }

  statusPercentFormatter(params: any): string {
    if (params.value === undefined || params.value === null || params.value === '') return '';
    const val = Number(params.value);
    if (isNaN(val)) return '';
    let dot = '🟢';
    if (val >= 80) dot = '🔴';
    else if (val >= 60) dot = '🟡';
    return `${dot} ${val.toFixed(1)}`;
  }

  getStatusBarStartDate(date: Date) {
    const prevStart = new Date(date.getFullYear(), date.getMonth() - 1, 1);
    return this.formatDate(prevStart);
  }

  getStatusBarEndDate(date: Date) {}

  public formatDate(d: Date) {
    const dd = d.getDate().toString().padStart(2, '0');
    const mm = d.getMonth().toString().padStart(2, '0');
    return `${dd}-${mm}-${d.getFullYear()} ;`;
  }

  public fmtDate(iso: string): string {
    const [y, m, d] = (iso || '').split('-');
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const mi = Number(m) - 1;
    return y && d && mi >= 0 && mi < 12 ? `${d}-${months[mi]}-${y}` : iso;
  }

  dateComparator = (a: string, b: string) => {
    if (!a) return -1;
    if (!b) return 1;
    return this.gblCustomNewDate(a).getTime() - this.gblCustomNewDate(b).getTime();
  };

  gblCustomNewDate(...args: any[]) {
    if (
      args.length === 1 &&
      typeof args[0] === 'string' &&
      /^\d{4}[-\/]\d{2}[-\/]\d{2}$/.test(args[0])
    ) {
      const [y, m, d] = args[0].split(/[-\/]/).map(Number);
      return new Date(y, m - 1, d);
    }

    switch (args.length) {
      case 0:
        return new Date();
      case 1:
        if (typeof args[0] === 'string' && /^\d{4}$/.test(args[0])) {
          return new Date(Number(args[0]), 0, 1);
        } else {
          return new Date(args[0]);
        }
      case 2:
        return new Date(args[0], args[1]);
      case 3:
        return new Date(args[0], args[1], args[2]);
      case 4:
        return new Date(args[0], args[1], args[2], args[3]);
      case 5:
        return new Date(args[0], args[1], args[2], args[3], args[4]);
      case 6:
        return new Date(args[0], args[1], args[2], args[3], args[4], args[5]);
      default:
        return new Date(args[0], args[1], args[2], args[3], args[4], args[5], args[6]);
    }
  }

  numberWithCommas(x : any) {
    if (x != null)
      return x.toLocaleString("en-US", { maximumFractionDigits: 6 });
  }

  getDateFilterParams() {
    var obj = {
      treeList: true,
      treeListPathGetter: (value: any) => {
        if (!value) return ["(Blanks)"];
        const date = this.gblCustomNewDate(value);

        const year = date.getFullYear().toString();
        const month = date.toLocaleString("default", { month: "short" });
        const day = date.getDate().toString().padStart(2, "0");

        return [year, month, day];
      },
    };
    return obj;
  }

  valueFormat(val: any) {
    if (val === '') return val;
    let value = Number(val);
    if (isNaN(value)) {
      return val;
    }
    var thousand = 1000;
    var million = 1000000;
    var billion = 1000000000;
    var trillion = 1000000000000;
    let lclVal;
    if (value >= thousand && value <= 1000000) {
      lclVal = (value / thousand).toFixed(3) + ' K';
      return lclVal;
    } else if (value >= million && value <= billion) {
      lclVal = (value / million).toFixed(3) + ' M';
      return lclVal;
    } else if (value >= billion && value <= trillion) {
      lclVal = (value / billion).toFixed(3) + ' B';
      return lclVal;
    } else if (value > trillion) {
      lclVal = (value / trillion).toFixed(3) + ' T';
      return lclVal;
    } else {
      let isDecimal = this.isDecimal(value);
      if (isDecimal) {
        let decimal_part = value.toString().split('.')[1];
        decimal_part?.length > 4 ? (lclVal = value.toFixed(4)) : (lclVal = value);
      } else {
        lclVal = value;
      }
      return lclVal;
    }
  }

  isDecimal(n: number) {
    return typeof n === 'number' && !Number.isInteger(n);
  }

  /** Filter grid rows by server status, expiry, utilization band (<60, 60-80, >=80), and search text. */
  filterGridRows(rows: any[], state: TabFilterService): any[] {
    if (!rows.length) return rows;
    const {
      searchText,
      active,
      inactive,
      groupActive,
      groupInactive,
      notExpired,
      bandUnder60: g,
      band60to80: o,
      bandOver80: r,
      workingDays,
      option,
    } = state;
    let out = rows;

    if (
      workingDays &&
      ('li_holi' in out[0] || 'holi_date' in out[0] || 'holi' in out[0])
    ) {
      out = out.filter(
        (row) =>
          String(row.li_holi ?? row.holi_date ?? row.holi ?? '').trim().toLowerCase() !== 'y',
      );
    }

    if (out.length && 'status' in out[0] && !(active && inactive)) {
      out = out.filter((row) => {
        const s = String(row.status ?? '').toLowerCase();
        return (
          (active && (s === 'installed' || s === 'active')) ||
          (inactive && (s === 'uninstalled' || s === 'inactive'))
        );
      });
    }

    if (out.length && 'l_flag' in out[0] && !(groupActive && groupInactive)) {
      out = out.filter((row) => {
        const f = String(row.l_flag ?? '').trim().toLowerCase();
        const isInact = f === 'y' || f === 'inactive';
        const isAct = !isInact;
        return (groupActive && isAct) || (groupInactive && isInact);
      });
    }

    if (out.length && notExpired && 'expiry' in out[0]) {
      const todayStart = new Date();
      todayStart.setHours(0, 0, 0, 0);
      out = out.filter((row) => {
        const exp = String(row.expiry ?? '').trim();
        if (!exp || exp.toLowerCase().includes('expired')) return false;
        const parsed = Date.parse(exp);
        return Number.isNaN(parsed) || parsed >= todayStart.getTime();
      });
    }

    const key = `p_${option}`;
    if (out.length && key in out[0] && !(g && o && r)) {
      out = out.filter((row) => {
        const val = Number(row[key] ?? 0);
        return (g && val < 60) || (o && val >= 60 && val < 80) || (r && val >= 80);
      });
    }

    const search = searchText?.trim().toLowerCase();
    if (!search) return out;
    return out.filter((item) =>
      Object.values(item).some(
        (val) => val !== null && val !== undefined && String(val).toLowerCase().includes(search),
      ),
    );
  }

  // convertDate(inputFormat) {
  //   function pad(s) {
  //     return s < 10 ? "0" + s : s;
  //   }
  //   var d = this.gblCustomNewDate(inputFormat);
  //   var months = [
  //     "Jan",
  //     "Feb",
  //     "Mar",
  //     "Apr",
  //     "May",
  //     "Jun",
  //     "Jul",
  //     "Aug",
  //     "Sep",
  //     "Oct",
  //     "Nov",
  //     "Dec",
  //   ];
  //   return [pad(d.getDate()), months[d.getMonth()], d.getFullYear()].join("-");
  // }

  // getCurrentDateTime() {
  //   const now = this.gblCustomNewDate();
  //   const year = now.getFullYear();
  //   const month = this.padZero(now.getMonth() + 1);
  //   const day = this.padZero(now.getDate());
  //   const hours = this.padZero(now.getHours());
  //   const minutes = this.padZero(now.getMinutes());
  //   const seconds = this.padZero(now.getSeconds());

  //   return {
  //     iDate: `${year}-${month}-${day}`,
  //     iTime: `${hours}:${minutes}:${seconds}`,
  //   };
  // }

  keydecrypt(key: string) {
    return CryptoJS.enc.Base64.parse(key).toString(CryptoJS.enc.Utf8);
  }

  encryptData(data: any) {
    try {
      return CryptoJS.AES.encrypt(
        JSON.stringify(data),
        this.keydecrypt(this.encryptSecretKey),
      ).toString();
    } catch (e) {
      return null;
    }
  }

  private readonly noCacheHeaders = new HttpHeaders({
    'Cache-Control': 'no-cache, no-store, must-revalidate',
    Pragma: 'no-cache',
    Expires: '0',
  });

  getJson(path: string): Observable<any> {
    return this.http.get(path, { headers: this.noCacheHeaders });
  }

  handleHttpError(context: string, error: any, showAlert = true): string {
    let msg = '';
    if (error?.status === 0 || error?.status === 404) {
      msg = `❌ File Not Found or Server Unreachable (${context}).`;
    } else if (error?.status === 200) {
      msg = `⚠️ Invalid JSON Syntax in '${context}'.`;
    } else {
      msg =
        error?.error?.message ||
        error?.message ||
        `🚨 Unexpected error in '${context}' (Status: ${error?.status ?? 'Unknown'}).`;
    }
    this.showError.set(msg);
    if (showAlert) alert(msg);
    return msg;
  }

  decryptData(data: any) {
    try {
      const bytes = CryptoJS.AES.decrypt(data, this.keydecrypt(this.encryptSecretKey));
      if (bytes.toString()) {
        return JSON.parse(bytes.toString(CryptoJS.enc.Utf8));
      }
      return data;
    } catch (e) {
      return null;
    }
  }

  esc(val: unknown): string {
    return String(val ?? '').replace(/'/g, "''");
  }

  sp(proc: string, ...params: unknown[]) {
    return { sql: `call esms_m.${proc}(${params.map((p) => `'${this.esc(p)}'`).join(',')})` };
  }

  openCoFilterReport(
    software: string,
    server: string,
    feature: string,
    context?: Partial<Pick<Tab, 'scope' | 'division' | 'department' | 'groupType' | 'groupName'>>,
  ) {
    this.software.set(software);
    this.server.set(server);
    this.feature.set(feature);

    const subItem = this.selectedCoFilter() || 'Summary';
    const newTab: Tab = {
      Id: Date.now(),
      MenuName: 'LicenseOrganization',
      subMenuName: subItem,
      MenuIcon: 'assets/images/list-images/sub_organization.png',
      software,
      server,
      feature,
      scope: context?.scope ?? 'organization',
      division: context?.division,
      department: context?.department,
      groupType: context?.groupType,
      groupName: context?.groupName,
    };
    this.tabarr.update((data) => [newTab, ...data]);
    this.currenttab.set(newTab);
    this.selectedCoFilter.set('Summary');
  }

  cleanUser(val: string): string {
    const raw = (val || '').trim();
    if (raw.includes('\\')) {
      return raw.split('\\')[1];
    }
    return raw;
  }
}
