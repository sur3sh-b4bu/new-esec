// import {
//   Component,
//   ElementRef,
//   HostListener,
//   TemplateRef,
//   ViewChild,
// } from "@angular/core";
// import { MatDialog } from "@angular/material/dialog";
// import { ApiService } from "src/app/api/api.service";
// import { TabactionService } from "src/app/api/tabaction.service";
// import { labeldictionary } from "../../../../../commonLabels";
// import { dictionary } from "../../../../../dictionary";
// import { gblFunctions } from "../../../../../gblfunction";
// import * as Highcharts from "highcharts";

// import HighchartsBoost from "highcharts/modules/boost";
// HighchartsBoost(Highcharts);

// import Bellcurve from "highcharts/modules/histogram-bellcurve";
// Bellcurve(Highcharts);

// import HighchartsMore from "highcharts/highcharts-more";
// HighchartsMore(Highcharts);

// import Annotations from "highcharts/modules/annotations";
// import { FormBuilder } from "@angular/forms";
// Annotations(Highcharts);

// @Component({
//   selector: "app-ev3-lic-org-utilz-scatter",
//   templateUrl: "./ev3-lic-org-utilz-scatter.component.html",
//   styleUrls: ["./ev3-lic-org-utilz-scatter.component.css"],
// })
// export class Ev3LicOrgUtilzScatterComponent {
//   public boolDP: boolean = true;
//   public boolDA: boolean = false;
//   public boolWP: boolean = false;
//   public boolWA: boolean = false;

//   public boolISSUED: boolean = true;
//   public showISSUED: boolean = true; // This is to show ISSUED div

//   public boolDPM: boolean = false;
//   public boolDAM: boolean = false;
//   public boolWPM: boolean = false;
//   public boolWAM: boolean = false;
//   public boolWorkingDay: boolean = false;

//   public data = this.api.SPArgs.getValue();
//   public intScreenHeight: number = 0;
//   public screenHeight: any = "0px";

//   public dbResult: any = [];
//   public utilzdropDowndata: string[] = ["Value", "Percentage"];
//   public showHideLabel: string = "Hide Label";

//   public utilzFormGroup: any = this.fb.group({
//     frmCtrlUtilzVal: ["Value"],
//   });

//   public chart;
//   public chartCallback;
//   public chartOptions;

//   public valWA: any;
//   public valWP: any;
//   public valDA: any;
//   public valDP: any;

//   public valWAM: any;
//   public valWPM: any;
//   public valDAM: any;
//   public valDPM: any;

//   public labelWA = "";
//   public labelWP = "";
//   public labelDA = "";
//   public labelDP = "";

//   public labelWAM = "";
//   public labelWPM = "";
//   public labelDAM = "";
//   public labelDPM = "";
//   public flagChart: boolean = false;
//   public labelArgs: any[] = [];
//   public dbLabelData: any;
//   public chartSource = [];
//   public holidayData = [];

//   public utilzVal: any = "Value";
//   public toolBarTitles: string;

//   public reloadKey: string = "STOP";
//   public asOn: string;
//   constructor(
//     public api: ApiService,
//     public gblFunctions: gblFunctions,
//     public dictionary: dictionary,
//     public elem: ElementRef,
//     public dialog: MatDialog,
//     private Tabaction: TabactionService,
//     public labeldictionary: labeldictionary,
//     private fb: FormBuilder,
//   ) {
//     const self = this;
//     // saving highchart reference
//     this.chartCallback = (chart) => {
//       self.chart = chart;
//     };
//   }

//   public util_scatter_scroll: Boolean = false;
//   public util_scatter_LeftIcon: boolean = false;
//   public util_scatter_RightIcon: boolean = true;
//   // SUMMARY MONTH TOOLBAR
//   @ViewChild("Util_scatter_ToolBar", { static: true })
//   Util_scatter_ToolBar!: ElementRef;

//   @HostListener("window:resize", ["$event"])
//   onResize(event: any) {
//     let result_summary = this.gblFunctions.getToolBarStatus(
//       this.Util_scatter_ToolBar,
//     );

//     if (result_summary.id == this.Util_scatter_ToolBar) {
//       this.util_scatter_scroll = result_summary.scrollIcon;
//     }
//     if (this.util_scatter_scroll) {
//       this.util_scatter_LeftIcon = false;
//       this.util_scatter_RightIcon = true;
//     }
//   }

