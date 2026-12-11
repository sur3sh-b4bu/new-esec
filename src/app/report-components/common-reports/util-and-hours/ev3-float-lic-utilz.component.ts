// import {
//   Component,
//   ElementRef,
//   HostListener,
//   Input,
//   TemplateRef,
//   ViewChild,
// } from "@angular/core";
// import { MatDialog } from "@angular/material/dialog";
// import { ApiService } from "../../../api/api.service";
// import { TabactionService } from "../../../api/tabaction.service";
// import { dictionary } from "../../../dictionary";
// import { gblFunctions } from "../../../gblfunction";
// import { labeldictionary } from "../../../commonLabels";

// import {
//   ColDef,
//   GridReadyEvent,
//   GetContextMenuItemsParams,
//   MenuItemDef,
//   StatusPanelDef,
// } from "ag-grid-enterprise"; // Column Definitions Interface
// import { ColGroupDef, GridApi, SideBarDef } from "ag-grid-enterprise";

// import { dictionary_ag } from "../../../dictionary-ag";
// import { FormBuilder } from "@angular/forms";
// import { TabService } from "src/app/tab.service";

// @Component({
//   selector: "app-ev3-float-lic-utilz",
//   templateUrl: "./ev3-float-lic-utilz.component.html",
//   styleUrls: ["./ev3-float-lic-utilz.component.css"],
// })
// export class Ev3FloatLicUtilzComponent {
//   @Input() drpdowndata: any;
//   @Input() reportFrom: any;

//   public overlayLoadingTemplate =
//     '<div> <img alt="loading" src="../assets/icons/spinner.svg" style="width:100px;height:100px;"/> </div>';
//   public overlayNoRowsTemplate = "<span> </span>";

//   //  STATUS BAR SETTINGS ( BOTTOM )
//   public statusBar: {
//     statusPanels: StatusPanelDef[];
//   } = {
//     statusPanels: [
//       { statusPanel: "agTotalAndFilteredRowCountComponent", align: "right" },
//     ],
//   };
//   // SIDE BAR SETTINGS  ( RIGHT SIDE)
//   public sideBar: SideBarDef | string | string[] | boolean | null = {
//     toolPanels: [
//       {
//         id: "columns",
//         labelDefault: "Columns",
//         labelKey: "columns",
//         iconKey: "columns",
//         toolPanel: "agColumnsToolPanel",
//         toolPanelParams: {
//           suppressRowGroups: true,
//           suppressValues: true,
//           suppressPivots: false,
//           suppressPivotMode: true,
//           suppressColumnFilter: false,
//           suppressColumnSelectAll: false,
//           suppressColumnExpandAll: false,
//         },
//         minWidth: 225,
//         width: 225,
//         maxWidth: 225,
//       },
//       {
//         id: "filters",
//         labelDefault: "Filters",
//         labelKey: "filters",
//         iconKey: "filter",
//         toolPanel: "agFiltersToolPanel",
//         minWidth: 180,
//         maxWidth: 400,
//         width: 250,
//       },
//     ],
//     position: "right",
//     // defaultToolPanel: 'filters',
//   };
//   // public screenHeight: any = "0px";
//   public data = this.api.SPArgs.getValue();

//   public reducedData: any = this.data.hasOwnProperty("reduceddata")
//     ? this.data.reduceddata
//     : "";
//   public selectedRadio: any = this.data.hasOwnProperty("radioval")
//     ? this.data.radioval
//     : "";
//   public lastIssued: any;
//   @ViewChild("grid", { static: true })
//   public dbResult: any[] = [];
//   public chartDBResult: any[] = [];
//   public labelArgsNOR: number;
//   public availableHrs: any;
//   public visibilityCls: any = "DisplayFlex";

//   chart;
//   chartCallback;
//   chartOptions: any = {
//     credits: {
//       enabled: false,
//     },
//     title: {
//       text: "",
//     },
//     chart: {
//       animation: false,
//       zoomType: "x",
//       panning: true,
//       panKey: "shift",
//       renderTo: "high-charts",
//       type: "line",
//     },
//   };

//   constructor(
//     public api: ApiService,
//     public gblFunctions: gblFunctions,
//     public dictionary: dictionary,
//     private Tabaction: TabactionService,
//     public elem: ElementRef,
//     public dialog: MatDialog,
//     public labeldictionary: labeldictionary,
//     public dictionary_ag: dictionary_ag,
//     private fb: FormBuilder,
//     public tabService: TabService,
//   ) {
//     const self = this;
//     // saving highchart reference
//     this.chartCallback = (chart) => {
//       self.chart = chart;
//     };
//   }

//   // public screenWidth: any;
//   public myToken: any = this.api.myToken + 1;
//   public reloadKey: string = "STOP";
//   public asOn: string = "";

//   public hrs_usage_FormGroup: any = this.fb.group({
//     frmCtrlhrs: ["24"],
//   });
//   public divndeptgrp_formGroup: any = this.fb.group({
//     frmCtrlsection: ["divn"],
//   });
//   public rangeSource: any = this.data.hasOwnProperty("rangeSource")
//     ? this.data.rangeSource
//     : this.data.rangesource;

//   public procSite: any = this.data.hasOwnProperty("site") ? this.data.site : "";
//   public procSoftware: any = this.data.software;
//   public procFeature: any = this.data.feature;
//   public procServer: any = this.data.server;
//   public procStardate: any = this.data.startdate;
//   public procEnddate: any = this.data.enddate;
//   public procLicense: any = this.data.license;
//   public procDivison: any = this.data.division;
//   public procDepartment: any = this.data.department;
//   public procGroupType: any = this.data.grouptype;
//   public procGroupName: any = this.data.groupname;
//   public wrkingHrsKey: any = this.data.key;
//   public workinghrs: any = this.gblFunctions.getLocalStorage("SP_REPORT_LHPD");
//   public procReportName: any = this.data.hasOwnProperty("procReportName")
//     ? this.data.procReportName
//     : this.data.reportonstart;
//   public reportName: any = this.data.hasOwnProperty("reportName")
//     ? this.data.reportName
//     : "";
//   public reportParent: any = this.data.hasOwnProperty("reportparent")
//     ? this.data.reportparent
//     : "";

//   public reportCallFrom: any = this.data.hasOwnProperty("reportFrom")
//     ? this.data.reportFrom
//     : "";
//   public procReportNameMonth: any;
//   public workingDayChecked: boolean = false;
//   public newcalcChecked: boolean = false;

//   public showDayChecked: boolean = false;
//   public wrkingDaysKey = this.data.hasOwnProperty("holidaykey")
//     ? this.data.holidaykey
//     : "Y";
//   public selectedMenu = "Month";
//   public workingHrsLbl: any = "24.00";
//   public usageStartTimeLabel: any = this.data.usageStartTimeLabel;
//   public usageEndTimeLabel: any = this.data.usageEndTimeLabel;
//   public workingTimeLbl: string = "00:00" + " to " + "24:00";
//   public toolBarTitlesPopup: string = "";
//   public toolBarTitlesTotal: any = "";
//   public masterData: any[] = [];
//   public rowDataPopup: any = [];
//   public colDefs: (ColDef | ColGroupDef)[] = [];
//   public colDefsPopup: (ColDef | ColGroupDef)[] = [];
//   public rowGroupPanelShow: "always" | "onlyWhenGrouping" | "never" = "always";
//   public distinctUserCount: number = 0;
//   public totalLicenseHrs: any = 0;
//   public totalUtilzedHrs: any = 0;
//   public utilzedHrsAvg: any = 0;
//   public utilzedHrsPercentage: any = 0;
//   public daysMonthConsidered: any = 0;
//   public workPeakPercentage: any = 0;
//   public dayPeakPercentage: any = 0;
//   public radioValue: string = "divn";

//   public labelArgs: any;

//   public showHideLabel: string = "Hide Label";
//   public showTopBottom: string = "Label Position Bottom";
//   public showlabelsOrientation: string = "Label Orientation Horizontal";

//   public show_label: boolean = true;
//   public interval: number = this.gblFunctions.chartInterval;
//   public initial_Categories: any = [];
//   public initial_bar_data: any = [];
//   public initial_line1_data: any = [];
//   public initial_line2_data: any = [];
//   public initial_line3_data: any = [];
//   public initial_line4_data: any = [];
//   public initial_line5_data: any = [];
//   public initial_line6_data: any = [];
//   public allowOverlap: boolean = false;
//   public avgUtilzHrs_per: any = 0;

//   @ViewChild("userPopup") userPopup: TemplateRef<any>;
//   public addDialog: any;

//   public defaultColDef: ColDef = {
//     filterParams: {
//       refreshValuesOnOpen: true,
//     },
//     minWidth: 20,
//     filter: "agSetColumnFilter",
//     menuTabs: ["filterMenuTab"],
//     headerClass: "ag-center-aligned-header",
//     suppressMovable: true,
//     lockPinned: true,
//   };

//   public gridApiLeft: GridApi<any>;
//   public gridApiPopup!: GridApi<any>;
//   public utilzHoursCalc: boolean = false;

//   //FOR REPORT TYPE 1
//   public dbAvl_hrs_W: any;
//   public boolRptTypeOne: boolean = false;
//   // ngOnChanges() {
//   //   if (this.source?.hasOwnProperty("key")) {
//   //     if (this.source?.key == "RPT_1_UTILZHRS") {
//   //       this.Rpt1UtilzHrs = this.source?.data;
//   //       this.wrkingHrsKey = this.source.hrsKey;
//   //       this.dbAvl_hrs_W = this.source.dbAvl_hrs_W;
//   //       this.rangeSource = this.source.rangesource;
//   //       this.usageStartTimeLabel = this.source.usageStartTimeLabel;
//   //       this.usageEndTimeLabel = this.source.usageEndTimeLabel;
//   //       this.procStardate = this.source.startdate;
//   //       this.procEnddate = this.source.enddate;

//   //       this.chart.reflow();
//   //       this.chart.zoomOut();
//   //       this.initToolbarLabels();
//   //       this.InitProcess();
//   //       this.InitProcess_chart();
//   //     }
//   //   }
//   // }
//   @ViewChild("dialContainer", { static: true }) dialContainerRef!: ElementRef;
//   resizeObserver?: ResizeObserver;
//   public utilzHours_per: boolean = false;

//   public radioFormRange: any = this.fb.group({
//     frmCtrlRange: ["Month"],
//   });

//   public tabs: any;
//   public show_share: boolean = true;
//   public componentName = "utilzHrs";
//   ngOnInit(): void {
//     this.api.myToken = this.myToken;
//     let urlShareId = this.api.REPORT_ROUTE.getValue();
//     if (urlShareId != null) {
//       this.show_share = false;
//     } else {
//       this.show_share = true;
//     }

//     this.utilzHoursCalc =
//       this.api.getESECData(
//         "UTILIZATION_AND_HOURS_ORGS_NEW_CALC",
//         this.api.ESECWebData.getValue(),
//       ) == "TRUE"
//         ? true
//         : false;
//     this.utilzHours_per =
//       this.api.getESECData(
//         "ORGS_UTILIZATION_AND_HOURS_AVG",
//         this.api.ESECWebData.getValue(),
//       ) == "TRUE"
//         ? true
//         : false;
//     if (this.procReportName == "MULTI_DASH_UTILZ_HOUR_DAY") {
//       this.workingDayChecked =
//         this.wrkingDaysKey.toLowerCase() == "y" ? false : true;
//     } // this.gblFunctions.valueFormat(this.data.latest_issued)

//     this.lastIssued = this.gblFunctions.valueFormat(this.data.latest_issued);
//     // this.screenHeight = this.gblFunctions.getScreenHeight() - 110 + 'px';
//     this.Tabaction.SPINNER_STATE.next(false);

//     if (this.reportFrom == "REPORT_TYPE_1") {
//       this.boolRptTypeOne = true;
//     }

//     this.resizeObserver = new ResizeObserver(() => {
//       if (this.chart) {
//         this.chart.reflow();
//       }
//     });

//     if (this.dialContainerRef?.nativeElement) {
//       //Start watching this DOM element (dialContainerRef.nativeElement) for size changes. If it changes, run the callback.. This tells the browser to monitor that specific HTML element.It gets added to a queue of "observed elements" inside the ResizeObserver engine.
//       this.resizeObserver.observe(this.dialContainerRef.nativeElement);
//     }
//   }
//   ngOnDestroy(): void {
//     this.resizeObserver?.disconnect(); //Stops observing, Cleans up memory
//   }

