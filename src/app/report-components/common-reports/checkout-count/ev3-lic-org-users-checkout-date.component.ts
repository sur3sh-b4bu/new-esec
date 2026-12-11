// import { Component, ElementRef, HostListener, ViewChild } from "@angular/core";
// import { MatDialog } from "@angular/material/dialog";
// import Highcharts from "highcharts";
// import { ApiService } from "src/app/api/api.service";
// import { TabactionService } from "src/app/api/tabaction.service";
// import { TabService } from "src/app/tab.service";
// import { labeldictionary } from "../../../../../commonLabels";

// import { dictionary } from "../../../../../dictionary";
// import { gblFunctions } from "../../../../../gblfunction";
// @Component({
//   selector: "app-ev3-lic-org-users-checkout-date",
//   templateUrl: "./ev3-lic-org-users-checkout-date.component.html",
//   styleUrls: ["./ev3-lic-org-users-checkout-date.component.css"],
// })
// export class Ev3LicOrgUsersCheckoutDateComponent {
//   public labelArgsSoftware: any;
//   public labelArgsServer: any;
//   public labelArgsFeature: any;
//   public labelArgsSdateEdate: any;

//   public data = this.api.SPArgs.getValue();
//   public intScreenHeight: number = 0;
//   public screenHeight: any;
//   public screenWidth: any;

//   public dbResult: any = [];
//   FullResult: any = [];
//   NOR: number = 0;
//   public show_label: boolean = true;
//   public showHideLabel: string = "Hide Label";
//   constructor(
//     public api: ApiService,
//     public gblFunctions: gblFunctions,
//     public dictionary: dictionary,
//     private elem: ElementRef,
//     public dialog: MatDialog,
//     private Tabaction: TabactionService,
//     private tabService: TabService,
//     public labeldictionary: labeldictionary,
//   ) {
//     const self = this;
//     // saving highchart reference
//     this.chartCallback = (chart) => {
//       self.chart = chart;
//     };
//   }

//   chart;
//   updateFlag = false;
//   Highcharts = Highcharts;
//   chartConstructor = "chart";
//   chartCallback;
//   chartOptions: any = {
//     credits: {
//       //HIDE HIGHCHARTS.COM LABEL ON LOAD
//       enabled: false,
//     },
//     title: {
//       text: "",
//     },

//     chart: {
//       zoomType: "x",
//       panning: true,
//       panKey: "shift",
//       renderTo: "high-charts",
//       type: "column",
//       animation: false,
//     },
//   };

//   public SPResult: any;
//   public procSite: any;
//   public reportName: any;

//   public dropDowndata: string[] = ["10", "25", "50", "75", "100"];

//   public defPageVal: number = 10;
//   public defPageCount: number = 0;
//   public StartPos: number = 0;
//   public EndPos: number = this.defPageVal - 1; //9

//   public reloadKey: string = "STOP";
//   public asOn: string;
//   public toolBarTitles: string = "";

//   ngOnInit(): void {
//     this.screenHeight = window.innerHeight - 111 + "px";
//     this.screenWidth = window.innerWidth - 40 + "px";
//     this.lclLoginUserName = this.gblFunctions.getLoggedInUser();

//     this.SPResult = this.api.SPArgs.getValue();
//     this.procSite = this.SPResult.hasOwnProperty("site")
//       ? this.SPResult.site
//       : "";
//     this.reportName = this.SPResult.reportonstart;

//     this.loadData();
//     this.initLables();
//   }

//   ngAfterViewInit() {}

//   // LIC ORGS CHECKOUTDATE SUMMARY TOOLBAR
//   @ViewChild("lic_Orgs_Checkout_toolBar", { static: true })
//   lic_Orgs_Checkout_toolBar!: ElementRef;

//   public lic_Orgs_Checkout_scroll: Boolean = false;
//   public lic_Orgs_Checkout_LeftIcon: boolean = false;
//   public lic_Orgs_Checkout_RightIcon: boolean = true;

//   @HostListener("window:resize", ["$event"])
//   onResize(event: any) {
//     let result_lic_Orgs_Checkout = this.gblFunctions.getToolBarStatus(
//       this.lic_Orgs_Checkout_toolBar,
//     );

//     if (result_lic_Orgs_Checkout.id == this.lic_Orgs_Checkout_toolBar) {
//       this.lic_Orgs_Checkout_scroll = result_lic_Orgs_Checkout.scrollIcon;
//     }
//     if (this.lic_Orgs_Checkout_scroll) {
//       this.lic_Orgs_Checkout_LeftIcon = false;
//       this.lic_Orgs_Checkout_RightIcon = true;
//     }
//   }