//   scatter_previousClick() {
//     this.gblFunctions
//       .gbl_summary_previousClick(this.Util_scatter_ToolBar)
//       .then((result) => {
//         this.util_scatter_LeftIcon = result.left;
//         this.util_scatter_RightIcon = result.right;
//       })
//       .catch((error) => {
//         console.error("Error in gbl_summary_nextClick:", error);
//       });
//   }
//   scatter_nextClick() {
//     this.gblFunctions
//       .gbl_summary_nextClick(this.Util_scatter_ToolBar)
//       .then((result) => {
//         this.util_scatter_LeftIcon = result.left;
//         this.util_scatter_RightIcon = result.right;
//       })
//       .catch((error) => {
//         console.error("Error in gbl_summary_nextClick:", error);
//       });
//   }
//   public isLoadingUtilz = false;
//   public visibilityLegendDiv = "visibilityHidden";

//   ngOnInit(): void {
//     this.screenHeight = this.gblFunctions.getScreenHeight() - 110 + "px";
//     this.initToolbarTitle();

//     this.initLables();
//     this.loadLabelData("y");
//   }

//   ngAfterViewInit() {}

//   initLables() {
//     this.labelArgs = [
//       {
//         tooltip: this.dictionary.TYPE,
//         value: "Scatter",
//       },
//       {
//         tooltip: this.dictionary.SOFTWARE,
//         value: this.procSoftware,
//       },
//       {
//         tooltip: this.dictionary.SERVER,
//         value: this.procServer,
//       },
//       {
//         tooltip: this.dictionary.FEATURE,
//         value: this.procFeature,
//       },
//       {
//         tooltip: "Start Date - End Date",
//         value: this.procStartDate + " - " + this.procEndDate,
//       },
//       {
//         tooltip: "Start Time - End Time",
//         value: this.procStartTime + " - " + this.procEndTime,
//       },
//       {
//         tooltip: this.dictionary.HEADER_LAST_ISSUED_TITLE,
//         value:
//           this.dictionary.LAST_ISSUED_TITLE +
//           " " +
//           this.gblFunctions.numberWithCommas(this.data.latest_issued),
//       },
//     ];
//   }

//   public procSoftware: any = this.data.software;
//   public procFeature: any = this.data.feature;
//   public procServer: any = this.data.server;
//   public procLicense: any = this.data.license;
//   public procDivison: any = this.data.division;
//   public procGroupType: any = this.data.grouptype;
//   public procGroupName: any = this.data.groupname;
//   public procStartDate: any = this.data.startdate;
//   public procEndDate: any = this.data.enddate;
//   public procStartTime: any = this.data.starttime;
//   public procEndTime: any = this.data.endtime;

//   public procReportName: any = this.data.reportname;
//   public procWorkingHrs: any = this.data.workinghrs;

//   public procDepartment: any = this.data.department;

//   initToolbarTitle() {
//     if (
//       this.data.reportName == "Lic_Org_Scatter" ||
//       this.data.reportName == "My_Report_Server_Scatter" ||
//       this.data.reportName == "My_Report_Feature_Scatter"
//     ) {
//       this.toolBarTitles =
//         "Scatter, " +
//         this.procSoftware +
//         ", " +
//         this.procServer +
//         ", " +
//         this.procFeature +
//         ", " +
//         this.procStartDate +
//         " To " +
//         this.procEndDate +
//         ", " +
//         this.procStartTime +
//         " - " +
//         this.procEndTime +
//         ", Last Issued : " +
//         this.gblFunctions.numberWithCommas(this.data.latest_issued);
//     } else if (
//       this.data.reportName == "Lic_Divn_Scatter" ||
//       this.data.reportName == "My_Report_Divn_Scatter"
//     ) {
//       this.toolBarTitles =
//         "Scatter, " +
//         this.procSoftware +
//         ", " +
//         this.procServer +
//         ", " +
//         this.procFeature +
//         ", " +
//         this.procDivison +
//         ", " +
//         this.procStartDate +
//         " To " +
//         this.procEndDate +
//         ", " +
//         this.procStartTime +
//         " - " +
//         this.procEndTime +
//         ", Last Issued : " +
//         this.gblFunctions.numberWithCommas(this.data.latest_issued);
//     } else if (
//       this.data.reportName == "Lic_Dept_Scatter" ||
//       this.data.reportName == "My_Report_Dept_Scatter"
//     ) {
//       this.toolBarTitles =
//         "Scatter, " +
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
//         this.procStartDate +
//         " To " +
//         this.procEndDate +
//         ", " +
//         this.procStartTime +
//         " - " +
//         this.procEndTime +
//         ", Last Issued : " +
//         this.gblFunctions.numberWithCommas(this.data.latest_issued);
//     } else if (
//       this.data.reportName == "Lic_Group_Scatter" ||
//       this.data.reportName == "My_Report_Group_Scatter"
//     ) {
//       this.toolBarTitles =
//         "Scatter, " +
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
//         this.procStartDate +
//         " To " +
//         this.procEndDate +
//         ", " +
//         this.procStartTime +
//         " - " +
//         this.procEndTime +
//         ", Last Reserved : " +
//         this.gblFunctions.numberWithCommas(this.data.last_reserved);
//     }
//   }