//   @ViewChild("utilhours_DM_toolBar", { static: true })
//   utilhours_DM_toolBar!: ElementRef;

//   public utilhours_DM_scroll: Boolean = false;
//   public utilhours_DM_LeftIcon: boolean = false;
//   public utilhours_DM_RightIcon: boolean = true;

//   @HostListener("window:resize", ["$event"])
//   onResize(event: any) {
//     let result_utilhours_DM = this.gblFunctions.getToolBarStatus(
//       this.utilhours_DM_toolBar,
//     );
//     if (result_utilhours_DM.id == this.utilhours_DM_toolBar) {
//       this.utilhours_DM_scroll = result_utilhours_DM.scrollIcon;
//     }
//     if (this.utilhours_DM_scroll) {
//       this.utilhours_DM_LeftIcon = false;
//       this.utilhours_DM_RightIcon = true;
//     }
//   }

//   utilhours_DM_previousClick() {
//     this.gblFunctions
//       .gbl_summary_previousClick(this.utilhours_DM_toolBar)
//       .then((result) => {
//         this.utilhours_DM_LeftIcon = result.left;
//         this.utilhours_DM_RightIcon = result.right;
//       })
//       .catch((error) => {
//         console.error("Error in gbl_summary_nextClick:", error);
//       });
//   }

//   utilhours_DM_nextClick() {
//     this.gblFunctions
//       .gbl_summary_nextClick(this.utilhours_DM_toolBar)
//       .then((result) => {
//         this.utilhours_DM_LeftIcon = result.left;
//         this.utilhours_DM_RightIcon = result.right;
//       })
//       .catch((error) => {
//         console.error("Error in gbl_summary_nextClick:", error);
//       });
//   }

//   // Triggered when the user resizes the split area
//   onSplitResize() {
//     if (this.chart) {
//       this.chart.reflow(); // Reflow the chart to adjust to the new split size
//     }
//   }
//   public boolshow: boolean = true;
//   rangeToggle(event: any) {
//     this.selectedMenu = event;
//     if (this.selectedMenu == "Date") {
//       this.boolshow = false;
//     } else {
//       this.boolshow = true;
//     }
//     let uiStateObj = this.getUiStateObj();
//     this.gblFunctions.indexedDb.saveGridState(
//       this.componentName,
//       "ui_state",
//       uiStateObj,
//     );

//     this.InitProcess_chart();
//     this.initToolbarLabels();
//     requestAnimationFrame(() => {
//       this.chart?.zoomOut();
//       this.chart?.reflow();
//     });
//     // setTimeout(() => {
//     //
//     //   this.chart?.zoomOut();
//     // }, 0);
//   }

//   wrkingHrsChange(args: any) {
//     if (args == "24") {
//       this.wrkingHrsKey = "";
//       this.workingTimeLbl = "00:00" + " to " + "24:00";
//       this.workingHrsLbl = "24.00";
//     } else if (args == "wrknghrs") {
//       this.wrkingHrsKey = "W";
//       this.workingTimeLbl = this.boolRptTypeOne
//         ? this.dbAvl_hrs_W
//         : this.data.avlhours_W;
//       this.getWorkingHours();
//     }

//     let uiStateObj = this.getUiStateObj();
//     this.gblFunctions.indexedDb.saveGridState(
//       this.componentName,
//       "ui_state",
//       uiStateObj,
//     );

//     this.chart?.zoomOut();
//     this.loadColdef();
//     this.InitProcess_chart();
//   }

//   getWorkingHours() {
//     const stime = this.usageStartTimeLabel;
//     const etime = this.usageEndTimeLabel;

//     const time1: any = this.getValidDateTime("2025-01-01", stime);
//     const time2: any = this.getValidDateTime("2025-01-01", etime);

//     const diffMs = time2 - time1; // milliseconds
//     const totalMinutes = diffMs / (1000 * 60); // total minutes
//     const hours = Math.floor(totalMinutes / 60);
//     const minutes = Math.floor(totalMinutes % 60);

//     this.workingHrsLbl = `${hours.toString().padStart(2, "0")}:${minutes
//       .toString()
//       .padStart(2, "0")}`;
//   }

//   getValidDateTime(dateStr, timeStr) {
//     const [hour, minute] = timeStr.split(":").map(Number);
//     const date = this.gblFunctions.gblCustomNewDate(dateStr);
//     date.setHours(hour, minute, 0, 0);
//     return date;
//   }

//   wrkingDaysChange() {
//     this.workingDayChecked = !this.workingDayChecked;
//     if (this.workingDayChecked) {
//       this.wrkingDaysKey = "N";
//     } else {
//       this.wrkingDaysKey = "Y";
//     }
//     let uiStateObj = this.getUiStateObj();
//     this.gblFunctions.indexedDb.saveGridState(
//       this.componentName,
//       "ui_state",
//       uiStateObj,
//     );
//     this.chart?.zoomOut();
//     this.usageFilterModels = {};// this for grid rest
//     this.gridApiLeft.setFilterModel(null);
//     this.InitProcess();
//     this.InitProcess_chart();
//   }
//   newcalcChange() {
//     this.newcalcChecked = !this.newcalcChecked;
//     this.InitProcess_chart();
//     let uiStateObj = this.getUiStateObj();
//     this.gblFunctions.indexedDb.saveGridState(
//       this.componentName,
//       "ui_state",
//       uiStateObj,
//     );
//   }
//   showMonthDays() {
//     this.showDayChecked = !this.showDayChecked;
//     let uiStateObj = this.getUiStateObj();
//     this.gblFunctions.indexedDb.saveGridState(
//       this.componentName,
//       "ui_state",
//       uiStateObj,
//     );

//     this.chart?.zoomOut();
//     this.LoadChart();
//   }

//   refresh() {
//     this.workinghrs = this.gblFunctions.getLocalStorage("SP_REPORT_LHPD");
//     let args = this.gblFunctions.updatePeriods();
//     this.procStardate = args.sDate;
//     this.procEnddate = args.eDate;
//     this.usageFilterModels = {};
//     this.gridApiLeft.setFilterModel(null);
//     this.initToolbarLabels();
//     this.InitProcess();
//     this.InitProcess_chart();
//   }

//   initToolbarLabels() {
//     let lclLbl =
//       this.selectedMenu == "Date"
//         ? "Utilization and Hours (Date)"
//         : "Utilization and Hours (Month)";
//     if (this.procReportName == "LIC_ORG_USAGE_UTLIZ_HOUR_DAY") {
//       this.labelArgs =
//         lclLbl +
//         ", " +
//         this.procSoftware +
//         ", " +
//         this.procServer +
//         ", " +
//         this.procFeature +
//         ", " +
//         this.procStardate +
//         " To " +
//         this.procEnddate;
//     } else if (this.procReportName == "LIC_DIVN_USAGE_UTLIZ_HOUR_DAY") {
//       this.labelArgs =
//         lclLbl +
//         ", " +
//         this.procSoftware +
//         ", " +
//         this.procServer +
//         ", " +
//         this.procFeature +
//         ", " +
//         this.procDivison +
//         ", " +
//         this.procStardate +
//         " To " +
//         this.procEnddate;
//     } else if (this.procReportName == "LIC_DEPT_USAGE_UTLIZ_HOUR_DAY") {
//       this.labelArgs =
//         lclLbl +
//         ", " +
//         this.procSoftware +
//         ", " +
//         this.procServer +
//         ", " +
//         this.procFeature +
//         ", " +
//         this.procDivison +
//         ", " +
//         this.data.department +
//         ", " +
//         this.procStardate +
//         " To " +
//         this.procEnddate;
//     } else if (this.procReportName == "LIC_GROUP_USAGE_UTLIZ_HOUR_DAY") {
//       this.labelArgs =
//         lclLbl +
//         ", " +
//         this.procSoftware +
//         ", " +
//         this.procServer +
//         ", " +
//         this.procFeature +
//         ", " +
//         this.procGroupType +
//         ", " +
//         this.procGroupName +
//         ", " +
//         this.procStardate +
//         " To " +
//         this.procEnddate;
//     } else if (
//       this.procReportName == "LIC_MY_FEATURE_UTLIZ_HOUR_DAY" ||
//       this.procReportName == "CONFIG_UTILZ_HOUR_DAY"
//     ) {
//       this.labelArgs =
//         lclLbl +
//         ", " +
//         this.procFeature +
//         ", " +
//         this.procStardate +
//         " To " +
//         this.procEnddate;
//     } else if (this.procReportName == "MULTI_ORG_USAGE_UTLIZ_HOUR_DAY") {
//       this.labelArgs =
//         lclLbl +
//         ", " +
//         this.procSite +
//         ", " +
//         this.procSoftware +
//         ", " +
//         this.procServer +
//         ", " +
//         this.procFeature +
//         ", " +
//         this.procStardate +
//         " To " +
//         this.procEnddate;
//     } else if (this.procReportName == "MULTI_DASH_UTILZ_HOUR_DAY") {
//       this.labelArgs =
//         lclLbl +
//         ", " +
//         this.selectedRadio +
//         ", " +
//         this.procFeature +
//         ", " +
//         this.procStardate +
//         " To " +
//         this.procEnddate;
//     } else {
//       this.labelArgs =
//         lclLbl +
//         ", " +
//         this.gblFunctions.convertDate(this.procStardate) +
//         " To " +
//         this.gblFunctions.convertDate(this.procEnddate);
//     }
//   }
//   public usageFilterModels = {};
//   sectionChange(args: any) {
//     if (this.gridApiLeft) {
//       this.usageFilterModels[this.radioValue] =
//         this.gridApiLeft.getFilterModel();
//     }
//     this.radioValue = args;
//     let uiStateObj = this.getUiStateObj();
//     this.gblFunctions.indexedDb.saveGridState(
//       this.componentName,
//       "ui_state",
//       uiStateObj,
//     );

//     this.dbResult = this.prepareData(this.masterData);
//     this.loadColdef();
//     requestAnimationFrame(() => {
//       if (this.gridApiLeft) {
//         this.gridApiLeft.setFilterModel(
//           this.usageFilterModels[this.radioValue] || null,
//         );
//       }
//       // console.log("filtermodel", this.usageFilterModels);
//     });
//   }

//   onCellContextMenu(params: any) {
//     params.event.preventDefault();
//   }
//   async onGridReady(params: GridReadyEvent) {
//     this.gridApiLeft = params.api;
//     if (this.boolRptTypeOne) {
//       //REPORT TYPE 1 LICENSE,MYREPORT
//       let sTimeLabel = this.api
//         .getESECData("HOUR_START_USAGE", this.api.UserData.getValue())
//         .split(":");
//       let eTimeLabel = this.api
//         .getESECData("HOUR_END_USAGE", this.api.UserData.getValue())
//         .split(":");
//       var lcl_rangeSource = [
//         {
//           key: "M",
//           value: "Month",
//         },
//         {
//           key: "D",
//           value: "Date",
//         },
//       ];
//       var usageStartTimeLabel = sTimeLabel[0] + ":" + sTimeLabel[1];
//       var usageEndTimeLabel = eTimeLabel[0] + ":" + eTimeLabel[1];

//       var hrsKey = " ";

//       var dbAvl_hrs_W = usageStartTimeLabel + " to " + usageEndTimeLabel;

//       this.wrkingHrsKey = hrsKey;
//       this.dbAvl_hrs_W = dbAvl_hrs_W;
//       this.rangeSource = lcl_rangeSource;
//       this.usageStartTimeLabel = usageStartTimeLabel;
//       this.usageEndTimeLabel = usageEndTimeLabel;

//       let args = this.gblFunctions.updatePeriods();
//       this.procStardate = this.gblFunctions.formatDate(args.sDate);
//       this.procEnddate = this.gblFunctions.formatDate(args.eDate);
//     }
//     let urlShareId = this.api.REPORT_ROUTE.getValue();

//     let uiState: any;

//     //SHARE FROM TABLE
//     if (this.data.hasOwnProperty(this.componentName) && urlShareId != null) {
//       uiState = this.data[this.componentName].ui_state;
//     }
//     //DEFAULT FROM INDEXDB
//     else if (urlShareId == null) {
//       uiState = await this.gblFunctions.indexedDb.loadGridState(
//         this.componentName,
//         "ui_state",
//       );
//     }
//     if (uiState) {
//       //DTAE/MONTH
//       this.selectedMenu = uiState.rangeradioval;
//       this.radioFormRange.patchValue({
//         frmCtrlRange: this.selectedMenu,
//       });