//   lic_Orgs_Checkout_previousClick() {
//     this.gblFunctions
//       .gbl_summary_previousClick(this.lic_Orgs_Checkout_toolBar)
//       .then((result) => {
//         this.lic_Orgs_Checkout_LeftIcon = result.left;
//         this.lic_Orgs_Checkout_RightIcon = result.right;
//       })
//       .catch((error) => {
//         console.error("Error in gbl_summary_nextClick:", error);
//       });
//   }
//   lic_Orgs_Checkout_nextClick() {
//     this.gblFunctions
//       .gbl_summary_nextClick(this.lic_Orgs_Checkout_toolBar)
//       .then((result) => {
//         this.lic_Orgs_Checkout_LeftIcon = result.left;
//         this.lic_Orgs_Checkout_RightIcon = result.right;
//       })
//       .catch((error) => {
//         console.error("Error in gbl_summary_nextClick:", error);
//       });
//   }
//   public labelArgs: any;
//   public lblTooltip: any;
//   public lblValue: any;

//   initLables() {
//     this.labelArgs = [
//       {
//         tooltip: this.dictionary.TYPE,
//         value: "Checkout Date",
//       },
//       {
//         value: this.data.software,
//         tooltip: this.dictionary.SOFTWARE,
//       },
//       {
//         value: this.data.server,
//         tooltip: this.dictionary.SERVER,
//       },
//       {
//         value: this.data.feature,
//         tooltip: this.dictionary.FEATURE,
//       },
//       {
//         value: this.data.startdate + " - " + this.data.enddate,
//         tooltip: this.dictionary.START_DATE_END_DATE,
//       },
//       {
//         value: this.data.starttime + " - " + this.data.endtime,
//         tooltip: this.dictionary.START_TIME_END_TIME,
//       },
//     ];
//   }

//   public lclLoginUserName = "";

//   public pageValue: any;
//   paginationChange(event: any) {
//     this.defPageVal = event.value;
//     this.defPageCount = 0;
//     if (this.defPageVal <= this.FullResult.length) {
//       this.chart.xAxis[0].setExtremes(0, this.defPageVal - 1);
//     } else {
//       this.chart.xAxis[0].setExtremes(0, this.FullResult.length - 1);
//     }
//   }

//   loadData() {
//     // setTimeout(() => {
//     this.reloadKey = "START"; //THIS KEY SENDS DATA TO refresh COMPONENT
//     // }, 100);

//     if (this.reportName == "ORGS_CHECKOUTCOUNT") {
//       var myArgs = {
//         sql:
//           "call esms_m.r_organization_users_checkout_date('" +
//           this.SPResult.server +
//           "','" +
//           this.SPResult.license +
//           "','" +
//           this.gblFunctions.formatDate(this.SPResult.startdate) +
//           "', '" +
//           this.gblFunctions.formatDate(this.SPResult.enddate) +
//           "', '" +
//           this.SPResult.starttime +
//           "','" +
//           this.SPResult.endtime +
//           "')",
//       };
//       this.toolBarTitles =
//         this.SPResult.software +
//         ",  " +
//         this.SPResult.server +
//         ",   " +
//         this.SPResult.feature +
//         ",   " +
//         this.gblFunctions.convertDate(this.SPResult.startdate) +
//         " To " +
//         this.gblFunctions.convertDate(this.SPResult.enddate) +
//         ",   " +
//         this.SPResult.starttime +
//         " - " +
//         this.SPResult.endtime;
//     } else if (this.reportName == "DIVN_CHECKOUTCOUNT") {
//       var myArgs = {
//         sql:
//           "call esms_m.r_division_users_checkout_date('" +
//           this.SPResult.server +
//           "','" +
//           this.SPResult.license +
//           "','" +
//           this.SPResult.division +
//           "','" +
//           this.gblFunctions.formatDate(this.SPResult.startdate) +
//           "', '" +
//           this.gblFunctions.formatDate(this.SPResult.enddate) +
//           "', '" +
//           this.SPResult.starttime +
//           "','" +
//           this.SPResult.endtime +
//           "')",
//       };
//       this.toolBarTitles =
//         this.SPResult.software +
//         ",  " +
//         this.SPResult.server +
//         ",  " +
//         this.SPResult.feature +
//         ",  " +
//         this.SPResult.division +
//         ",  " +
//         this.gblFunctions.convertDate(this.SPResult.startdate) +
//         " To " +
//         this.gblFunctions.convertDate(this.SPResult.enddate) +
//         ",  " +
//         this.SPResult.starttime +
//         " - " +
//         this.SPResult.endtime;
//     } else if (this.reportName == "DEPT_CHECKOUTCOUNT") {
//       var myArgs = {
//         sql:
//           "call esms_m.r_department_users_checkout_date('" +
//           this.SPResult.server +
//           "','" +
//           this.SPResult.license +
//           "','" +
//           this.SPResult.division +
//           "','" +
//           this.SPResult.department +
//           "','" +
//           this.gblFunctions.formatDate(this.SPResult.startdate) +
//           "', '" +
//           this.gblFunctions.formatDate(this.SPResult.enddate) +
//           "', '" +
//           this.SPResult.starttime +
//           "','" +
//           this.SPResult.endtime +
//           "')",
//       };