//   loadLabelData(holiday) {
//     this.isLoadingUtilz = true;
//     this.visibilityLegendDiv = "visibilityHidden";

//     setTimeout(() => {
//       this.reloadKey = "START";
//       this.Tabaction.SPINNER_STATE.next(1); // SHOW SPINNER
//     }, 10);

//     var myArgs;

//     if (
//       this.data.reportName == "Lic_Org_Scatter" ||
//       this.data.reportName == "My_Report_Server_Scatter" ||
//       this.data.reportName == "My_Report_Feature_Scatter"
//     ) {
//       myArgs = {
//         sql:
//           "call esms_m.r_organization_utilization_scatter_avg('" +
//           this.procServer +
//           "','" +
//           this.procLicense +
//           "','" +
//           this.gblFunctions.formatDate(this.procStartDate) +
//           "','" +
//           this.gblFunctions.formatDate(this.procEndDate) +
//           "','" +
//           this.procStartTime +
//           "','" +
//           this.procEndTime +
//           "','" +
//           holiday +
//           "');",
//       };
//     } else if (
//       this.data.reportName == "Lic_Divn_Scatter" ||
//       this.data.reportName == "My_Report_Divn_Scatter"
//     ) {
//       myArgs = {
//         sql:
//           "call esms_m.r_division_utilization_scatter_avg('" +
//           this.procServer +
//           "','" +
//           this.procLicense +
//           "','" +
//           this.procDivison +
//           "','" +
//           this.gblFunctions.formatDate(this.procStartDate) +
//           "','" +
//           this.gblFunctions.formatDate(this.procEndDate) +
//           "','" +
//           this.procStartTime +
//           "','" +
//           this.procEndTime +
//           "','" +
//           holiday +
//           "');",
//       };
//     } else if (
//       this.data.reportName == "Lic_Dept_Scatter" ||
//       this.data.reportName == "My_Report_Dept_Scatter"
//     ) {
//       myArgs = {
//         sql:
//           "call esms_m.r_department_utilization_scatter_avg('" +
//           this.procServer +
//           "','" +
//           this.procLicense +
//           "','" +
//           this.procDivison +
//           "','" +
//           this.data.department +
//           "','" +
//           this.gblFunctions.formatDate(this.procStartDate) +
//           "','" +
//           this.gblFunctions.formatDate(this.procEndDate) +
//           "','" +
//           this.procStartTime +
//           "','" +
//           this.procEndTime +
//           "','" +
//           holiday +
//           "');",
//       };
//     } else if (
//       this.data.reportName == "Lic_Group_Scatter" ||
//       this.data.reportName == "My_Report_Group_Scatter"
//     ) {
//       myArgs = {
//         sql:
//           "call esms_m.r_group_utilization_scatter_avg('" +
//           this.procServer +
//           "','" +
//           this.procLicense +
//           "','" +
//           this.procGroupType +
//           "','" +
//           this.procGroupName +
//           "','" +
//           this.gblFunctions.formatDate(this.procStartDate) +
//           "','" +
//           this.gblFunctions.formatDate(this.procEndDate) +
//           "','" +
//           this.procStartTime +
//           "','" +
//           this.procEndTime +
//           "','" +
//           holiday +
//           "');",
//       };
//     }

//     this.api.ESEC_LICENSE_POST("post_view_call", myArgs).subscribe((result) => {
//       let res = result["message"];
//       var dbstatus = result["status"];

//       if (dbstatus != "PASS") {
//         this.dbLabelData = [];
//       } else {
//         this.dbLabelData = res;
//       }

//       setTimeout(() => {
//         this.loadData(holiday);
//       }, 100);
//     });
//   }

//   refresh() {
//     let args = this.gblFunctions.updatePeriods();
//     this.checkBoxDefaultToggle();
//     this.resetPlotLine();
//     this.boolWorkingDay = false;
//     this.procStartDate = args.sDate;
//     this.procEndDate = args.eDate;
//     this.procStartTime = args.sTime;
//     this.procEndTime = args.eTime;
//     this.initToolbarTitle();
//     this.loadLabelData("y");
//   }

//   loadData(holiday) {
//     var myArgs;