//       //24,WORKING
//       this.hrs_usage_FormGroup.patchValue({
//         frmCtrlhrs: uiState.hrsradioval,
//       });
//       if (uiState.hrsradioval == "24") {
//         this.wrkingHrsKey = "";
//         this.workingTimeLbl = "00:00" + " to " + "24:00";
//         this.workingHrsLbl = "24.00";
//       } else if (uiState.hrsradioval == "wrknghrs") {
//         this.wrkingHrsKey = "W";
//         this.workingTimeLbl = this.boolRptTypeOne
//           ? this.dbAvl_hrs_W
//           : this.data.avlhours_W;
//         this.getWorkingHours();
//       }

//       //WORKING DAY
//       this.workingDayChecked = uiState.wrkgdaybool;
//       this.wrkingDaysKey = this.workingDayChecked == true ? "N" : "Y";

//       //NEW CALC CHECKBOX
//       this.newcalcChecked = uiState.newcalbool;

//       //SHOW MONTH DAYS (VISIBLE ONLY ON MONTH)
//       this.showDayChecked = uiState.showmonbool;
//       if (this.selectedMenu == "Date") {
//         this.boolshow = false;
//       } else {
//         this.boolshow = true;
//       }

//       //GRID RADIO VALUE (DIVN,DEPT,GRP)
//       this.radioValue = uiState.gridradioval;
//       this.divndeptgrp_formGroup.patchValue({
//         frmCtrlsection: this.radioValue,
//       });
//     }

//     this.chart.reflow();
//     this.initToolbarLabels();
//     this.InitProcess();
//     this.InitProcess_chart();
//   }

//   getContextMenuItems(
//     params: GetContextMenuItemsParams,
//   ): string | MenuItemDef[] {
//     var result: any = [];
//     if (params.node !== null) {
//       result = [
//         {
//           name: "Clear Filter",
//           action: () => {
//             this.clearFilter(params);
//           },
//         },
//         "export",
//       ];
//     } else {
//       result = [
//         {
//           name: "Clear Filter",
//           action: () => {
//             this.clearFilter(params);
//           },
//         },
//       ];
//     }

//     return result;
//   }

//   InitProcess() {
//     var myArgs;
//     this.dbResult = [];
//     setTimeout(() => {
//       this.gridApiLeft.showLoadingOverlay();
//       this.Tabaction.SPINNER_STATE.next(true);
//     }, 10);
//     if (this.boolRptTypeOne) {
//       myArgs = {
//         sql:
//           "call esms_m.r_report_view_1_usage_utilization_date_2('" +
//           this.gblFunctions.formatDate(this.procStardate) +
//           "', '" +
//           this.gblFunctions.formatDate(this.procEnddate) +
//           "','" +
//           JSON.stringify(this.drpdowndata) +
//           "','" +
//           this.wrkingHrsKey +
//           "','" +
//           this.wrkingDaysKey +
//           "');",
//       };
//     } else if (this.procReportName == "LIC_ORG_USAGE_UTLIZ_HOUR_DAY") {
//       myArgs = {
//         sql:
//           "call esms_m.r_organization_usage_utilization_date_2('" +
//           this.procServer +
//           "','" +
//           this.procLicense +
//           "','" +
//           this.gblFunctions.formatDate(this.procStardate) +
//           "','" +
//           this.gblFunctions.formatDate(this.procEnddate) +
//           "','" +
//           this.wrkingDaysKey +
//           "');",
//       };
//     } else if (this.procReportName == "LIC_DIVN_USAGE_UTLIZ_HOUR_DAY") {
//       myArgs = {
//         sql:
//           "call esms_m.r_division_usage_utilization_date_2('" +
//           this.procServer +
//           "','" +
//           this.procLicense +
//           "','" +
//           this.procDivison +
//           "','" +
//           this.gblFunctions.formatDate(this.procStardate) +
//           "','" +
//           this.gblFunctions.formatDate(this.procEnddate) +
//           "','" +
//           this.wrkingDaysKey +
//           "');",
//       };
//     } else if (this.procReportName == "LIC_DEPT_USAGE_UTLIZ_HOUR_DAY") {
//       myArgs = {
//         sql:
//           "call esms_m.r_department_usage_utilization_date_2('" +
//           this.procServer +
//           "','" +
//           this.procLicense +
//           "','" +
//           this.procDivison +
//           "','" +
//           this.data.department +
//           "','" +
//           this.gblFunctions.formatDate(this.procStardate) +
//           "','" +
//           this.gblFunctions.formatDate(this.procEnddate) +
//           "','" +
//           this.wrkingDaysKey +
//           "');",
//       };
//     } else if (this.procReportName == "LIC_GROUP_USAGE_UTLIZ_HOUR_DAY") {
//       myArgs = {
//         sql:
//           "call esms_m.r_group_usage_utilization_date_2('" +
//           this.procServer +
//           "','" +
//           this.procLicense +
//           "','" +
//           this.procGroupType +
//           "','" +
//           this.procGroupName +
//           "','" +
//           this.gblFunctions.formatDate(this.procStardate) +
//           "','" +
//           this.gblFunctions.formatDate(this.procEnddate) +
//           "','" +
//           this.wrkingDaysKey +
//           "');",
//       };
//     } else if (this.procReportName == "LIC_MY_FEATURE_UTLIZ_HOUR_DAY") {
//       myArgs = {
//         sql:
//           "call esms_m.r_license_usage_utilization_date_2('" +
//           this.gblFunctions.getLoggedInUser() +
//           "','" +
//           this.gblFunctions.formatDate(this.procStardate) +
//           "','" +
//           this.gblFunctions.formatDate(this.procEnddate) +
//           "','" +
//           this.procFeature +
//           "','" +
//           this.wrkingDaysKey +
//           "');",
//       };
//     } else if (this.procReportName == "CONFIG_UTILZ_HOUR_DAY") {
//       myArgs = {
//         sql:
//           "call esms_m.r_configuration_dashboard_usage_utilization_date_2('" +
//           this.procFeature +
//           "','" +
//           this.gblFunctions.formatDate(this.procStardate) +
//           "','" +
//           this.gblFunctions.formatDate(this.procEnddate) +
//           "','" +
//           this.wrkingDaysKey +
//           "');",
//       };
//     } else if (this.procReportName == "MULTI_ORG_USAGE_UTLIZ_HOUR_DAY") {
//       myArgs = {
//         sql:
//           "call esms_x.r_organization_usage_utilization_date_2('" +
//           this.procSite +
//           "','" +
//           this.procServer +
//           "','" +
//           this.procLicense +
//           "','" +
//           this.gblFunctions.formatDate(this.procStardate) +
//           "','" +
//           this.gblFunctions.formatDate(this.procEnddate) +
//           "','" +
//           this.wrkingDaysKey +
//           "');",
//       };
//     } else if (this.procReportName == "MULTI_DASH_UTILZ_HOUR_DAY") {
//       myArgs = {
//         sql:
//           "call esms_x.r_dashboard_usage_utilization_date_2('" +
//           this.gblFunctions.formatDate(this.procStardate) +
//           "','" +
//           this.gblFunctions.formatDate(this.procEnddate) +
//           "','" +
//           JSON.stringify(this.reducedData) +
//           "','" +
//           this.selectedRadio +
//           "','" +
//           this.wrkingDaysKey +
//           "');",
//       };
//       // } else if (this.source?.key == "RPT_1_UTILZHRS") {
//     }
//     // else if (this.boolRptTypeOne) {
//     //   myArgs = {
//     //     sql:
//     //       "call esms_m.r_report_view_1_usage_utilization_date_2('" +
//     //       this.gblFunctions.formatDate(this.procStardate) +
//     //       "', '" +
//     //       this.gblFunctions.formatDate(this.procEnddate) +
//     //       "','" +
//     //       JSON.stringify(this.drpdowndata) +
//     //       "','" +
//     //       this.wrkingHrsKey +
//     //       "','" +
//     //       this.wrkingDaysKey +
//     //       "');",
//     //   };
//     // }

//     this.api.ESEC_LICENSE_POST("post_view_call", myArgs).subscribe((result) => {
//       var dbstatus = result["status"];
//       var FullResult = result["message"];

//       if (dbstatus != "PASS") {
//         setTimeout(() => {
//           this.dbResult = [];
//           this.masterData = [];
//           this.rowDataPopup = [];
//           this.toolBarTitlesPopup = "";
//           this.toolBarTitlesTotal = "Distinct Users : 0";
//           this.reloadKey = "STOP";
//           this.asOn = this.gblFunctions.gblAsOn();
//           this.Tabaction.SPINNER_STATE.next(false);
//         }, 20);
//         let lclMsg = result["message"];
//         this.overlayNoRowsTemplate = "<span>" + lclMsg + "</span>";

//         return;
//       } else {
//         var lcldata = result["message"];
//         const calculatePercentage = (part, whole) =>
//           whole !== 0 ? ((part / whole) * 100).toFixed(1) : 0;

//         //ADDING PERCENTAGE HOURS USED  COLUMN TO SHOW IN THE GIRD
//         for (var i = 0; i <= lcldata.length - 1; i++) {
//           var lclPercentageTotal = calculatePercentage(
//             lcldata[i]["du"],
//             Number(lcldata[i]["count_days"]) * Number(this.workinghrs),
//           );

//           lcldata[i]["p_du"] = Number(lclPercentageTotal);

//           var lclPercentageWork = calculatePercentage(
//             lcldata[i]["dw"],
//             Number(lcldata[i]["count_days"]) * Number(this.workinghrs),
//           );

//           lcldata[i]["p_dw"] = Number(lclPercentageWork);
//         }
//         this.masterData = lcldata;
//         this.dbResult = this.prepareData(this.masterData);
//         this.loadColdef();

//         setTimeout(() => {
//           this.gridApiLeft.hideOverlay();
//         }, 20);
//       }
//       setTimeout(() => {
//         this.reloadKey = "STOP";
//         this.asOn = this.gblFunctions.gblAsOn();
//         this.Tabaction.SPINNER_STATE.next(false);
//       }, 20);
//     });
//   }

//   prepareData(data) {
//     let displayKey = "";
//     let divnDeptGrp = "";
//     let result = [];
//     let divnDeptGrpMap = {};
//     let divnTotalUser = [];
//     let total_user_count = 0;
//     let tot_du_q = 0;
//     let tot_dw_q = 0;

//     data.forEach((entry) => {
//       let { du_q, dw_q, user_id, divn, g_type } = entry;

//       divnDeptGrp = entry[this.radioValue].toUpperCase();
//       displayKey = entry[this.radioValue];

//       if (divnDeptGrp.trim() == "") {
//         divnDeptGrp = "Not Available";
//         displayKey = "Not Available";
//       }

//       if (g_type.trim() == "") {
//         g_type = "Not Available";
//       }

//       if (!divnTotalUser.includes(user_id.toLowerCase())) {
//         divnTotalUser.push(user_id.toLowerCase());
//         total_user_count += 1;
//       }

//       if (!divnDeptGrpMap[divnDeptGrp]) {
//         divnDeptGrpMap[divnDeptGrp] = {
//           divnDeptGrp: displayKey,
//           du_q: 0,
//           p_du_q: 0,
//           dw_q: 0,
//           p_dw_q: 0,
//           user_id: [],
//           user: 0,
//           divn: divn,
//           g_type: g_type,
//         };
//       }
//       //total with respect to division/department/group
//       divnDeptGrpMap[divnDeptGrp].du_q += du_q || 0;
//       divnDeptGrpMap[divnDeptGrp].dw_q += dw_q || 0;

//       //total du
//       tot_du_q += du_q || 0;
//       tot_dw_q += dw_q || 0;

//       if (
//         !divnDeptGrpMap[divnDeptGrp]["user_id"].includes(
//           entry.user_id.trim().toLowerCase(),
//         )
//       ) {
//         divnDeptGrpMap[divnDeptGrp].user_id.push(
//           entry.user_id.trim().toLowerCase(),
//         );
//         divnDeptGrpMap[divnDeptGrp].user += 1 || 0;
//       }
//     });

//     for (const key in divnDeptGrpMap) {
//       divnDeptGrpMap[key].p_du_q = parseFloat(
//         ((divnDeptGrpMap[key].du_q / tot_du_q) * 100).toFixed(2),
//       );
//       divnDeptGrpMap[key].du_q = parseFloat(
//         divnDeptGrpMap[key].du_q.toFixed(2),
//       );