//       this.toolBarTitles =
//         this.SPResult.software +
//         ",  " +
//         this.SPResult.server +
//         ",   " +
//         this.SPResult.feature +
//         ",   " +
//         this.SPResult.division +
//         ",   " +
//         this.SPResult.department +
//         ",   " +
//         this.gblFunctions.convertDate(this.SPResult.startdate) +
//         " To " +
//         this.gblFunctions.convertDate(this.SPResult.enddate) +
//         ",   " +
//         this.SPResult.starttime +
//         " - " +
//         this.SPResult.endtime;
//     } else if (this.reportName == "GROUP_CHECKOUTCOUNT") {
//       var myArgs = {
//         sql:
//           "call esms_m.r_group_users_checkout_date('" +
//           this.SPResult.server +
//           "','" +
//           this.SPResult.license +
//           "','" +
//           this.SPResult.grouptype +
//           "','" +
//           this.SPResult.groupname +
//           "','" +
//           this.gblFunctions.formatDate(this.SPResult.startdate) +
//           "', '" +
//           this.gblFunctions.formatDate(this.SPResult.enddate) +
//           "', '" +
//           this.SPResult.starttime +
//           "','" +
//           this.SPResult.endtime +
//           "')",
//       };
//       this.toolBarTitles =
//         this.SPResult.software +
//         ",  " +
//         this.SPResult.server +
//         ",  " +
//         this.SPResult.feature +
//         ",  " +
//         this.SPResult.grouptype +
//         ",  " +
//         this.SPResult.groupname +
//         ",  " +
//         this.gblFunctions.convertDate(this.SPResult.startdate) +
//         " To " +
//         this.gblFunctions.convertDate(this.SPResult.enddate) +
//         ",  " +
//         this.SPResult.starttime +
//         " - " +
//         this.SPResult.endtime;
//     }
//     if (this.reportName == "MULTI_ORGS_CHECKOUTCOUNT") {
//       var myArgs = {
//         sql:
//           "call esms_x.r_organization_users_checkout_date('" +
//           this.procSite +
//           "','" +
//           this.SPResult.server +
//           "','" +
//           this.SPResult.license +
//           "','" +
//           this.gblFunctions.formatDate(this.SPResult.startdate) +
//           "', '" +
//           this.gblFunctions.formatDate(this.SPResult.enddate) +
//           "', '" +
//           this.SPResult.starttime +
//           "','" +
//           this.SPResult.endtime +
//           "')",
//       };
//       this.toolBarTitles =
//         this.procSite +
//         ",  " +
//         this.SPResult.software +
//         ",  " +
//         this.SPResult.server +
//         ",   " +
//         this.SPResult.feature +
//         ",   " +
//         this.gblFunctions.convertDate(this.SPResult.startdate) +
//         " To " +
//         this.gblFunctions.convertDate(this.SPResult.enddate) +
//         ",   " +
//         this.SPResult.starttime +
//         " - " +
//         this.SPResult.endtime;
//     }
//     this.NOR = Object.keys(this.FullResult).length;
//     //GETTING FULL DATA FROM DB
//     this.api
//       .ESEC_LICENSE_POST("post_view_call", myArgs)
//       .subscribe((result: any) => {
//         var dbstatus = result["status"];
//         var FullResult = result["message"]; //FULL DATA FROM DB (EXAMPLE => 22 DATA)

//         this.Tabaction.SPINNER_STATE.next(false);

//         if (dbstatus != "PASS") {
//           this.FullResult = [];
//           var DIALOG_COLOR = "re";
//           this.gblFunctions.show_alertdialog(FullResult, DIALOG_COLOR);

//           this.reloadKey = "STOP";
//           this.asOn = this.gblFunctions.gblAsOn();
//           if (this.chart?.series?.length > 0) {
//             for (let i = this.chart.series?.length - 1; i >= 0; i--) {
//               this.chart.series[i].remove();
//             }
//           }

//           return;