//     if (
//       this.data.reportName == "Lic_Org_Scatter" ||
//       this.data.reportName == "My_Report_Server_Scatter" ||
//       this.data.reportName == "My_Report_Feature_Scatter"
//     ) {
//       myArgs = {
//         sql:
//           "call esms_m.r_organization_utilization_scatter('" +
//           this.procServer +
//           "','" +
//           this.procLicense +
//           "','" +
//           this.gblFunctions.formatDate(this.procStartDate) +
//           "','" +
//           this.gblFunctions.formatDate(this.procEndDate) +
//           "','" +
//           holiday +
//           "');",
//       };
//     } else if (
//       this.data.reportName == "Lic_Divn_Scatter" ||
//       this.data.reportName == "My_Report_Divn_Scatter"
//     ) {
//       myArgs = {
//         sql:
//           "call esms_m.r_division_utilization_scatter('" +
//           this.procServer +
//           "','" +
//           this.procLicense +
//           "','" +
//           this.procDivison +
//           "','" +
//           this.gblFunctions.formatDate(this.procStartDate) +
//           "','" +
//           this.gblFunctions.formatDate(this.procEndDate) +
//           "','" +
//           holiday +
//           "');",
//       };
//     } else if (
//       this.data.reportName == "Lic_Dept_Scatter" ||
//       this.data.reportName == "My_Report_Dept_Scatter"
//     ) {
//       myArgs = {
//         sql:
//           "call esms_m.r_department_utilization_scatter('" +
//           this.procServer +
//           "','" +
//           this.procLicense +
//           "','" +
//           this.procDivison +
//           "','" +
//           this.procDepartment +
//           "','" +
//           this.gblFunctions.formatDate(this.procStartDate) +
//           "','" +
//           this.gblFunctions.formatDate(this.procEndDate) +
//           "','" +
//           holiday +
//           "');",
//       };
//     } else if (
//       this.data.reportName == "Lic_Group_Scatter" ||
//       this.data.reportName == "My_Report_Group_Scatter"
//     ) {
//       myArgs = {
//         sql:
//           "call esms_m.r_group_utilization_scatter('" +
//           this.procServer +
//           "','" +
//           this.procLicense +
//           "','" +
//           this.procGroupType +
//           "','" +
//           this.procGroupName +
//           "','" +
//           this.gblFunctions.formatDate(this.procStartDate) +
//           "','" +
//           this.gblFunctions.formatDate(this.procEndDate) +
//           "','" +
//           holiday +
//           "');",
//       };
//     }

//     this.api.ESEC_LICENSE_POST("post_view_call", myArgs).subscribe((result) => {
//       let res = result["message"];
//       var dbstatus = result["status"];

//       if (dbstatus != "PASS") {
//         var DIALOG_COLOR = "re";
//         this.gblFunctions.show_alertdialog(res, DIALOG_COLOR);

//         setTimeout(() => {
//           this.dbResult = [];
//           this.reloadKey = "STOP";
//           this.asOn = this.gblFunctions.gblAsOn();
//           this.Tabaction.SPINNER_STATE.next(false);
//           this.visibilityLegendDiv = "visibilityHidden";
//         }, 20);

//         this.isLoadingUtilz = false;
//         return;
//       }

//       this.dbResult = res;

//       let UTCArray = this.dbResult.map((e) => {
//         const [hh, mm] = e.c_time.split(":").map(Number);
//         let obj = {
//           utctimestamp: hh * 60 + mm,
//           // Number(
//           //   Date.parse(
//           //     "Sat Aug 19 2023 " +
//           //       e.c_time +
//           //       ":00 GMT+0530 (India Standard Time)",
//           //   ),
//           // ),
//           value: e[this.utilzVal == "Percentage" ? "p_qty_u" : "qty_u"],
//           issued: e.qty_i,
//           holiday: e.holi_date,
//         };
//         return obj;
//       });

//       this.chartSource = UTCArray.sort(function (a, b) {
//         return a.utctimestamp - b.utctimestamp;
//       });

//       this.assignLabelTxt(this.dbLabelData);

//       setTimeout(() => {
//         this.loadScatterChart();
//       }, 100);

//       this.isLoadingUtilz = false;
//       setTimeout(() => {
//         this.reloadKey = "STOP";
//         this.asOn = this.gblFunctions.gblAsOn();
//         this.Tabaction.SPINNER_STATE.next(false);
//       }, 20);
//     });
//   }

//   public nonZeroDayData = [];
//   public nonZeroWorkData = [];

//   // ASSIGN DP, DA, DPM, DAM, WP, WA, WPM, WAM LABELS
//   assignLabelTxt(data) {
//     this.nonZeroDayData = this.dbResult.filter(
//       (val) => Number(val["qty_dp"]) != 0,
//     );
//     this.nonZeroWorkData = this.dbResult.filter(
//       (val) => Number(val["qty_wp"]) != 0,
//     );