//       divnDeptGrpMap[key].p_dw_q = parseFloat(
//         ((divnDeptGrpMap[key].dw_q / tot_dw_q) * 100).toFixed(2),
//       );
//       divnDeptGrpMap[key].dw_q = parseFloat(
//         divnDeptGrpMap[key].dw_q.toFixed(2),
//       );

//       result.push(divnDeptGrpMap[key]);
//     }
//     this.distinctUserCount = total_user_count;

//     result.sort((a, b) => {
//       return b.user - a.user;
//     });
//     return result;
//   }

//   loadColdef() {
//     this.colDefs = [
//       {
//         field: "sno",
//         headerName: this.dictionary_ag.HEADER_SERIALNO,
//         width: 50,
//         lockPosition: "left",
//         menuTabs: [],
//         valueGetter: "node.rowIndex+1",
//         filter: false,
//       },

//       ...(this.radioValue == "g_name"
//         ? [
//             {
//               groupId: "group",
//               headerName: "Group",
//               children: [
//                 {
//                   field: "g_type",
//                   headerName: this.dictionary_ag.HEADER_GROUPTYPE,
//                   width: 100,
//                   hide: true,
//                 },
//                 {
//                   field: "divnDeptGrp",
//                   headerName: this.dictionary_ag.HEADER_GROUPNAME,
//                   width: 140,
//                 },
//               ],
//             },
//           ]
//         : [
//             ...(this.radioValue == "dept"
//               ? [
//                   {
//                     field: "divn",
//                     headerName: this.gblFunctions.LBL_DIVISION,
//                     width: 90,
//                   },
//                 ]
//               : []),
//             {
//               field: "divnDeptGrp",
//               headerName:
//                 this.radioValue == "divn"
//                   ? this.gblFunctions.LBL_DIVISION
//                   : this.gblFunctions.LBL_DEPARTMENT,
//               width: this.radioValue == "dept" ? 90 : 140,
//             },
//           ]),

//       {
//         field: "user",
//         headerName: this.dictionary_ag.HEADER_USER,
//         width: this.radioValue == "dept" ? 54 : 70,
//         filter: "agNumberColumnFilter",
//         cellRenderer: (params: any) => {
//           const val = params.value;
//           return `<div style="display: inline-flex; text-decoration: underline;  color: rgb(122, 12, 212); text-underline-offset: 3px; cursor: pointer; align-items: center;">${this.gblFunctions.numberWithCommas(
//             val,
//           )}</div>`;
//         },
//         onCellClicked: this.userClick.bind(this),
//       },
//       {
//         groupId: "hours_lic",
//         headerName: this.dictionary_ag.HEADER_LICENSE_HOURS,
//         children: [
//           ...(this.wrkingHrsKey == "W"
//             ? [
//                 {
//                   field: "dw_q",
//                   headerName: this.dictionary_ag.HEADER_WORK,
//                   width: 85,
//                   filter: "agNumberColumnFilter",
//                   type: "rightAligned",
//                   valueFormatter: (params: any) => {
//                     try {
//                       return this.gblFunctions.valueFormat(params.data.dw_q);
//                     } catch (error) {}
//                   },
//                   hide: true,
//                 },
//                 {
//                   field: "p_dw_q",
//                   headerName:
//                     this.dictionary_ag.HEADER_WORK +
//                     " (" +
//                     this.dictionary_ag.HEADER_PERCENTAGE +
//                     ")",
//                   width: 110,
//                   filter: "agNumberColumnFilter",
//                   type: "rightAligned",
//                   valueFormatter: (params: any) => {
//                     try {
//                       return this.gblFunctions.numberWithCommas(
//                         params.data.dw_q,
//                       );
//                     } catch (error) {}
//                   },

//                   cellRenderer: (params: any) => {
//                     if (params.node.group) {
//                       return params.value; // Return the default value for group rows
//                     } else {
//                       const daysValue = params.value;
//                       let dotColor;
//                       if (
//                         daysValue <
//                         Number(window.localStorage.getItem("LS_CBAND_1_VALUE"))
//                       ) {
//                         dotColor = window.localStorage.getItem("CBAND_1_COLOR"); // Change color for values <= 10
//                       } else if (
//                         daysValue >=
//                           Number(
//                             window.localStorage.getItem("LS_CBAND_1_VALUE"),
//                           ) &&
//                         daysValue <
//                           Number(
//                             window.localStorage.getItem("LS_CBAND_2_VALUE"),
//                           )
//                       ) {
//                         dotColor = window.localStorage.getItem("CBAND_2_COLOR");
//                         // Change color for values between 11 and 20
//                       } // Change color for values > 20
//                       else {
//                         dotColor = window.localStorage.getItem("CBAND_3_COLOR");
//                       }
//                       return `<div style="display: flex; align-items: center;"><div style="width: 10px; height: 10px; border-radius: 50%; background-color: ${dotColor}; margin-right: 5px;"></div>${daysValue}</div>`;
//                     }
//                   },
//                 },
//               ]
//             : [
//                 {
//                   field: "du_q",
//                   headerName: this.dictionary_ag.HEADER_TOTAL,
//                   width: 85,
//                   filter: "agNumberColumnFilter",
//                   type: "rightAligned",
//                   valueFormatter: (params: any) => {
//                     try {
//                       return this.gblFunctions.valueFormat(params.data.du_q);
//                     } catch (error) {}
//                   },
//                   hide: true,
//                 },
//                 {
//                   field: "p_du_q",
//                   headerName:
//                     this.dictionary_ag.HEADER_TOTAL +
//                     " (" +
//                     this.dictionary_ag.HEADER_PERCENTAGE +
//                     ")",
//                   width: this.radioValue == "dept" ? 100 : 110,
//                   filter: "agNumberColumnFilter",
//                   type: "rightAligned",
//                   valueFormatter: (params: any) => {
//                     try {
//                       return this.gblFunctions.numberWithCommas(
//                         params.data.du_q,
//                       );
//                     } catch (error) {}
//                   },

//                   cellRenderer: (params: any) => {
//                     if (params.node.group) {
//                       return params.value; // Return the default value for group rows
//                     } else {
//                       const daysValue = params.value;
//                       let dotColor;
//                       if (
//                         daysValue <
//                         Number(window.localStorage.getItem("LS_CBAND_1_VALUE"))
//                       ) {
//                         dotColor = window.localStorage.getItem("CBAND_1_COLOR"); // Change color for values <= 10
//                       } else if (
//                         daysValue >=
//                           Number(
//                             window.localStorage.getItem("LS_CBAND_1_VALUE"),
//                           ) &&
//                         daysValue <
//                           Number(
//                             window.localStorage.getItem("LS_CBAND_2_VALUE"),
//                           )
//                       ) {
//                         dotColor = window.localStorage.getItem("CBAND_2_COLOR");
//                         // Change color for values between 11 and 20
//                       } // Change color for values > 20
//                       else {
//                         dotColor = window.localStorage.getItem("CBAND_3_COLOR");
//                       }
//                       return `<div style="display: flex; align-items: center;"><div style="width: 10px; height: 10px; border-radius: 50%; background-color: ${dotColor}; margin-right: 5px;"></div>${daysValue}</div>`;
//                     }
//                   },
//                 },
//               ]),
//         ],
//       },
//     ];
//   }

//   userClick(params: any) {
//     var rowData = params.node.data;
//     var rowDataDivnDeptGrp = rowData.divnDeptGrp;

//     if (rowDataDivnDeptGrp == "Not Available") {
//       rowDataDivnDeptGrp = "";
//     }

//     this.addDialog = this.dialog.open(this.userPopup, {
//       width: "85%",
//       height: "618px",
//       autoFocus: false,
//       panelClass: "float_lic_utilz_popup",
//     });
//     this.loadColdefPopup();
//     this.rowDataPopup = this.masterData.filter(
//       (item) => item[this.radioValue] === rowDataDivnDeptGrp,
//     );

//     if (this.radioValue == "divn") {
//       this.toolBarTitlesPopup = rowData.divnDeptGrp;
//     } else if (this.radioValue == "dept") {
//       this.toolBarTitlesPopup = `${rowData.divn}, ${rowData.divnDeptGrp}`;
//     } else if (this.radioValue == "g_name") {
//       this.toolBarTitlesPopup = `${rowData.g_type}, ${rowData.divnDeptGrp}`;
//     }

//     this.toolBarTitlesTotal = "Distinct Users : " + rowData.user;
//     this.searchText = "";
//     this.gridApiPopup?.setGridOption("quickFilterText", "");
//     // setTimeout(() => {
//     //   this.gblFunctions.ag_restoreColumnState(this.gridApiPopup);
//     // }, 100);
//   }

//   onGridReadyPopup(params: GridReadyEvent) {
//     this.gridApiPopup = params.api;
//     // this.gblFunctions.ag_restoreColumnState(this.gridApiPopup);
//   }
//   public searchText: any = "";
//   @ViewChild("id_utilz_hrs_filter", { static: false })
//   filterInput: ElementRef<HTMLInputElement>;

//   onFilterTextBoxChanged() {
//     if (this.filterInput) {
//       this.gridApiPopup.setGridOption(
//         "quickFilterText",
//         this.filterInput.nativeElement.value,
//       );
//     } else {
//       console.error("Element not found or not initialized.");
//     }
//   }
//   clearFilter(params) {
//     params.api.setFilterModel(null);
//     this.searchText = "";
//     this.gridApiPopup?.setGridOption("quickFilterText", "");
//   }
//   clearFilter_grid() {
//     this.searchText = "";
//     this.gridApiPopup?.setGridOption("quickFilterText", "");
//   }
//   loadColdefPopup() {
//     this.colDefsPopup = [
//       {
//         field: "sno",
//         headerName: this.dictionary_ag.HEADER_SERIALNO,
//         width: 60,
//         lockPosition: "left",
//         menuTabs: [],
//         valueGetter: "node.rowIndex+1",
//         filter: false,
//       },
//       ...(this.procReportName == "MULTI_DASH_UTILZ_HOUR_DAY"
//         ? [
//             {
//               field: "site",
//               headerName: this.dictionary_ag.HEADER_SITE,
//               width: 100,
//             },
//           ]
//         : []),
//       {
//         field: "sw",
//         headerName: this.dictionary_ag.HEADER_SOFTWARE,
//         width: 100,
//       },
//       {
//         field: "server",
//         headerName: this.dictionary_ag.HEADER_SERVER,
//         width: 150,
//       },
//       {
//         field: "location",
//         headerName: this.dictionary_ag.HEADER_LOCATION,
//         width: 100,
//         hide: true,
//       },
//       {
//         field: "lic",
//         headerName: this.dictionary_ag.HEADER_LICENSE,
//         width: 150,
//         hide: true,
//       },
//       {
//         field: "lic_name",
//         headerName: this.dictionary_ag.HEADER_FEATURE,
//         width: 150,
//       },
//       {
//         field: "asset_info",
//         headerName: this.dictionary_ag.HEADER_ASSET_INFO,
//         width: 120,
//         hide: true,
//       },
//       {
//         groupId: "user",
//         headerName: this.dictionary_ag.HEADER_USER,
//         children: [
//           {
//             field: this.gblFunctions.gblGDPR_Status == "y" ? "" : "user_id",
//             headerName: this.dictionary_ag.HEADER_USERID,
//             width: 100,
//             valueGetter: (params: any) => {
//               try {
//                 if (this.gblFunctions.gblGDPR_Status == "y") {
//                   return this.gblFunctions.gblGDPR_Text;
//                 } else {
//                   return params.data.user_id;
//                 }
//               } catch (error) {}
//             },
//           },
//           {
//             field: this.gblFunctions.gblGDPR_Status == "y" ? "" : "user_name",
//             headerName: this.dictionary_ag.HEADER_USERNAME,
//             width: 130,
//             valueGetter: (params: any) => {
//               try {
//                 if (this.gblFunctions.gblGDPR_Status == "y") {
//                   return this.gblFunctions.gblGDPR_Text;
//                 } else {
//                   return params.data.user_name;
//                 }
//               } catch (error) {}
//             },
//             hide: true,
//           },
//           {
//             field: "region",
//             headerName: this.gblFunctions.LBL_REGION,
//             width: 100,
//             hide: true,
//           },
//           {
//             field: "country",
//             headerName: this.gblFunctions.LBL_COUNTRY,
//             width: 150,
//             hide: true,
//           },
//           {
//             field: "divn",
//             headerName: this.gblFunctions.LBL_DIVISION,
//             width: 150,
//             hide: true,
//           },
//           {
//             field: "dept",
//             headerName: this.gblFunctions.LBL_DEPARTMENT,
//             width: 150,
//             hide: true,
//           },
//           {
//             field: "section",
//             headerName: this.gblFunctions.LBL_SECTION,
//             width: 150,
//             hide: true,
//           },
//           {
//             field: "rpt_id",
//             headerName: this.dictionary_ag.HEADER_REPORTING_ID,
//             width: 150,
//             hide: true,
//           },
//           {
//             field: "city",
//             headerName: this.gblFunctions.LBL_CITY,
//             width: 150,
//             hide: true,
//           },
//           {
//             field: "state",
//             headerName: this.gblFunctions.LBL_STATE,
//             width: 150,
//             hide: true,
//           },
//           {
//             field: "bldg",
//             headerName: this.dictionary_ag.HEADER_BUILDING,
//             width: 150,
//             hide: true,
//           },
//         ],
//       },
//       {
//         groupId: "group",
//         headerName: "Group",
//         children: [
//           {
//             field: "g_type",
//             headerName: this.dictionary_ag.HEADER_GROUPTYPE,
//             width: 100,
//             hide: true,
//           },
//           {
//             field: "g_name",
//             headerName: this.dictionary_ag.HEADER_GROUPNAME,
//             width: 150,
//             hide: true,
//           },
//         ],
//       },
//       {
//         field: "ver",
//         headerName: this.dictionary_ag.HEADER_VERSION,
//         width: 100,
//       },
//       {
//         field: "lic_type",
//         headerName: this.dictionary_ag.HEADER_LICENSE_TYPE,
//         width: 150,
//         hide: true,
//       },
//       {
//         field: this.gblFunctions.gblGDPR_Status == "y" ? "" : "wksn",
//         headerName: this.dictionary_ag.HEADER_COMPUTER,
//         width: 150,
//         valueGetter: (params: any) => {
//           try {
//             if (this.gblFunctions.gblGDPR_Status == "y") {
//               return this.gblFunctions.gblGDPR_Text;
//             } else {
//               return params.data.wksn;
//             }
//           } catch (error) {}
//         },
//       },
//       {
//         groupId: "hours",
//         headerName:
//           this.dictionary_ag.HEADER_HOURS + " - " + this.workinghrs + " Hrs",
//         children: [
//           {
//             field: "du",
//             headerName: this.dictionary_ag.HEADER_TOTAL,
//             width: 100,
//             filter: "agNumberColumnFilter",
//             type: "rightAligned",
//             valueFormatter: (params: any) => {
//               try {
//                 return this.gblFunctions.valueFormat(params.data.du);
//               } catch (error) {}
//             },
//           },
//           {
//             field: "p_du",
//             headerName: this.dictionary_ag.HEADER_PERCENTAGE,
//             width: 80,
//             filter: "agNumberColumnFilter",
//             type: "rightAligned",
//             valueFormatter: (params: any) => {
//               try {
//                 return this.gblFunctions.numberWithCommas(params.data.p_du);
//               } catch (error) {}
//             },