//           // var DIALOG_MSG = FullResult;
//           // var DIALOG_COLOR = 're';
//           // var obj_args = [
//           //   {
//           //     msg: DIALOG_MSG,
//           //     clr: DIALOG_COLOR,
//           //   },
//           // ];

//           // const dialogRef = this.dialog.open(MatDialogComponent, {
//           //   panelClass: 'custom_dialog_box',
//           //   data: obj_args,
//           // });
//         } else {
//           this.FullResult = FullResult;
//         }

//         // this.FullResult = FullResult;
//         this.Load_Bar();
//         this.reloadKey = "STOP";
//         this.asOn = this.gblFunctions.gblAsOn();
//       });
//   }

//   public interval: number = this.gblFunctions.chartInterval;
//   boolWorkingDay: boolean = false;
//   public allowOverlap: boolean = false;

//   public initial_bar_data: any = [];
//   public initial_line_data: any = [];
//   public initial_Categories: any = [];

//   Load_Bar() {
//     // let initialCategories = [];
//     // let initialCountBarData = [];
//     // let initialIssuedLineData = [];

//     var data = this.FullResult;

//     let arrHoliday;

//     var allCategories: any = [];
//     var allLineData = [];
//     var allBarData = [];
//     const categoriesData = this.gblFunctions.prepareChartData(
//       data,
//       "date",
//       "string",
//     );
//     const lineData = this.gblFunctions.prepareChartData(data, "qty_i", "float");
//     const BarData = this.gblFunctions.prepareChartData(data, "count", "float");
//     if (this.boolWorkingDay) {
//       let filteredData = data.filter((item) => item.li_holi === "n");
//       filteredData.forEach((item) => {
//         allCategories.push(item.date || 0);
//         allLineData.push(item.qty_i || 0);
//         allBarData.push(item.count || 0);
//       });

//       arrHoliday = [];
//     } else {
//       var obj_date = data.filter((val) => val.li_holi.toUpperCase() == "Y");
//       arrHoliday = obj_date.map((val) => val.date);

//       allCategories = categoriesData;
//       allLineData = lineData;
//       allBarData = BarData;
//     }

//     var prevYval = 0;

//     // const initialIndex: number[] = [];
//     // var initialInterval = this.gblFunctions.getModForChart(data);
//     // for (let i = 0; i < allCategories.length; i++) {
//     //   if (i % initialInterval === 0 || i === allCategories.length - 1) {
//     //     initialIndex.push(i);
//     //   }
//     // }

//     // for (let i = 0; i < initialIndex.length; i++) {
//     //   const index = initialIndex[i];
//     //   initialCategories.push(allCategories[index]);
//     //   initialIssuedLineData.push(allLineData[index]);
//     //   initialCountBarData.push(allBarData[index]);
//     // }

//     // this.initial_Categories = JSON.parse(JSON.stringify(initialCategories));
//     // this.initial_line_data = JSON.parse(JSON.stringify(initialIssuedLineData));
//     // this.initial_bar_data = JSON.parse(JSON.stringify(initialCountBarData));
//     let me = this;
//     this.chartOptions = {
//       chart: {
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
//         //       let newBarData = allBarData.slice(db_MinIndex, db_MaxIndex + 1);
//         //       let newLineData = allLineData.slice(db_MinIndex, db_MaxIndex + 1);
//         //       if (newCategories.length > this.interval) {
//         //         let interval = this.gblFunctions.getModForChart(newCategories);
//         //         let filteredCategories = [];
//         //         let filteredData = [];
//         //         let filteredLineData = [];

//         //         for (let i = 0; i < newCategories.length; i++) {
//         //           if (i % interval === 0 || i === newCategories.length - 1) {
//         //             filteredCategories.push(newCategories[i]);
//         //             filteredData.push(newBarData[i]);
//         //             filteredLineData.push(newLineData[i]);
//         //           }
//         //         }

//         //         newCategories = filteredCategories;
//         //         newBarData = filteredData;
//         //         newLineData = filteredLineData;
//         //       }

//         //       chart.xAxis[0].setCategories([...newCategories], false);
//         //       chart.series[0].setData([...newLineData], false);
//         //       chart.series[1].setData([...newBarData], false);
//         //       chart.redraw();
//         //       chart.showResetZoom();

//         //       return false;
//         //     } else {
//         //       const chart = event.target;
//         //       chart.xAxis[0].setCategories([...this.initial_Categories], false);
//         //       chart.series[0].setData([...this.initial_line_data], false);
//         //       chart.series[1].setData([...this.initial_bar_data], false);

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