//     this.valDPM = data[0][this.utilzVal == "Percentage" ? "p_dpm" : "qty_dpm"];
//     this.valDAM = data[0][this.utilzVal == "Percentage" ? "p_dam" : "qty_dam"];
//     this.valWPM = data[0][this.utilzVal == "Percentage" ? "p_wpm" : "qty_wpm"];
//     this.valWAM = data[0][this.utilzVal == "Percentage" ? "p_wam" : "qty_wam"];

//     this.valDP = data[0][this.utilzVal == "Percentage" ? "p_dp" : "qty_dp"];
//     this.valDA = data[0][this.utilzVal == "Percentage" ? "p_da" : "qty_da"];
//     this.valWP = data[0][this.utilzVal == "Percentage" ? "p_wp" : "qty_wp"];
//     this.valWA = data[0][this.utilzVal == "Percentage" ? "p_wa" : "qty_wa"];

//     this.labelDPM =
//       "DPM " +
//       this.gblFunctions.numberWithCommas(data[0].qty_dpm) +
//       " (" +
//       data[0].p_dpm +
//       "%)" +
//       this.aboveValPercentage(data[0].qty_dpm, "dp");
//     this.labelDAM =
//       "DAM " +
//       this.gblFunctions.numberWithCommas(data[0].qty_dam) +
//       " (" +
//       data[0].p_dam +
//       "%)" +
//       this.aboveValPercentage(data[0].qty_dam, "da");
//     this.labelWPM =
//       "WPM " +
//       this.gblFunctions.numberWithCommas(data[0].qty_wpm) +
//       " (" +
//       data[0].p_wpm +
//       "%)" +
//       this.aboveValPercentage(data[0].qty_wpm, "wp");
//     this.labelWAM =
//       "WAM " +
//       this.gblFunctions.numberWithCommas(data[0].qty_wam) +
//       " (" +
//       data[0].p_wam +
//       "%)" +
//       this.aboveValPercentage(data[0].qty_wam, "wa");

//     this.labelDP =
//       "DP " +
//       this.gblFunctions.numberWithCommas(data[0].qty_dp) +
//       " (" +
//       data[0].p_dp +
//       "%)" +
//       this.aboveValPercentage(data[0].qty_dp, "dp");
//     this.labelDA =
//       "DA " +
//       this.gblFunctions.numberWithCommas(data[0].qty_da) +
//       " (" +
//       data[0].p_da +
//       "%)" +
//       this.aboveValPercentage(data[0].qty_da, "da");
//     this.labelWP =
//       "WP " +
//       this.gblFunctions.numberWithCommas(data[0].qty_wp) +
//       " (" +
//       data[0].p_wp +
//       "%)" +
//       this.aboveValPercentage(data[0].qty_wp, "wp");
//     this.labelWA =
//       "WA " +
//       this.gblFunctions.numberWithCommas(data[0].qty_wa) +
//       " (" +
//       data[0].p_wa +
//       "%)" +
//       this.aboveValPercentage(data[0].qty_wa, "wa");
//   }

//   // belowValPercentage(val) {
//   //   let tempArr = this.dbResult.filter((e) => e.qty_u <= val);
//   //   return (
//   //     ' [' +
//   //     tempArr.length +
//   //     '/' +
//   //     this.dbResult.length +
//   //     ' => ' +
//   //     ((tempArr.length / this.dbResult.length) * 100).toFixed(1) +
//   //     '%]'
//   //   );
//   // }

//   aboveValPercentage(val, key) {
//     let nonZeroData = [];
//     if (key == "dp" || key == "da") {
//       nonZeroData = this.nonZeroDayData;
//     } else if (key == "wp" || key == "wa") {
//       nonZeroData = this.nonZeroWorkData;
//     }

//     let tempArr = nonZeroData.filter((e) => e.qty_u >= val);
//     return (
//       " [" +
//       this.gblFunctions.numberWithCommas(tempArr.length) +
//       "/" +
//       this.gblFunctions.numberWithCommas(nonZeroData.length) +
//       " => " +
//       ((tempArr.length / nonZeroData.length) * 100).toFixed(1) +
//       "%]"
//     );
//   }