//             cellRenderer: (params: any) => {
//               if (params.node.group) {
//                 return params.value; // Return the default value for group rows
//               } else {
//                 const daysValue = params.value;
//                 let dotColor;
//                 if (
//                   daysValue <
//                   Number(window.localStorage.getItem("LS_CBAND_1_VALUE"))
//                 ) {
//                   dotColor = window.localStorage.getItem("CBAND_1_COLOR"); // Change color for values <= 10
//                 } else if (
//                   daysValue >=
//                     Number(window.localStorage.getItem("LS_CBAND_1_VALUE")) &&
//                   daysValue <
//                     Number(window.localStorage.getItem("LS_CBAND_2_VALUE"))
//                 ) {
//                   dotColor = window.localStorage.getItem("CBAND_2_COLOR");
//                   // Change color for values between 11 and 20
//                 } // Change color for values > 20
//                 else {
//                   dotColor = window.localStorage.getItem("CBAND_3_COLOR");
//                 }
//                 return `<div style="display: flex; align-items: center;"><div style="width: 10px; height: 10px; border-radius: 50%; background-color: ${dotColor}; margin-right: 5px;"></div>${daysValue}</div>`;
//               }
//             },
//           },
//           {
//             field: "dw",
//             headerName: this.dictionary_ag.HEADER_WORK,
//             width: 100,
//             filter: "agNumberColumnFilter",
//             type: "rightAligned",
//             valueFormatter: (params: any) => {
//               try {
//                 return this.gblFunctions.valueFormat(params.data.dw);
//               } catch (error) {}
//             },
//           },
//           {
//             field: "p_dw",
//             headerName: this.dictionary_ag.HEADER_PERCENTAGE,
//             width: 80,
//             filter: "agNumberColumnFilter",
//             type: "rightAligned",
//             valueFormatter: (params: any) => {
//               try {
//                 return this.gblFunctions.numberWithCommas(params.data.p_dw);
//               } catch (error) {}
//             },

//             cellRenderer: (params: any) => {
//               if (params.node.group) {
//                 return params.value; // Return the default value for group rows
//               } else {
//                 const daysValue = params.value;
//                 let dotColor;
//                 if (
//                   daysValue <
//                   Number(window.localStorage.getItem("LS_CBAND_1_VALUE"))
//                 ) {
//                   dotColor = window.localStorage.getItem("CBAND_1_COLOR"); // Change color for values <= 10
//                 } else if (
//                   daysValue >=
//                     Number(window.localStorage.getItem("LS_CBAND_1_VALUE")) &&
//                   daysValue <
//                     Number(window.localStorage.getItem("LS_CBAND_2_VALUE"))
//                 ) {
//                   dotColor = window.localStorage.getItem("CBAND_2_COLOR");
//                   // Change color for values between 11 and 20
//                 } // Change color for values > 20
//                 else {
//                   dotColor = window.localStorage.getItem("CBAND_3_COLOR");
//                 }
//                 return `<div style="display: flex; align-items: center;"><div style="width: 10px; height: 10px; border-radius: 50%; background-color: ${dotColor}; margin-right: 5px;"></div>${daysValue}</div>`;
//               }
//             },
//           },
//         ],
//       },
//       {
//         groupId: "hours_lic",
//         headerName: this.dictionary_ag.HEADER_LICENSE_HOURS,
//         children: [
//           {
//             field: "du_q",
//             headerName: this.dictionary_ag.HEADER_TOTAL,
//             width: 100,
//             filter: "agNumberColumnFilter",
//             type: "rightAligned",
//             valueFormatter: (params: any) => {
//               try {
//                 return this.gblFunctions.valueFormat(params.data.du_q);
//               } catch (error) {}
//             },
//           },
//           {
//             field: "dw_q",
//             headerName: this.dictionary_ag.HEADER_WORK,
//             width: 100,
//             filter: "agNumberColumnFilter",
//             type: "rightAligned",
//             valueFormatter: (params: any) => {
//               try {
//                 return this.gblFunctions.valueFormat(params.data.dw_q);
//               } catch (error) {}
//             },
//           },
//         ],
//       },
//       {
//         groupId: "count",
//         headerName: "Count",
//         children: [
//           {
//             field: "count_days",
//             headerName: this.dictionary_ag.HEADER_DAYS,
//             width: 100,
//             filter: "agNumberColumnFilter",
//             type: "rightAligned",
//             valueFormatter: (params: any) => {
//               try {
//                 return this.gblFunctions.numberWithCommas(
//                   params.data.count_days,
//                 );
//               } catch (error) {}
//             },
//           },
//           {
//             field: "session",
//             headerName: this.dictionary_ag.HEADER_SESSION,
//             width: 110,
//             filter: "agNumberColumnFilter",
//             type: "rightAligned",
//             valueFormatter: (params: any) => {
//               try {
//                 return this.gblFunctions.numberWithCommas(params.data.handle);
//               } catch (error) {}
//             },
//           },
//         ],
//       },
//     ];
//   }

//   columnRowGroupChanged(event: any) {
//     this.gridApiLeft.refreshCells();
//   }

//   totalDistinctUserClick() {
//     this.addDialog = this.dialog.open(this.userPopup, {
//       width: "85%",
//       height: "618px",
//       autoFocus: false,
//       panelClass: "float_lic_utilz_popup",
//     });
//     this.loadColdefPopup();
//     this.rowDataPopup = this.masterData;
//     this.toolBarTitlesPopup = " ";
//     this.toolBarTitlesTotal = "Distinct Users : " + this.distinctUserCount;
//     this.searchText = "";
//     this.gridApiPopup?.setGridOption("quickFilterText", "");
//     // setTimeout(() => {
//     //   this.gblFunctions.ag_restoreColumnState(this.gridApiPopup);
//     // }, 100);
//   }