//       title: " ",
//       credits: {
//         enabled: false,
//       },
//       accessibility: {
//         enabled: false,
//       },
//       tooltip: {
//         headerFormat: `<div>Date: {point.key}</div>`,
//         pointFormat: `<div>{series.name}: {point.y}</div>`,
//         shared: false,
//         useHTML: true,
//       },
//       xAxis: {
//         crosshair: {
//           width: 1,
//           color: "grey",
//         },
//         categories: allCategories,
//         labels: {
//           useHTML: true,
//           rotation: -45,
//           align: "right",
//           formatter: function () {
//             let thisVar = this;
//             if (arrHoliday.includes(thisVar.value))
//               return '<p style="color:red">' + thisVar.value + "</p>";
//             else return thisVar.value;
//           },
//         },
//         gridLineWidth: 1,
//         enabled: this.show_label,
//       },

//       yAxis: [
//         {
//           title: {
//             text: "Issued",
//           },
//           labels: {
//             formatter: function () {
//               let thisVar = this;
//               let val = thisVar.value;
//               return val == 0 ? "" : val;
//             },
//           },
//           gridLineWidth: 1,
//           alternateGridColor: "#fbfbfb",
//           gridLineDashStyle: "longdash",
//         },
//         {
//           title: {
//             text: "Checkout Count",
//             rotation: 270,
//           },
//           // labels: {
//           //   formatter: function () {
//           //     let thisVar = this;
//           //     //let val = thisVar.value + '%';
//           //     return thisVar.value
//           //       .toString()
//           //       .replace(/\B(?=(\d{3})+(?!\d))/g, ",");
//           //   },
//           // },
//           labels: {
//             formatter: function () {
//               let thisVar = this;
//               let val = thisVar.value;
//               return val == 0 ? "" : val;
//             },
//           },
//           opposite: true,
//           gridLineWidth: 1,
//           alternateGridColor: "#fbfbfb",
//           gridLineDashStyle: "longdash",
//         },
//       ],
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
//       series: [
//         {
//           name: "Issued",
//           data: allLineData,
//           zIndex: this.gblFunctions.ISSUED_ZINDEX,
//           color: this.gblFunctions.ISSUED_BG_COLOR,
//           type: "line",
//           visible: true,
//           lineWidth: 1,
//           yAxis: 0,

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
//             backgroundColor: "#e1b9f2",
//             // formatter: function () {
//             //   let thisVar = this;
//             //   //HIDE REPEATED DATALABELS
//             //   if (thisVar.y != prevYval) {
//             //     prevYval = thisVar.y;
//             //     return thisVar.y
//             //       .toString()
//             //       .replace(/\B(?=(\d{3})+(?!\d))/g, ",");
//             //   }
//             // },
//             formatter: function () {
//               let thisVar = this;
//               const currentIndex = this.point.index;
//               const currentValue = this.y;
//               const previousPoint = this.series.data[currentIndex - 1];
//               const previousValue = previousPoint ? previousPoint.y : null;

//               if (currentValue !== previousValue) {
//                 return `<span>${currentValue
//                   .toString()
//                   .replace(/\B(?=(\d{3})+(?!\d))/g, ",")}</span>`;
//               }
//               return null;
//             },
//           },
//         },
//         {
//           name: "Count",
//           data: allBarData,
//           color: this.gblFunctions.DP_BG_COLOR,
//           type: "column",
//           yAxis: 1,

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
//       ],

//       exporting: {
//         enabled: true,
//         menuItemDefinitions: {
//           showhidelabels: {
//             onclick: () => {
//               if (this.showHideLabel === "Hide Label") {
//                 this.showHideLabel = "Show Label";
//                 this.show_label = false;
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

//           downloadCSV: {
//             onclick: () => {
//               this.gblFunctions.chartDownloadCsv(data);
//             },
//           },
//         },
//         buttons: this.gblFunctions.HighChartMenu,
//       },
//     };

//     setTimeout(() => {
//       this.chart.redraw();
//       // this.updateChartData();
//     }, 500);
//   }

//   refresh() {
//     let args = this.gblFunctions.updatePeriods();
//     this.SPResult.startdate = this.gblFunctions.formatDate(args.sDate);
//     this.SPResult.enddate = this.gblFunctions.formatDate(args.eDate);
//     this.SPResult.starttime = args.sTime;
//     this.SPResult.endtime = args.eTime;

//     this.loadData();
//   }

//   wrkingDayChange() {
//     this.boolWorkingDay = !this.boolWorkingDay;

//     this.Load_Bar();
//   }

//   onWindowResize() {
//     this.intScreenHeight = window.innerHeight - 111;
//     this.screenHeight = window.innerHeight - 111 + "px";
//     this.screenWidth = window.innerWidth - 40 + "px";
//   }
// }