//   loadScatterChart() {
//     this.visibilityLegendDiv = "visibilityVisible";
//     this.flagChart = true;
//     let me = this;
//     this.chartOptions = {
//       chart: {
//         zoomType: "x",
//         panning: true,
//         panKey: "shift",
//         animation: false,
//       },
//       title: {
//         text: "",
//       },
//       credits: {
//         enabled: false,
//       },
//       legend: {
//         enabled: false,
//         itemDistance: 40,
//         align: "left",
//         x: 50,
//       },
//       boost: {
//         useGPUTranslations: true,
//         usePreAllocated: true,
//       },
//       accessibility: {
//         enabled: false,
//       },
//       plotOptions: {
//         series: {
//           animation: {
//             duration: 0,
//           },
//         },
//       },
//       series: [
//         ...(me.utilzVal == "Value"
//           ? [
//               {
//                 xAxis: 0,
//                 yAxis: 0,
//                 type: "line",
//                 name: "Issued",
//                 color: this.gblFunctions.ISSUED_BG_COLOR,
//                 visible: true,

//                 // lineWidth: 5,
//                 zIndex: this.gblFunctions.ISSUED_ZINDEX,

//                 marker: {
//                   enabled: true,
//                   symbol: "square",
//                   radius: 2.5,
//                 },

//                 tooltip: {
//                   customTooltipPerSeries: function () {
//                     const totalMinutes = this.x;

//                     const hh = Math.floor(totalMinutes / 60)
//                       .toString()
//                       .padStart(2, "0");

//                     const mm = (totalMinutes % 60).toString().padStart(2, "0");

//                     return "Time: " + hh + ":" + mm + "<br>Value: " + this.y;
//                   },
//                 },

//                 data: this.prepareData("issued"),
//               },
//             ]
//           : []),
//         {
//           type: "scatter",
//           name: "Scatter",
//           color: "#007285",
//           visible: true,
//           zIndex: 1,
//           xAxis: 0,
//           yAxis: 0,
//           data: this.prepareData("value"),
//           tooltip: {
//             customTooltipPerSeries: function () {
//               const totalMinutes = this.x;

//               const hh = Math.floor(totalMinutes / 60)
//                 .toString()
//                 .padStart(2, "0");

//               const mm = (totalMinutes % 60).toString().padStart(2, "0");

//               return "Time: " + hh + ":" + mm + "<br>Value: " + this.y;
//             },
//           },
//           marker: {
//             radius: 1.5,
//           },
//         },
//         {
//           type: "scatter",
//           name: "Scatter",
//           visible: true,
//           zIndex: 1,
//           xAxis: 0,
//           yAxis: 0,
//           data: this.holidayData,
//           color: "red",
//           tooltip: {
//             customTooltipPerSeries: function () {
//               const totalMinutes = this.x;

//               const hh = Math.floor(totalMinutes / 60)
//                 .toString()
//                 .padStart(2, "0");

//               const mm = (totalMinutes % 60).toString().padStart(2, "0");

//               return "Time: " + hh + ":" + mm + "<br>Value: " + this.y;
//             },
//           },
//           marker: {
//             radius: 1.5,
//           },
//         },
//       ],
//       exporting: {
//         enabled: true,
//         buttons: {
//           contextButton: {
//             menuItems: ["viewFullscreen", "printChart", "downloadCSV"],
//           },
//         },
//       },
//       yAxis: [
//         {
//           title: {
//             text: "Utilization",
//           },
//           labels: {
//             formatter: function () {
//               let thisVar = this;
//               if (me.utilzVal == "Percentage") {
//                 let val = thisVar.value + "%";
//                 return val == 0 + "%" || val == 110 + "%" ? "" : val;
//               } else {
//                 let val = thisVar.value;
//                 return val == 0 ? "" : val;
//               }

//               // return me.utilzVal == 'Percentage' ? val + '%' : val;
//             },
//           },
//           maxPadding: 0.2, //  More space at the top
//           min: me.utilzVal == "Percentage" ? 0 : null,
//           max: me.utilzVal == "Percentage" ? 110 : null,
//           tickInterval: me.utilzVal == "Percentage" ? 10 : null,
//           gridLineWidth: 1,
//           alternateGridColor: "#fbfbfb",
//           gridLineDashStyle: "longdash",
//         },
//         {
//           visible: false,
//         },
//       ],
//       tooltip: {
//         formatter: function () {
//           return this.series.tooltipOptions.customTooltipPerSeries.call(this);
//         },
//       },
//       xAxis: [
//         {
//           title: {
//             text: "Time (HH:mm)",
//           },
//           gridLineWidth: 1,
//           startOnTick: false,
//           tickPositioner: function () {
//             const positions = [];

//             for (let i = 0; i <= 1440; i += 30) {
//               positions.push(i);
//             }

//             return positions;
//           },
//           labels: {
//             rotation: 315,
//             formatter: function () {
//               const totalMinutes = this.value as number;

//               const hh = Math.floor(totalMinutes / 60)
//                 .toString()
//                 .padStart(2, "0");