//   InitProcess_chart() {
//     var myArgs;
//     if (this.selectedMenu == "Date") {
//       if (this.boolRptTypeOne) {
//         myArgs = {
//           sql:
//             "call esms_m.r_report_view_1_usage_utilization_date_1('" +
//             this.gblFunctions.formatDate(this.procStardate) +
//             "', '" +
//             this.gblFunctions.formatDate(this.procEnddate) +
//             "','" +
//             JSON.stringify(this.drpdowndata) +
//             "','" +
//             this.wrkingHrsKey +
//             "','" +
//             this.wrkingDaysKey +
//             "');",
//         };
//       } else if (this.procReportName == "LIC_ORG_USAGE_UTLIZ_HOUR_DAY") {
//         myArgs = {
//           sql:
//             "call esms_m.r_organization_usage_utilization_date_1('" +
//             this.procServer +
//             "','" +
//             this.procLicense +
//             "','" +
//             this.gblFunctions.formatDate(this.procStardate) +
//             "','" +
//             this.gblFunctions.formatDate(this.procEnddate) +
//             "','" +
//             this.wrkingHrsKey +
//             "','" +
//             this.wrkingDaysKey +
//             "');",
//         };
//       } else if (this.procReportName == "LIC_DIVN_USAGE_UTLIZ_HOUR_DAY") {
//         myArgs = {
//           sql:
//             "call esms_m.r_division_usage_utilization_date_1('" +
//             this.procServer +
//             "','" +
//             this.procLicense +
//             "','" +
//             this.procDivison +
//             "','" +
//             this.gblFunctions.formatDate(this.procStardate) +
//             "','" +
//             this.gblFunctions.formatDate(this.procEnddate) +
//             "','" +
//             this.wrkingHrsKey +
//             "','" +
//             this.wrkingDaysKey +
//             "');",
//         };
//       } else if (this.procReportName == "LIC_DEPT_USAGE_UTLIZ_HOUR_DAY") {
//         myArgs = {
//           sql:
//             "call esms_m.r_department_usage_utilization_date_1('" +
//             this.procServer +
//             "','" +
//             this.procLicense +
//             "','" +
//             this.procDivison +
//             "','" +
//             this.data.department +
//             "','" +
//             this.gblFunctions.formatDate(this.procStardate) +
//             "','" +
//             this.gblFunctions.formatDate(this.procEnddate) +
//             "','" +
//             this.wrkingHrsKey +
//             "','" +
//             this.wrkingDaysKey +
//             "');",
//         };
//       } else if (this.procReportName == "LIC_GROUP_USAGE_UTLIZ_HOUR_DAY") {
//         myArgs = {
//           sql:
//             "call esms_m.r_group_usage_utilization_date_1('" +
//             this.procServer +
//             "','" +
//             this.procLicense +
//             "','" +
//             this.procGroupType +
//             "','" +
//             this.procGroupName +
//             "','" +
//             this.gblFunctions.formatDate(this.procStardate) +
//             "','" +
//             this.gblFunctions.formatDate(this.procEnddate) +
//             "','" +
//             this.wrkingHrsKey +
//             "','" +
//             this.wrkingDaysKey +
//             "');",
//         };
//       } else if (this.procReportName == "LIC_MY_FEATURE_UTLIZ_HOUR_DAY") {
//         myArgs = {
//           sql:
//             "call esms_m.r_license_usage_utilization_date_1('" +
//             this.gblFunctions.getLoggedInUser() +
//             "','" +
//             this.gblFunctions.formatDate(this.procStardate) +
//             "','" +
//             this.gblFunctions.formatDate(this.procEnddate) +
//             "','" +
//             this.procFeature +
//             "','" +
//             this.wrkingHrsKey +
//             "','" +
//             this.wrkingDaysKey +
//             "');",
//         };
//       } else if (this.procReportName == "CONFIG_UTILZ_HOUR_DAY") {
//         myArgs = {
//           sql:
//             "call esms_m.r_configuration_dashboard_usage_utilization_date_1('" +
//             this.procFeature +
//             "','" +
//             this.gblFunctions.formatDate(this.procStardate) +
//             "','" +
//             this.gblFunctions.formatDate(this.procEnddate) +
//             "','" +
//             this.wrkingHrsKey +
//             "','" +
//             this.wrkingDaysKey +
//             "');",
//         };
//       } else if (this.procReportName == "MULTI_ORG_USAGE_UTLIZ_HOUR_DAY") {
//         myArgs = {
//           sql:
//             "call esms_x.r_organization_usage_utilization_date_1('" +
//             this.procSite +
//             "','" +
//             this.procServer +
//             "','" +
//             this.procLicense +
//             "','" +
//             this.gblFunctions.formatDate(this.procStardate) +
//             "','" +
//             this.gblFunctions.formatDate(this.procEnddate) +
//             "','" +
//             this.wrkingHrsKey +
//             "','" +
//             this.wrkingDaysKey +
//             "');",
//         };
//       } else if (this.procReportName == "MULTI_DASH_UTILZ_HOUR_DAY") {
//         myArgs = {
//           sql:
//             "call esms_x.r_dashboard_usage_utilization_date_1('" +
//             this.gblFunctions.formatDate(this.procStardate) +
//             "','" +
//             this.gblFunctions.formatDate(this.procEnddate) +
//             "','" +
//             JSON.stringify(this.reducedData) +
//             "','" +
//             this.selectedRadio +
//             "','" +
//             this.wrkingHrsKey +
//             "','" +
//             this.wrkingDaysKey +
//             "');",
//         };
//       }
//       // else if (this.boolRptTypeOne) {
//       //   myArgs = {
//       //     sql:
//       //       "call esms_m.r_report_view_1_usage_utilization_date_1('" +
//       //       this.gblFunctions.formatDate(this.procStardate) +
//       //       "', '" +
//       //       this.gblFunctions.formatDate(this.procEnddate) +
//       //       "','" +
//       //       JSON.stringify(this.drpdowndata) +
//       //       "','" +
//       //       this.wrkingHrsKey +
//       //       "','" +
//       //       this.wrkingDaysKey +
//       //       "');",
//       //   };
//       // }
//     } else if (this.selectedMenu == "Month") {
//       if (this.boolRptTypeOne) {
//         myArgs = {
//           sql:
//             "call esms_m.r_report_view_1_usage_utilization_month_1('" +
//             this.gblFunctions.formatDate(this.procStardate) +
//             "', '" +
//             this.gblFunctions.formatDate(this.procEnddate) +
//             "','" +
//             JSON.stringify(this.drpdowndata) +
//             "','" +
//             this.wrkingHrsKey +
//             "','" +
//             this.wrkingDaysKey +
//             "');",
//         };
//       } else if (this.procReportName == "LIC_ORG_USAGE_UTLIZ_HOUR_DAY") {
//         if (this.newcalcChecked) {
//           myArgs = {
//             sql:
//               "call esms_m.r_organization_usage_utilization_month_2('" +
//               this.procServer +
//               "','" +
//               this.procLicense +
//               "','" +
//               this.gblFunctions.formatDate(this.procStardate) +
//               "','" +
//               this.gblFunctions.formatDate(this.procEnddate) +
//               "','" +
//               this.wrkingHrsKey +
//               "','" +
//               this.wrkingDaysKey +
//               "');",
//           };
//         } else {
//           myArgs = {
//             sql:
//               "call esms_m.r_organization_usage_utilization_month_1('" +
//               this.procServer +
//               "','" +
//               this.procLicense +
//               "','" +
//               this.gblFunctions.formatDate(this.procStardate) +
//               "','" +
//               this.gblFunctions.formatDate(this.procEnddate) +
//               "','" +
//               this.wrkingHrsKey +
//               "','" +
//               this.wrkingDaysKey +
//               "');",
//           };
//         }
//       } else if (this.procReportName == "LIC_DIVN_USAGE_UTLIZ_HOUR_DAY") {
//         myArgs = {
//           sql:
//             "call esms_m.r_division_usage_utilization_month_1('" +
//             this.procServer +
//             "','" +
//             this.procLicense +
//             "','" +
//             this.procDivison +
//             "','" +
//             this.gblFunctions.formatDate(this.procStardate) +
//             "','" +
//             this.gblFunctions.formatDate(this.procEnddate) +
//             "','" +
//             this.wrkingHrsKey +
//             "','" +
//             this.wrkingDaysKey +
//             "');",
//         };
//       } else if (this.procReportName == "LIC_DEPT_USAGE_UTLIZ_HOUR_DAY") {
//         myArgs = {
//           sql:
//             "call esms_m.r_department_usage_utilization_month_1('" +
//             this.procServer +
//             "','" +
//             this.procLicense +
//             "','" +
//             this.procDivison +
//             "','" +
//             this.procDepartment +
//             "','" +
//             this.gblFunctions.formatDate(this.procStardate) +
//             "','" +
//             this.gblFunctions.formatDate(this.procEnddate) +
//             "','" +
//             this.wrkingHrsKey +
//             "','" +
//             this.wrkingDaysKey +
//             "');",
//         };
//       } else if (this.procReportName == "LIC_GROUP_USAGE_UTLIZ_HOUR_DAY") {
//         myArgs = {
//           sql:
//             "call esms_m.r_group_usage_utilization_month_1('" +
//             this.procServer +
//             "','" +
//             this.procLicense +
//             "','" +
//             this.procGroupType +
//             "','" +
//             this.procGroupName +
//             "','" +
//             this.gblFunctions.formatDate(this.procStardate) +
//             "','" +
//             this.gblFunctions.formatDate(this.procEnddate) +
//             "','" +
//             this.wrkingHrsKey +
//             "','" +
//             this.wrkingDaysKey +
//             "');",
//         };
//       } else if (this.procReportName == "MULTI_ORG_USAGE_UTLIZ_HOUR_DAY") {
//         myArgs = {
//           sql:
//             "call esms_x.r_organization_usage_utilization_month_1('" +
//             this.procSite +
//             "','" +
//             this.procServer +
//             "','" +
//             this.procLicense +
//             "','" +
//             this.gblFunctions.formatDate(this.procStardate) +
//             "','" +
//             this.gblFunctions.formatDate(this.procEnddate) +
//             "','" +
//             this.wrkingHrsKey +
//             "','" +
//             this.wrkingDaysKey +
//             "');",
//         };
//       } else if (this.procReportName == "CONFIG_UTILZ_HOUR_DAY") {
//         myArgs = {
//           sql:
//             "call esms_m.r_configuration_dashboard_usage_utilization_month_1('" +
//             this.procFeature +
//             "','" +
//             this.gblFunctions.formatDate(this.procStardate) +
//             "','" +
//             this.gblFunctions.formatDate(this.procEnddate) +
//             "','" +
//             this.wrkingHrsKey +
//             "','" +
//             this.wrkingDaysKey +
//             "');",
//         };
//       } else if (this.procReportName == "LIC_MY_FEATURE_UTLIZ_HOUR_DAY") {
//         myArgs = {
//           sql:
//             "call esms_m.r_license_usage_utilization_month_1('" +
//             this.gblFunctions.getLoggedInUser() +
//             "','" +
//             this.gblFunctions.formatDate(this.procStardate) +
//             "','" +
//             this.gblFunctions.formatDate(this.procEnddate) +
//             "','" +
//             this.procFeature +
//             "','" +
//             this.wrkingHrsKey +
//             "','" +
//             this.wrkingDaysKey +
//             "');",
//         };
//       } else if (this.procReportName == "MULTI_DASH_UTILZ_HOUR_DAY") {
//         myArgs = {
//           sql:
//             "call esms_x.r_dashboard_usage_utilization_month_1('" +
//             this.gblFunctions.formatDate(this.procStardate) +
//             "','" +
//             this.gblFunctions.formatDate(this.procEnddate) +
//             "','" +
//             JSON.stringify(this.reducedData) +
//             "','" +
//             this.selectedRadio +
//             "','" +
//             this.wrkingHrsKey +
//             "','" +
//             this.wrkingDaysKey +
//             "');",
//         };
//       }
//       // else if (this.boolRptTypeOne) {
//       //   myArgs = {
//       //     sql:
//       //       "call esms_m.r_report_view_1_usage_utilization_month_1('" +
//       //       this.gblFunctions.formatDate(this.procStardate) +
//       //       "', '" +
//       //       this.gblFunctions.formatDate(this.procEnddate) +
//       //       "','" +
//       //       JSON.stringify(this.drpdowndata) +
//       //       "','" +
//       //       this.wrkingHrsKey +
//       //       "','" +
//       //       this.wrkingDaysKey +
//       //       "');",
//       //   };
//       // }
//     }

//     this.api.ESEC_LICENSE_POST("post_view_call", myArgs).subscribe((result) => {
//       var dbstatus = result["status"];
//       var FullResult = result["message"];
//       setTimeout(() => {
//         this.reloadKey = "STOP";
//         this.asOn = this.gblFunctions.gblAsOn();
//       }, 20);

//       if (dbstatus != "PASS") {
//         this.chartDBResult = [];
//         this.visibilityCls = "DisplayNone";
//         var DIALOG_COLOR = "re";
//         this.gblFunctions.show_alertdialog(FullResult, DIALOG_COLOR);
//         if (this.chart?.series?.length > 0) {
//           for (let i = this.chart.series?.length - 1; i >= 0; i--) {
//             this.chart.series[i].remove();
//           }
//         }
//         return;
//       }
//       this.visibilityCls = "DisplayFlex";
//       this.chartDBResult = result["message"];
//       this.summaryCalc(this.chartDBResult);
//       this.LoadChart();
//     });
//   }

//   summaryCalc(data) {
//     let licHrs = 0;
//     let utilzHrs = 0;
//     let utilzHrsPercent = 0;
//     let workPercent = 0;
//     let dayPercent = 0;
//     let nz_utilzHrscnt = 0;

//     data.forEach((entry) => {
//       licHrs += entry.license_hours || 0;
//       utilzHrs += entry.used_hours || 0;
//       utilzHrsPercent += entry.p_used_hours || 0;
//       workPercent += entry.p_wp || 0;
//       dayPercent += entry.p_dp || 0;
//       if (entry.p_used_hours > 0) {
//         nz_utilzHrscnt++;
//       }
//     });
//     let lclLbl =
//       this.selectedMenu == "Date"
//         ? "Days Considered : "
//         : "Months Considered : ";

//     this.daysMonthConsidered = lclLbl + data.length;
//     this.utilzedHrsAvg = this.gblFunctions.valueFormat(
//       parseFloat((utilzHrs / data.length).toFixed(3)),
//     ); //no need to check if data.length == 0 as we dont show the rigth side panel if data.length == 0

//     this.utilzedHrsPercentage =
//       licHrs === 0 ? 0 : ((utilzHrs / licHrs) * 100).toFixed(2); //checked licHrs == 0 to avoid

//     this.avgUtilzHrs_per =
//       nz_utilzHrscnt === 0 ? 0 : (utilzHrsPercent / nz_utilzHrscnt).toFixed(2); //checked licHrs == 0 to avoid NaN

//     this.totalLicenseHrs = this.gblFunctions.valueFormat(
//       parseFloat(licHrs.toFixed(3)),
//     );
//     this.totalUtilzedHrs = this.gblFunctions.valueFormat(
//       parseFloat(utilzHrs.toFixed(3)),
//     );
//     this.workPeakPercentage = (workPercent / data.length).toFixed(2);
//     this.dayPeakPercentage = (dayPercent / data.length).toFixed(2);
//   }

//   LoadChart() {
//     let data = this.chartDBResult;
//     let lclArray = [];
//     for (var i = 0; i < data.length; i++) {
//       lclArray.push(Number(data[i].license_hours));
//       lclArray.push(Number(data[i].used_hours));

//       data[i]["month_days"] =
//         data[i]["c_month"] + " (" + data[i]["count_days"] + ") ";
//     }
//     let xAxisVal;
//     if (this.showDayChecked) {
//       xAxisVal = this.selectedMenu == "Date" ? "date" : "month_days";
//     } else {
//       xAxisVal = this.selectedMenu == "Date" ? "date" : "c_month";
//     }
//     // let aryUH: number[] = [];
//     // let aryUH_per: number[] = [];
//     // let aryWA: number[] = [];
//     // let aryWP: number[] = [];
//     // let aryDA: number[] = [];
//     // let aryDP: number[] = [];

//     // for (var i = 0; i < data.length; i++) {
//     //   aryUH.push(Number(data[i]["used_hours"]));
//     //   aryUH_per.push(Number(data[i]["p_used_hours"]));
//     //   aryWA.push(Number(data[i]["p_wa"]));
//     //   aryWP.push(Number(data[i]["p_wp"]));
//     //   aryDA.push(Number(data[i]["p_da"]));
//     //   aryDP.push(Number(data[i]["p_dp"]));
//     // }
//     //USED IN Y AXIS MAX VAL FOR COLUMN CHART
//     const maxAH = Math.max(...lclArray); //max of available hours
//     // const maxAH: number = Number(this.avlblLicenseHrsChart); //Math.max(...aryUH);
//     // const intervalAryUH: number = Math.ceil(maxAH / 11);

//     //FIND THE AVERAGE OF VALUES IN AN ARRAY
//     // this.avgUH = aryUH.reduce((a, b) => a + b, 0) / aryUH.length;
//     // this.avgUH_per = aryUH_per.reduce((a, b) => a + b, 0) / aryUH_per.length;
//     // this.avgWA = aryWA.reduce((a, b) => a + b, 0) / aryWA.length;
//     // this.avgWP = aryWP.reduce((a, b) => a + b, 0) / aryWP.length;
//     // this.avgDA = aryDA.reduce((a, b) => a + b, 0) / aryDA.length;
//     // this.avgDP = aryDP.reduce((a, b) => a + b, 0) / aryDP.length;
//     let objHoliday = [];
//     if (this.selectedMenu == "Date") {
//       objHoliday = data.filter((val) => val.li_holi == "y");
//     }

//     let xAxisLbl = this.selectedMenu == "Date" ? "Date" : "Month";

//     let arrHoliday = objHoliday.map((val) => val[xAxisVal]);
//     const categories = this.gblFunctions.prepareChartData(
//       data,
//       xAxisVal,
//       "string",
//     );

//     const usedHoursData = this.gblFunctions.prepareChartData(
//       data,
//       "used_hours",
//       "float",
//     );
//     const utilizedHoursPercentData = this.gblFunctions.prepareChartData(
//       data,
//       "p_used_hours",
//       "float",
//     );
//     const PercentWorkAg = this.gblFunctions.prepareChartData(
//       data,
//       "p_wa",
//       "float",
//     );
//     const PercentWorkPeak = this.gblFunctions.prepareChartData(
//       data,
//       "p_wp",
//       "float",
//     );
//     const PercentPeakDayAvg = this.gblFunctions.prepareChartData(
//       data,
//       "p_da",
//       "float",
//     );
//     const PercentDayPeak = this.gblFunctions.prepareChartData(
//       data,
//       "p_dp",
//       "float",
//     );
//     const avlHours = this.gblFunctions.prepareChartData(
//       data,
//       "license_hours",
//       "float",
//     );

//     var allCategories: any = [];
//     var utlizHrsData = [];
//     var utlizHrsPerData = [];
//     var allLine2Data = [];
//     var workPeakData = [];
//     var allLine4Data = [];
//     var dayPeakPerData = [];
//     var avlHrsData = [];

//     if (this.workingDayChecked) {
//       let filteredData = data;

//       if (this.selectedMenu == "Date") {
//         filteredData = data.filter((item) => item.li_holi === "n");
//       }
//       filteredData.forEach((item) => {
//         allCategories.push(item[xAxisVal] || "");
//         utlizHrsData.push(item.used_hours || 0);

//         utlizHrsPerData.push(item.p_used_hours || 0);
//         // allLine2Data.push(item.p_wa || 0);
//         workPeakData.push(item.p_wp || 0);
//         // allLine4Data.push(item.p_da || 0);
//         dayPeakPerData.push(item.p_dp || 0);
//         avlHrsData.push(item.license_hours || 0);
//       });
//     } else {
//       allCategories = categories;
//       utlizHrsData = usedHoursData;

//       utlizHrsPerData = utilizedHoursPercentData;
//       // allLine2Data = PercentWorkAg;
//       workPeakData = PercentWorkPeak;
//       // allLine4Data = PercentPeakDayAvg;
//       dayPeakPerData = PercentDayPeak;
//       avlHrsData = avlHours;
//     }

//     // const initialIndex: number[] = [];
//     // var initialInterval = this.gblFunctions.getModForChart(data);
//     // for (let i = 0; i < allCategories.length; i++) {
//     //   if (i % initialInterval === 0 || i === allCategories.length - 1) {
//     //     initialIndex.push(i);
//     //   }
//     // }

//     // const initialCategories = [];
//     // const initialBarData = [];
//     // const initialLineData = [];
//     // const initialWorkAgData = [];
//     // const initialWorkPeakData = [];
//     // const initialPeakDayAvgData = [];
//     // const initialDayPeakData = [];
//     // const initialAvlHoursData = [];

//     // for (let i = 0; i < initialIndex.length; i++) {
//     //   const index = initialIndex[i];
//     //   initialCategories.push(allCategories[index]);
//     //   initialBarData.push(utlizHrsData[index]);
//     //   initialLineData.push(utlizHrsPerData[index]);
//     //   initialWorkAgData.push(allLine2Data[index]);
//     //   initialWorkPeakData.push(workPeakData[index]);
//     //   initialPeakDayAvgData.push(allLine4Data[index]);
//     //   initialDayPeakData.push(dayPeakPerData[index]);
//     //   initialAvlHoursData.push(avlHrsData[index]);
//     // }
//     // this.initial_Categories = JSON.parse(JSON.stringify(initialCategories));
//     // this.initial_bar_data = JSON.parse(JSON.stringify(initialBarData));
//     // this.initial_line1_data = JSON.parse(JSON.stringify(initialLineData));
//     // this.initial_line2_data = JSON.parse(JSON.stringify(initialWorkAgData));
//     // this.initial_line3_data = JSON.parse(JSON.stringify(initialWorkPeakData));
//     // this.initial_line4_data = JSON.parse(JSON.stringify(initialPeakDayAvgData));
//     // this.initial_line5_data = JSON.parse(JSON.stringify(initialDayPeakData));
//     // this.initial_line6_data = JSON.parse(JSON.stringify(initialAvlHoursData));
//     let me = this;

//     this.chartOptions = {
//       chart: {
//         type: "column",
//         zoomType: "x",
//         // events: {
//         //   selection: (event) => {
//         //     if (!event.resetSelection) {
//         //       let minIndex = Math.ceil(event.xAxis[0].min);
//         //       let maxIndex = Math.floor(event.xAxis[0].max);

//         //       const chart = event.target;

//         //       const minCategory = chart.xAxis[0].categories[minIndex];
//         //       const maxCategory = chart.xAxis[0].categories[maxIndex];

//         //       const db_MinIndex = allCategories.indexOf(minCategory);
//         //       const db_MaxIndex = allCategories.indexOf(maxCategory);

//         //       let newCategories = allCategories.slice(
//         //         db_MinIndex,
//         //         db_MaxIndex + 1
//         //       );
//         //       let newData = usedHoursData.slice(db_MinIndex, db_MaxIndex + 1);
//         //       let newLineData = utilizedHoursPercentData.slice(
//         //         db_MinIndex,
//         //         db_MaxIndex + 1
//         //       );
//         //       let newWorkAgData = PercentWorkAg.slice(
//         //         db_MinIndex,
//         //         db_MaxIndex + 1
//         //       );
//         //       let newWorkPeakData = PercentWorkPeak.slice(
//         //         db_MinIndex,
//         //         db_MaxIndex + 1
//         //       );
//         //       let newPeakDayAvgData = PercentPeakDayAvg.slice(
//         //         db_MinIndex,
//         //         db_MaxIndex + 1
//         //       );
//         //       let newDayPeakData = PercentDayPeak.slice(
//         //         db_MinIndex,
//         //         db_MaxIndex + 1
//         //       );
//         //       let newAvlHoursData = avlHours.slice(
//         //         db_MinIndex,
//         //         db_MaxIndex + 1
//         //       );

//         //       if (newCategories.length > this.interval) {
//         //         let interval = this.gblFunctions.getModForChart(newCategories);
//         //         let filteredCategories = [];
//         //         let filteredData = [];
//         //         let filteredLineData = [];
//         //         let filteredWorkAgData = [];
//         //         let filteredWorkPeakData = [];
//         //         let filteredPeakDayAvgData = [];
//         //         let filteredDayPeakData = [];
//         //         let filteredAvlHoursData = [];

//         //         for (let i = 0; i < newCategories.length; i++) {
//         //           if (i % interval === 0 || i === newCategories.length - 1) {
//         //             filteredCategories.push(newCategories[i]);
//         //             filteredData.push(newData[i]);
//         //             filteredLineData.push(newLineData[i]);
//         //             filteredWorkAgData.push(newWorkAgData[i]);
//         //             filteredWorkPeakData.push(newWorkPeakData[i]);
//         //             filteredPeakDayAvgData.push(newPeakDayAvgData[i]);
//         //             filteredDayPeakData.push(newDayPeakData[i]);
//         //             filteredAvlHoursData.push(newAvlHoursData[i]);
//         //           }
//         //         }

//         //         newCategories = filteredCategories;
//         //         newData = filteredData;
//         //         newLineData = filteredLineData;
//         //         newWorkAgData = filteredWorkAgData;
//         //         newWorkPeakData = filteredWorkPeakData;
//         //         newPeakDayAvgData = filteredPeakDayAvgData;
//         //         newDayPeakData = filteredDayPeakData;
//         //         newAvlHoursData = filteredAvlHoursData;
//         //       }

//         //       chart.xAxis[0].setCategories([...newCategories], false);
//         //       chart.series[0].setData([...newData], false);
//         //       chart.series[1].setData([...newLineData], false);
//         //       // chart.series[2].setData([...newWorkAgData], false);
//         //       chart.series[2].setData([...newWorkPeakData], false);
//         //       // chart.series[4].setData([...newPeakDayAvgData], false);
//         //       chart.series[3].setData([...newDayPeakData], false);
//         //       chart.series[4].setData([...newAvlHoursData], false);

//         //       chart.redraw();
//         //       chart.showResetZoom();
//         //       return false;
//         //     } else {
//         //       const chart = event.target;
//         //       chart.xAxis[0].setCategories([...this.initial_Categories], false);
//         //       chart.series[0].setData([...this.initial_bar_data], false);
//         //       chart.series[1].setData([...this.initial_line1_data], false);
//         //       // chart.series[2].setData([...this.initial_line2_data], false);
//         //       chart.series[2].setData([...this.initial_line3_data], false);
//         //       // chart.series[4].setData([...this.initial_line4_data], false);
//         //       chart.series[3].setData([...this.initial_line5_data], false);
//         //       chart.series[4].setData([...this.initial_line6_data], false);

//         //       chart.redraw();
//         //       setTimeout(() => {
//         //         document
//         //           .querySelectorAll(".highcharts-reset-zoom")
//         //           .forEach((btn) => {
//         //             btn.remove();
//         //           });
//         //       }, 50);
//         //     }
//         //   },
//         // },
//       },
//       credits: {
//         enabled: false,
//       },
//       tooltip: {
//         formatter: function () {
//           let value = this.y;
//           const thousand = 1000;
//           const million = 1000000;
//           const billion = 1000000000;
//           const trillion = 1000000000000;
//           const quadrillion = 1000000000000000;

//           let lclVal;

//           if (value < thousand) {
//             lclVal = value;
//           } else if (value >= thousand && value < million) {
//             lclVal = (value / thousand).toFixed(1) + " K";
//           } else if (value >= million && value < billion) {
//             lclVal = (value / million).toFixed(1) + " M";
//           } else if (value >= billion && value < trillion) {
//             lclVal = (value / billion).toFixed(1) + " B";
//           } else if (value >= trillion && value < quadrillion) {
//             lclVal = (value / trillion).toFixed(1) + " T";
//           } else {
//             lclVal = value;
//           }

//           return `<span style="color:${this.color}">\u25CF</span> <b>${this.x}</b><br/>${this.series.name}: <b>${lclVal}</b>`;
//         },
//         useHTML: true,
//         shared: false,
//       },