//               const mm = (totalMinutes % 60).toString().padStart(2, "0");

//               return `${hh}:${mm}`;
//             },
//           },
//         },
//         {
//           title: { text: " " },
//           alignTicks: false,
//           opposite: true,
//         },
//       ],
//     };

//     setTimeout(() => {
//       // if (me.utilzVal == 'Value') {
//       //   for (let i = 0; i <= 2; i++) {
//       //     this.chart.series[i].update({
//       //       marker: {
//       //         radius: 1.8,
//       //       },
//       //     });
//       //   }
//       // }

//       this.chart.yAxis[0].addPlotLine({
//         id: "id_dp",
//         color: this.gblFunctions.DP_BG_COLOR,
//         width: 2,
//         zIndex: 1,
//         value: this.valDP,
//         label: {
//           text: "DP",
//           verticalAlign: "bottom",
//           textAlign: "right",
//           y: -10,
//           x: 30,
//           rotation: 0,
//           zIndex: 1,
//         },
//       });
//     }, 0);
//   }

//   prepareData(key) {
//     this.holidayData = [];
//     let data = this.chartSource.map((e) => {
//       if (key == "value") {
//         if (e.holiday.toUpperCase() == "Y") {
//           this.holidayData.push([e.utctimestamp, e[key]]);
//         }
//       }
//       return [e.utctimestamp, e[key]];
//     });
//     return data;
//   }

//   // Utilization Dropdown
//   utilzChange(event: any) {
//     // this.utilzVal = event.value; // Percentage or Value will be return
//     this.utilzVal = event;
//     this.checkBoxDefaultToggle();

//     this.resetPlotLine();

//     if (this.boolWorkingDay) {
//       this.loadLabelData("n");
//     } else {
//       this.loadLabelData("y");
//     }
//   }

//   resetPlotLine() {
//     this.boolDP = true;
//     this.boolDA = false;
//     this.boolWP = false;
//     this.boolWA = false;

//     this.boolDPM = false;
//     this.boolDAM = false;
//     this.boolWPM = false;
//     this.boolWAM = false;

//     if (this.utilzVal == "Value") {
//       this.boolISSUED = true;
//       this.showISSUED = true;
//     } else {
//       this.boolISSUED = true;
//       this.showISSUED = false;
//     }

//     this.chart?.yAxis[0].removePlotLine("id_da");
//     this.chart?.yAxis[0].removePlotLine("id_dp");
//     this.chart?.yAxis[0].removePlotLine("id_wa");
//     this.chart?.yAxis[0].removePlotLine("id_wp");

//     this.chart?.yAxis[0].removePlotLine("id_wam");
//     this.chart?.yAxis[0].removePlotLine("id_wpm");
//     this.chart?.yAxis[0].removePlotLine("id_dam");
//     this.chart?.yAxis[0].removePlotLine("id_dpm");
//   }

//   checkBoxDefaultToggle() {
//     this.boolDP = true;
//     this.boolDA = false;

//     this.boolWP = false;
//     this.boolWA = false;

//     this.boolWorkingDay = false;

//     if (this.utilzVal == "Value") {
//       this.boolISSUED = true;
//       this.showISSUED = true;
//     } else {
//       this.showISSUED = false;
//       this.boolISSUED = true;
//     }
//   }

//   wrkingDayChange() {
//     // this.boolWorkingDay = e.checked;
//     this.boolWorkingDay = !this.boolWorkingDay;

//     this.resetPlotLine();

//     if (this.boolWorkingDay) {
//       this.loadLabelData("n");
//     } else {
//       this.loadLabelData("y");
//     }
//   }

//   onChange(myargs) {
//     if (myargs == "ISSUED") {
//       this.boolISSUED = !this.boolISSUED;
//       const series = this.chart.series[0];

//       series.setVisible(!series.visible);
//     }

//     if (myargs == "DP") {
//       this.boolDP = !this.boolDP;
//       if (this.boolDP) {
//         this.chart.yAxis[0].addPlotLine({
//           id: "id_dp",
//           color: this.gblFunctions.DP_BG_COLOR,
//           width: 2,
//           zIndex: 1,
//           label: {
//             text: "DP",
//             verticalAlign: "bottom",
//             textAlign: "right",
//             y: -10,
//             x: 30,
//             rotation: 0,
//             zIndex: 1,
//           },
//           value: this.valDP,
//         });
//       } else {
//         this.chart.yAxis[0].removePlotLine("id_dp");
//       }
//     } else if (myargs == "DA") {
//       this.boolDA = !this.boolDA;
//       if (this.boolDA) {
//         this.chart.yAxis[0].addPlotLine({
//           id: "id_da",
//           color: this.gblFunctions.DA_BG_COLOR,
//           width: 2,
//           zIndex: 1,
//           label: {
//             text: "DA",
//             verticalAlign: "bottom",
//             textAlign: "right",
//             y: -10,
//             x: 30,
//             rotation: 0,
//             zIndex: 1,
//           },
//           value: this.valDA,
//         });
//       } else {
//         this.chart.yAxis[0].removePlotLine("id_da");
//       }
//     } else if (myargs == "WP") {
//       this.boolWP = !this.boolWP;
//       if (this.boolWP) {
//         this.chart.yAxis[0].addPlotLine({
//           id: "id_wp",
//           color: this.gblFunctions.WP_BG_COLOR,
//           width: 2,
//           zIndex: 1,
//           label: {
//             text: "WP",
//             verticalAlign: "bottom",
//             textAlign: "right",
//             y: -10,
//             x: 30,
//             rotation: 0,
//             zIndex: 1,
//           },
//           value: this.valWP,
//         });
//       } else {
//         this.chart.yAxis[0].removePlotLine("id_wp");
//       }
//     } else if (myargs == "WA") {
//       this.boolWA = !this.boolWA;
//       if (this.boolWA) {
//         this.chart.yAxis[0].addPlotLine({
//           id: "id_wa",
//           color: this.gblFunctions.WA_BG_COLOR,
//           width: 2,
//           zIndex: 1,
//           label: {
//             text: "WA",
//             verticalAlign: "bottom",
//             textAlign: "right",
//             y: -10,
//             x: 30,
//             rotation: 0,
//             zIndex: 1,
//           },
//           value: this.valWA,
//         });
//       } else {
//         this.chart.yAxis[0].removePlotLine("id_wa");
//       }
//     } else if (myargs == "DAM") {
//       this.boolDAM = !this.boolDAM;
//       if (this.boolDAM) {
//         this.chart.yAxis[0].addPlotLine({
//           id: "id_dam",
//           color: this.gblFunctions.DAM_BG_COLOR,
//           width: 2,
//           zIndex: 1,
//           label: {
//             text: "DAM",
//             verticalAlign: "bottom",
//             textAlign: "right",
//             y: -10,
//             x: 30,
//             rotation: 0,
//             zIndex: 1,
//           },
//           value: this.valDAM,
//         });
//       } else {
//         this.chart.yAxis[0].removePlotLine("id_dam");
//       }
//     } else if (myargs == "DPM") {
//       this.boolDPM = !this.boolDPM;
//       if (this.boolDPM) {
//         this.chart.yAxis[0].addPlotLine({
//           id: "id_dpm",
//           color: this.gblFunctions.DPM_BG_COLOR,
//           width: 2,
//           zIndex: 1,
//           label: {
//             text: "DPM",
//             verticalAlign: "bottom",
//             textAlign: "right",
//             y: -10,
//             x: 30,
//             rotation: 0,
//             zIndex: 1,
//           },
//           value: this.valDPM,
//         });
//       } else {
//         this.chart.yAxis[0].removePlotLine("id_dpm");
//       }
//     } else if (myargs == "WAM") {
//       this.boolWAM = !this.boolWAM;
//       if (this.boolWAM) {
//         this.chart.yAxis[0].addPlotLine({
//           id: "id_wam",
//           color: this.gblFunctions.WAM_BG_COLOR, // '#003f5c',
//           width: 2,
//           zIndex: 1,
//           label: {
//             text: "WAM",
//             verticalAlign: "bottom",
//             textAlign: "right",
//             y: -10,
//             x: 30,
//             rotation: 0,
//             zIndex: 1,
//           },
//           value: this.valWAM,
//         });
//       } else {
//         this.chart.yAxis[0].removePlotLine("id_wam");
//       }
//     } else if (myargs == "WPM") {
//       this.boolWPM = !this.boolWPM;
//       if (this.boolWPM) {
//         this.chart.yAxis[0].addPlotLine({
//           id: "id_wpm",
//           color: this.gblFunctions.WPM_BG_COLOR, // '#444e86',
//           width: 2,
//           zIndex: 1,
//           label: {
//             text: "WPM",
//             verticalAlign: "bottom",
//             textAlign: "right",
//             y: -10,
//             x: 30,
//             rotation: 0,
//             zIndex: 1,
//           },
//           value: this.valWPM,
//         });
//       } else {
//         this.chart.yAxis[0].removePlotLine("id_wpm");
//       }
//     }
//   }

//   onWindowResize() {
//     this.screenHeight = this.gblFunctions.getScreenHeight() - 110 + "px";
//   }
// }