//       plotOptions: {
//         series: {
//           groupPadding: 0.09,
//           pointPadding: 0.09,
//           marker: {
//             enabled: true,
//             symbol: "circle",
//             radius: 3,
//           },
//           animation: {
//             duration: 0,
//           },
//           dataLabels: {
//             enabled: this.show_label,
//             allowOverlap: this.allowOverlap,
//           },
//         },
//       },
//       xAxis: {
//         crosshair: {
//           width: 1,
//           color: "grey",
//         },
//         title: { text: xAxisLbl },
//         categories: allCategories,
//         labels: {
//           useHTML: true,

//           formatter: function () {
//             return arrHoliday.includes(this.value)
//               ? `<span style="color: red; ">${this.value}</span>`
//               : this.value;
//           },
//         },
//         gridLineWidth: 1,
//       },

//       yAxis: [
//         {
//           title: { text: "Hours" },
//           min: 0,
//           max: maxAH * 1.1,
//           maxPadding: 0.2, //  More space at the top
//           // tickInterval: intervalAryUH,
//           endOnTick: false,
//           gridLineColor: "0xFF",
//           crosshair: {
//             width: 1,
//             color: "grey",
//           },
//           labels: {
//             formatter: function () {
//               // Format the value based on the new logic

//               let value;

//               // The value to format
//               value = me.valueFormat(this.value);
//               return value == 0 ? "" : value;
//             },
//           },
//         },
//         {
//           title: { text: "Percentage", rotation: -90 },
//           min: 0,
//           max: 110,
//           maxPadding: 0.2, //  More space at the top
//           endOnTick: false,
//           tickInterval: 10,
//           // gridLineWidth: 1,
//           alternateGridColor: "#fbfbfb",
//           //  gridLineColor: '#C8C8C8',
//           gridLineDashStyle: "longdash",
//           opposite: true,
//           crosshair: {
//             width: 1,
//             color: "grey",
//           },
//           labels: {
//             formatter: function () {
//               let thisVar = this;
//               let val = thisVar.value + "%";
//               return val === 110 + "%" || val === 0 + "%" ? "" : val;
//             },
//           },
//         },
//       ],

//       series: [
//         {
//           name: "Utilized Hours",
//           data: utlizHrsData,
//           color: "#46C2CB",
//           type: "column",
//           visible: true,
//           lineWidth: 1,
//           animation: {
//             duration: 0,
//           },
//           dataLabels: {
//             style: {
//               textOutline: "0px transparent", // Alternative way to remove outline
//               fontSize: "12px",
//             },
//             formatter: function () {
//               const currentIndex = this.point.index;
//               const currentValue = this.y;
//               const previousPoint = this.series.data[currentIndex - 1];
//               const previousValue = previousPoint ? previousPoint.y : null;

//               if (currentValue !== previousValue) {
//                 return me.gblFunctions.valueFormatChart(currentValue);
//               }
//               return null;
//             },
//           },
//         },
//         {
//           name: "Utilized Hours (%)",
//           data: utlizHrsPerData,
//           color: "#FF5733",
//           type: "line",
//           visible: true,
//           lineWidth: 1,
//           yAxis: 1,
//           animation: {
//             duration: 0,
//           },
//           marker: { enabled: true },
//           dataLabels: {
//             style: {
//               textOutline: "0px transparent", // Alternative way to remove outline
//               fontSize: "12px",
//             },
//             borderRadius: 3,
//             backgroundColor: "rgba(255, 87, 51, .3)",
//             y: -6,
//             formatter: function () {
//               const currentIndex = this.point.index;
//               const currentValue = this.y;
//               const previousPoint = this.series.data[currentIndex - 1];
//               const previousValue = previousPoint ? previousPoint.y : null;
//               let thisVar = this;

//               if (currentValue !== previousValue) {
//                 return (
//                   '<span style="font-weight: 500;">' + thisVar.y + "</span>"
//                 );
//               }
//               return null;
//             },
//           },
//         },

//         {
//           name: "Work Peak (%)",
//           data: workPeakData,
//           color: this.gblFunctions.WP_BG_COLOR,
//           type: "line",
//           visible: false,
//           lineWidth: 1,
//           yAxis: 1,
//           animation: {
//             duration: 0,
//           },
//           marker: { enabled: true },
//           dataLabels: {
//             style: {
//               textOutline: "0px transparent", // Alternative way to remove outline
//               fontSize: "12px",
//             },
//             borderRadius: 3,
//             backgroundColor: "rgba(255, 69, 0, .3)",

//             y: -6,
//             formatter: function () {
//               const currentIndex = this.point.index;
//               const currentValue = this.y;
//               const previousPoint = this.series.data[currentIndex - 1];
//               const previousValue = previousPoint ? previousPoint.y : null;
//               let thisVar = this;

//               if (currentValue !== previousValue) {
//                 return (
//                   '<span style="font-weight: 500;">' + thisVar.y + "</span>"
//                 );
//               }
//               return null;
//             },
//           },
//         },

//         {
//           name: "Day Peak (%)",
//           data: dayPeakPerData,
//           color: this.gblFunctions.DP_BG_COLOR,
//           type: "line",
//           yAxis: 1,
//           visible: false,
//           lineWidth: 1,
//           animation: {
//             duration: 0,
//           },
//           marker: { enabled: true },
//           dataLabels: {
//             style: {
//               textOutline: "0px transparent", // Alternative way to remove outline
//               fontSize: "12px",
//             },
//             borderRadius: 3,
//             backgroundColor: "rgba(20, 20, 225, .3)",

//             y: -6,
//             formatter: function () {
//               const currentIndex = this.point.index;
//               const currentValue = this.y;
//               const previousPoint = this.series.data[currentIndex - 1];
//               const previousValue = previousPoint ? previousPoint.y : null;
//               let thisVar = this;

//               if (currentValue !== previousValue) {
//                 return (
//                   '<span style="font-weight: 500;">' + thisVar.y + "</span>"
//                 );
//               }
//               return null;
//             },
//           },
//         },
//         {
//           name: "Available Hours",
//           data: avlHrsData,
//           color: "#0000FF",
//           type: "line",
//           yAxis: 0,
//           visible: true,
//           lineWidth: 1,
//           animation: {
//             duration: 0,
//           },
//           marker: { enabled: true },
//           dataLabels: {
//             style: {
//               textOutline: "0px transparent", // Alternative way to remove outline
//               fontSize: "12px",
//             },
//             borderRadius: 3,
//             backgroundColor: "rgba(0, 0, 255, .3)",

//             y: -6,

//             formatter: function () {
//               const currentIndex = this.point.index;
//               const currentValue = this.y;
//               const previousPoint = this.series.data[currentIndex - 1];
//               const previousValue = previousPoint ? previousPoint.y : null;
//               let thisVar = this;
//               if (currentValue !== previousValue) {
//                 return (
//                   '<span style="font-weight: 500;">' +
//                   me.gblFunctions.valueFormatChart(thisVar.y) +
//                   "</span>"
//                 );
//               }
//               return null;
//             },
//           },
//         },
//       ],

//       exporting: {
//         enabled: true,
//         menuItemDefinitions: {
//           showhidelabels: {
//             onclick: () => {
//               if (this.showHideLabel == "Hide Label") {
//                 this.show_label = false;
//                 this.showHideLabel = "Show Label";
//                 this.chart?.series.forEach((s) => {
//                   s.update({
//                     dataLabels: {
//                       enabled: false,
//                     },
//                   });
//                 });
//               } else {
//                 this.showHideLabel = "Hide Label";
//                 this.show_label = true;

//                 this.chart?.series.forEach((s) => {
//                   s.update({
//                     dataLabels: {
//                       enabled: true,
//                     },
//                   });
//                 });
//               }
//               this.chart?.update({
//                 exporting: {
//                   menuItemDefinitions: {
//                     showhidelabels: {
//                       text: this.showHideLabel,
//                     },
//                   },
//                 },
//               });
//             },
//             text: this.showHideLabel,
//           },
//           toggleoverlap: {
//             onclick: () => {
//               this.allowOverlap = this.gblFunctions.chartToggleOverlap(
//                 this.chart,
//                 this.allowOverlap,
//               );
//             },
//             text: this.allowOverlap ? "Disable Overlap" : "Enable Overlap",
//           },

//           // downloadCSV: {
//           //   onclick: () => {
//           //     this.gblFunctions.chartDownloadCsv(data);
//           //   },
//           // },
//         },
//         buttons: this.gblFunctions.HighChartMenu,
//       },
//     };
//   }

//   valueFormat(value: any) {
//     var thousand = 1000;
//     var million = 1000000;
//     var billion = 1000000000;
//     var trillion = 1000000000000;
//     let lclVal;
//     if (value >= thousand && value <= 1000000) {
//       lclVal = (value / thousand).toFixed(1) + " K";
//       return lclVal;
//     } else if (value >= million && value <= billion) {
//       lclVal = (value / million).toFixed(1) + " M";
//       return lclVal;
//     } else if (value >= billion && value <= trillion) {
//       lclVal = (value / billion).toFixed(1) + " B";
//       return lclVal;
//     } else if (value > trillion) {
//       lclVal = (value / trillion).toFixed(1) + " T";
//       return lclVal;
//     } else {
//       lclVal = value;
//       return lclVal;
//     }
//   }

//   onWindowResize() {}

//   //SHARE STARTS

//   @ViewChild("sharePopup") sharePopup: TemplateRef<any>;
//   public jData: any;
//   async onShareClk() {
//     let mainMenuName = this.data?.shareInfo.mainMenu;
//     let subMenuName = this.data?.shareInfo.subMenu;
//     let inputData = this.data;

//     inputData["startdate"] = this.procStardate;
//     inputData["enddate"] = this.procEnddate;

//     //ONCE POPUP CLOSE => GRIDAPI CHANGED TO UNDEFINED..THEREFORE WE COLLECT THE GRIDSTATE FROM INDEXEDDB..THE COLUMNS CHECKBOX CHANGE THE INDEXDB UPDATED

//     const gridNames = [
//       "divn",
//       "dept",
//       "g_name",
//       "popup_divn",
//       "popup_dept",
//       "popup_g_name",
//     ];

//     const gridPreferences: Record<string, any> = {};

//     for (const grid of gridNames) {
//       gridPreferences[`g_${grid}`] = await this.gblFunctions.getGridPreference(
//         `g_${grid}`,
//         this.componentName,
//       );
//     }
//     //STORING UI STATES
//     let uiStateObj = this.getUiStateObj();
//     gridPreferences["ui_state"] = uiStateObj;
//     inputData[this.componentName] = gridPreferences;

//     let menuArgs = inputData;

//     this.jData = {
//       user: this.gblFunctions.getLoggedInUser(),
//       mainMenuName,
//       subMenuName,
//       menuArgs,
//       userPref: this.gblFunctions.gblUserPrefObj,
//     };
//     var element = this.elem.nativeElement.querySelector("#onshare");
//     var rect: any = element.getBoundingClientRect();

//     const bodyRect = document.body.getBoundingClientRect();

//     const left = rect.left - bodyRect.left;
//     const top = rect.top - bodyRect.top;

//     this.dialog.open(this.sharePopup, {
//       height: "auto",
//       width: "270px",
//       position: {
//         left: left - 235 + "px",
//         top: top + Number(35) + "px",
//       },
//       backdropClass: "no-backdrop",
//     });
//   }

//   //SHARE ENDS

//   getUiStateObj() {
//     let obj = {
//       rangeradioval: this.selectedMenu, //DATE/MONTH
//       hrsradioval: this.hrs_usage_FormGroup.get("frmCtrlhrs")?.value, //24,WORKING
//       wrkgdaybool: this.workingDayChecked, //WORKING DAY
//       newcalbool: this.newcalcChecked, //NEW CALCULATION
//       showmonbool: this.showDayChecked, //SHOW MONTHS
//       gridradioval: this.radioValue, // GRID RADIO
//     };

//     return obj;
//   }
//   onFilterChange() {
//     let filteredData = [];
//     if (this.gridApiPopup) {
//       filteredData = [];
//       this.gridApiPopup.forEachNodeAfterFilterAndSort((node) => {
//         filteredData.push(node.data);
//       });
//     }
//     this.toolBarTitlesTotal =
//       "Distinct Users : " +
//       this.gblFunctions.getDistinctCount(filteredData, "user_id");
//   }
// }
