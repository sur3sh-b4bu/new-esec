// import { Component, ElementRef, Renderer2, ViewChild } from "@angular/core";
// import { MatDialog } from "@angular/material/dialog";
// import { SideBarDef } from "ag-grid-enterprise";
// import { ApiService } from "src/app/api/api.service";
// import { TabactionService } from "src/app/api/tabaction.service";
// import { TabService } from "src/app/tab.service";
// import { labeldictionary } from "../../../../commonLabels";
// import { dictionary } from "../../../../dictionary";
// import { gblFunctions } from "../../../../gblfunction";

// import { dictionary_ag } from "../../../../dictionary-ag";
// import { esecPercentile } from "src/app/esec_functions/esec_percentile";

// @Component({
//   selector: "app-ev3-lic-org-history",
//   templateUrl: "./ev3-lic-org-history.component.html",
//   styleUrls: ["./ev3-lic-org-history.component.css"],
// })
// export class Ev3LicOrgHistoryComponent {
//   public overlayLoadingTemplate =
//     '<div> <img alt="loading" src="../assets/icons/spinner.svg" style="width:100px;height:100px;"/> </div>';

//   public overlayNoRowsTemplate = "<span></span>";

//   public data = this.api.SPArgs.getValue();
//   public intScreenHeight: number = 0;
//   public screenHeight: any = "0px";
//   public screenWidth: any;
//   public reloadKey: string = "STOP";
//   public asOn: string = "";
//   public dbResult: any = [];
//   public totalRecords: any = [];
//   public reportName: any = this.data.reportparent;

//   public nor: any;
//   public myArgsData: any;
//   public showHideLabel: string = "Hide Label";
//   selectRowIndex = -1;
//   workingDayChecked: boolean = false;
//   show_label: boolean = true;
//   rowInfo: any;
//   chart;
//   chartCallback;
//   chartOptions;
//   public myToken: any = this.api.myToken + 1;
//   public procSite: any = this.data.hasOwnProperty("site") ? this.data.site : "";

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

//   public initial_Categories: any = [];
//   public initial_line1_data: any = [];
//   public initial_bar_data: any = [];
//   public initial_line2_data: any = [];

//   public procReportName: any = this.data.hasOwnProperty("reportname")
//     ? this.data.reportname
//     : this.data.reportonstart;
//   public procWorkingHrs: any = this.data.workinghrs;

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

//   constructor(
//     public api: ApiService,
//     public gblFunctions: gblFunctions,
//     public dictionary: dictionary,
//     public elem: ElementRef,
//     public dialog: MatDialog,
//     private Tabaction: TabactionService,
//     private tabService: TabService,
//     public labeldictionary: labeldictionary,
//     public dictionary_ag: dictionary_ag,
//     public esecPercentile: esecPercentile,
//     private renderer: Renderer2,
//   ) {
//     const self = this;
//     // saving highchart reference
//     this.chartCallback = (chart) => {
//       self.chart = chart;
//     };
//   }

//   public labelArgs: any;

//   public colDefs: any;
//   public interval: number = 30; // default interval for x axis labels
//   public reductionLimit: any = 1;
//   public reductionProc: any = 1;

//   public allowOverlap: boolean = false;

//   ngOnInit(): void {
//     this.api.myToken = this.myToken;
//     this.screenHeight = window.innerHeight - 111 + "px";
//     this.screenWidth = window.innerWidth - 40 + "px";
//     this.loadData();
//     this.getPointsData();
//   }

//   loadData() {
//     this.dbResult = [];
//     setTimeout(() => {
//       this.reloadKey = "START";
//       this.Tabaction.SPINNER_STATE.next(true); // SHOW SPINNER
//     }, 10);
//     var myArgs = "";

//     if (this.procReportName == "Lic_Org_History") {
//       this.labelArgs =
//         "History, " +
//         this.procSoftware +
//         ", " +
//         this.procServer +
//         ", " +
//         this.procFeature +
//         ", " +
//         this.procStartDate +
//         "  To  " +
//         this.procEndDate +
//         ", Last Issued : " +
//         this.gblFunctions.numberWithCommas(this.data.latest_issued);
//       myArgs =
//         "call esms_m.r_organization_history('" +
//         this.procServer +
//         "', '" +
//         this.procLicense +
//         "','" +
//         this.gblFunctions.formatDate(this.procStartDate) +
//         "','" +
//         this.gblFunctions.formatDate(this.procEndDate) +
//         "','" +
//         this.HolidayKey +
//         "','" +
//         this.reductionProc +
//         "')";
//     } else if (this.procReportName == "Multi_Org_History") {
//       this.labelArgs =
//         "History, " +
//         this.procSite +
//         ", " +
//         this.procServer +
//         ", " +
//         this.procFeature +
//         ", " +
//         this.procStartDate +
//         "  To  " +
//         this.procEndDate +
//         ", Last Issued : " +
//         this.gblFunctions.numberWithCommas(this.data.latest_issued);
//       myArgs =
//         "call esms_x.r_organization_history('" +
//         this.procSite +
//         "', '" +
//         this.procServer +
//         "', '" +
//         this.procLicense +
//         "','" +
//         this.gblFunctions.formatDate(this.procStartDate) +
//         "','" +
//         this.gblFunctions.formatDate(this.procEndDate) +
//         "','" +
//         this.HolidayKey +
//         "','" +
//         this.reductionProc +
//         "')";
//     }
//     this.api
//       .ESEC_LICENSE_POST("post_view_call", { sql: myArgs })
//       .subscribe((result) => {
//         // let res = result['message'];

//         var dbstatus = result["status"];
//         var dbResult = result["message"];
//         let chartData = [];
//         if (dbstatus != "PASS") {
//           let lclMsg = result["message"];
//           this.overlayNoRowsTemplate = "<span>" + lclMsg + "</span>";
//           chartData = [];
//           if (this.chart?.series?.length > 0) {
//             for (let i = this.chart.series?.length - 1; i >= 0; i--) {
//               this.chart.series[i].remove();
//             }
//           }
//           var DIALOG_COLOR = "re";
//           this.gblFunctions.show_alertdialog(dbResult, DIALOG_COLOR);
//           setTimeout(() => {
//             this.dbResult = [];
//             this.reloadKey = "STOP";
//             this.asOn = this.gblFunctions.gblAsOn();
//             this.Tabaction.SPINNER_STATE.next(false);
//           }, 20);
//           return;
//         } else {
//           this.overlayNoRowsTemplate = "<span> </span>";

//           this.dbResult = dbResult;

//           this.getChartData();
//         }
//       });
//   }

//   //PERCENTILE INPUT STARTS
//   @ViewChild("id_lic_org_history", { static: false })
//   id_lic_org_history: ElementRef;
//   @ViewChild("id_lic_org_history_reduction", { static: false })
//   id_lic_org_history_reduction: ElementRef;

//   public intpeakLimit: any = this.gblFunctions.getLocalStorage(
//     "SP_REPORT_PERCENTILE",
//   );

//   public lcl_percentile: any = 0;
//   onKeyPress_Percentile(event: KeyboardEvent) {
//     const inputElement = event.target as HTMLInputElement;
//     const inputValue = inputElement.value;
//     this.lcl_percentile = inputValue;
//   }
//   percentileChange(event: any) {
//     this.intpeakLimit = event.target.value;
//     if (this.intpeakLimit > 100) {
//       this.intpeakLimit = this.lcl_percentile;
//       this.renderer.setProperty(
//         this.id_lic_org_history.nativeElement,
//         "value",
//         this.intpeakLimit,
//       );
//     } else {
//       this.intpeakLimit = event.target.value;
//     }
//     if (this.intpeakLimit.trim() == "" || this.intpeakLimit.trim() == ".") {
//       this.intpeakLimit = this.gblFunctions.getLocalStorage(
//         "SP_REPORT_PERCENTILE",
//       );
//     } else {
//       this.gblFunctions.setLocalStorage(
//         "SP_REPORT_PERCENTILE",
//         this.intpeakLimit,
//       );
//     }
//   }

//   onpercentileEnter(event: any) {
//     // if (this.intPercentile !== this.intpeakLimit) {
//     const inputElement = event.target as HTMLInputElement;
//     this.intpeakLimit = inputElement.value;
//     if (this.intpeakLimit.trim() == "" || this.intpeakLimit.trim() == ".") {
//       this.intpeakLimit = this.gblFunctions.getLocalStorage(
//         "SP_REPORT_PERCENTILE",
//       );
//     } else {
//       this.gblFunctions.setLocalStorage(
//         "SP_REPORT_PERCENTILE",
//         this.intpeakLimit,
//       );
//     }
//     this.getChartData();

//     inputElement.blur();
//   }

//   onpercentileBlur(event: any): void {
//     // if (this.intPercentile !== this.intpeakLimit) {
//     const inputElement = event.target as HTMLInputElement;
//     this.intpeakLimit = inputElement.value;
//     // window.localStorage.setItem('SP_REPORT_PERCENTILE', this.percentile);
//     if (this.intpeakLimit.trim() == "" || this.intpeakLimit.trim() == ".") {
//       this.intpeakLimit = this.gblFunctions.getLocalStorage(
//         "SP_REPORT_PERCENTILE",
//       );
//       this.renderer.setProperty(
//         this.id_lic_org_history.nativeElement,
//         "value",
//         this.intpeakLimit,
//       );
//       this.insertUserPref();
//     } else {
//       this.gblFunctions.setLocalStorage(
//         "SP_REPORT_PERCENTILE",
//         this.intpeakLimit,
//       );
//       this.insertUserPref();
//     }
//     this.getChartData();
//   }
//   insertUserPref() {
//     this.gblFunctions.gblUserPrefObj["parameters_percentile"] =
//       this.gblFunctions.getLocalStorage("SP_REPORT_PERCENTILE");

//     this.gblFunctions.gblInsertUserPref(this.gblFunctions.gblUserPrefObj);
//   }
//   //PERCENTILE INPUT ENDS
//   public daysCount: any = 0;
//   public xaxisCount: any = 0;
//   public zeroCount: any = 0;
//   public percentileAnnotationDays = 0;

//   getChartData() {
//     // setTimeout(() => {
//     this.reloadKey = "START";
//     this.Tabaction.SPINNER_STATE.next(true); // SHOW SPINNER
//     // }, 10);

//     const ZeroData = this.dbResult.filter((item) => item.qty_dp === 0);
//     this.zeroCount = ZeroData.length; // ZEROS COUNT

//     // const nonZeroData = this.dbResult.filter((item) => item.qty_dp !== 0);
//     // Get unique qty_dp values
//     const uniqueQtyDp = [...new Set(this.dbResult.map((item) => item.qty_dp))];
//     // Total number of records
//     const total = this.dbResult.length;
//     this.xaxisCount = uniqueQtyDp.length; // NON ZERO XAXIS COUNT
//     this.daysCount = this.dbResult.length; // ZEROS + NON ZEROS COUNT
//     // Process each unique qty_dp
//     let result = uniqueQtyDp.map((qty_dp) => {
//       let matching;
//       let maxQtyI;
//       let count;
//       let percentage;
//       if (qty_dp == 0) {
//         matching = this.dbResult.filter((item) => item.qty_dp == 0);
//       } else {
//         matching = this.dbResult.filter((item) => item.qty_dp >= qty_dp);
//       }
//       // For all other qty_dp values: match qty_dp >= value
//       maxQtyI = Math.max(...matching.map((item) => item.qty_i));
//       count = matching.length;
//       percentage = (count / total) * 100;

//       return {
//         qty_dp,
//         count,
//         qty_i: maxQtyI,
//         percentage: percentage.toFixed(1), // rounded to 2 decimals
//       };
//     });

//     //CALCULATE PERCENTILE VALUE
//     let lcl_perc = this.esecPercentile.esecPercentileValue(
//       uniqueQtyDp,
//       this.intpeakLimit,
//     );
//     lcl_perc.val = Number(lcl_perc.val.toFixed(1));
//     // console.log("percentile result : " + JSON.stringify(lcl_perc));
//     this.percentileAnnotationDays = 0;
//     this.dbResult.forEach((element) => {
//       if (element.qty_dp >= lcl_perc.val) {
//         this.percentileAnnotationDays++;
//       }
//     });

//     // Sort descending by qty_dp
//     result.sort((a: any, b: any) => b.qty_dp - a.qty_dp);
//     // Add percentile based on position
//     result = result.map((item, index) => {
//       const percentile = ((result.length - index) / result.length) * 100;
//       return {
//         ...item,
//         percentile: percentile.toFixed(1),
//         percentileAnnotationvalue: lcl_perc.val,
//       };
//     });

//     this.LoadChart(result);
//   }

//   public totalPoints: any = 0;
//   public hunPerPoints: any = 0;
//   public PercentHunPerPoints: any = 0;

//   getPointsData() {
//     var myArgs =
//       "call esms_m.r_organization_history_1('" +
//       this.procServer +
//       "', '" +
//       this.procLicense +
//       "','" +
//       this.gblFunctions.formatDate(this.procStartDate) +
//       "','" +
//       this.gblFunctions.formatDate(this.procEndDate) +
//       "','" +
//       this.HolidayKey +
//       "')";

//     this.api
//       .ESEC_LICENSE_POST("post_view_call", { sql: myArgs })
//       .subscribe((result) => {
//         var dbstatus = result["status"];
//         var dbResult = result["message"];
//         if (dbstatus != "PASS") {
//           this.totalPoints = 0;
//           this.hunPerPoints = 0;
//           this.PercentHunPerPoints = 0;
//           return;
//         } else {
//           this.totalPoints = dbResult[0].total;
//           this.hunPerPoints = dbResult[0].p100;
//           this.PercentHunPerPoints = dbResult[0].pp100;
//         }
//       });
//   }
//   public initial_line3_data: any = [];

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
//   onChartContainerClick() {
//     if (this.id_lic_org_history) {
//       this.id_lic_org_history.nativeElement.blur(); // this works for legend, series, and background clicks
//     }
//     if (this.id_lic_org_history_reduction) {
//       this.id_lic_org_history_reduction.nativeElement.blur(); // this works for legend, series, and background clicks
//     }
//   }
//   LoadChart(data1) {
//     let data = JSON.parse(JSON.stringify(data1));
//     let me = this;
//     var prevYval = 0;
//     let prevYvalPercentile = 0; //  diff series have same y axis val then assign diff variable
//     let issued = [];
//     for (var i = 0; i < data.length; i++) {
//       issued.push(Number(data[i].qty_i));
//     }
//     const maxAryUH = Math.max(...issued);

//     const allCategories = this.gblFunctions.prepareChartData(
//       data,
//       "count",
//       "number",
//     );
//     const barData = this.gblFunctions.prepareChartData(data, "qty_dp", "float");
//     const lineData1 = this.gblFunctions.prepareChartData(
//       data,
//       "qty_i",
//       "float",
//     );
//     const lineData2 = this.gblFunctions.prepareChartData(
//       data,
//       "percentage",
//       "float",
//     );
//     const lineData3 = this.gblFunctions.prepareChartData(
//       data,
//       "percentile",
//       "float",
//     );

//     const lineData4 = this.gblFunctions.prepareChartData(
//       data,
//       "percentileAnnotationvalue",
//       "float",
//     );

//     // const initialIndex: number[] = [];
//     // var initialInterval = this.getModForChart(data);
//     // for (let i = 0; i < allCategories.length; i++) {
//     //   if (i % initialInterval === 0 || i === allCategories.length - 1) {
//     //     initialIndex.push(i);
//     //   }
//     // }
//     // const initialCategories = [];
//     // const initialBarData = [];
//     // const initialLineData1 = [];
//     // const initialLineData2 = [];
//     // const initialLineData3 = [];

//     // for (let i = 0; i < initialIndex.length; i++) {
//     //   const index = initialIndex[i];
//     //   initialCategories.push(allCategories[index]);
//     //   initialBarData.push(barData[index]);
//     //   initialLineData1.push(lineData1[index]);
//     //   initialLineData2.push(lineData2[index]);
//     //   initialLineData3.push(lineData3[index]);
//     // }
//     // this.initial_Categories = JSON.parse(JSON.stringify(initialCategories));
//     // this.initial_bar_data = JSON.parse(JSON.stringify(initialBarData));
//     // this.initial_line1_data = JSON.parse(JSON.stringify(initialLineData1));
//     // this.initial_line2_data = JSON.parse(JSON.stringify(initialLineData2));
//     // this.initial_line3_data = JSON.parse(JSON.stringify(initialLineData3));

//     this.chartOptions = {
//       chart: {
//         animation: false,
//         zoomType: "x",
//         panning: true,
//         panKey: "shift",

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
//         //       let newData = barData.slice(db_MinIndex, db_MaxIndex + 1);
//         //       let newLineData1 = lineData1.slice(db_MinIndex, db_MaxIndex + 1);
//         //       let newLineData2 = lineData2.slice(db_MinIndex, db_MaxIndex + 1);
//         //       let newLineData3 = lineData3.slice(db_MinIndex, db_MaxIndex + 1);

//         //       if (newCategories.length > this.interval) {
//         //         let interval = this.getModForChart(newCategories);
//         //         let filteredCategories = [];
//         //         let filteredBarData = [];
//         //         let filteredLineData1 = [];
//         //         let filteredLineData2 = [];
//         //         let filteredLineData3 = [];

//         //         for (let i = 0; i < newCategories.length; i++) {
//         //           if (i % interval === 0 || i === newCategories.length - 1) {
//         //             filteredCategories.push(newCategories[i]);
//         //             filteredBarData.push(newData[i]);
//         //             filteredLineData1.push(newLineData1[i]);
//         //             filteredLineData2.push(newLineData2[i]);
//         //             filteredLineData3.push(newLineData3[i]);
//         //           }
//         //         }

//         //         newCategories = filteredCategories;
//         //         newData = filteredBarData;
//         //         newLineData1 = filteredLineData1;
//         //         newLineData2 = filteredLineData2;
//         //         newLineData3 = filteredLineData3;
//         //       }

//         //       chart.xAxis[0].setCategories([...newCategories], false);
//         //       chart.series[0].setData([...newLineData1], false);
//         //       chart.series[1].setData([...newData], false);
//         //       chart.series[2].setData([...newLineData2], false);
//         //       chart.series[3].setData([...newLineData3], false);

//         //       chart.redraw();
//         //       chart.showResetZoom();
//         //       return false;
//         //     } else {
//         //       const chart = event.target;
//         //       chart.xAxis[0].setCategories([...this.initial_Categories], false);
//         //       chart.series[0].setData([...this.initial_line1_data], false);
//         //       chart.series[1].setData([...this.initial_bar_data], false);
//         //       chart.series[2].setData([...this.initial_line2_data], false);
//         //       chart.series[3].setData([...this.initial_line3_data], false);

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

//       title: {
//         text: " ",
//         style: {
//           color: "#000000",
//           fontFamily: "system-ui, -apple-system, serif", // Change font family
//         },
//       },
//       credits: {
//         enabled: false,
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
//             formatter: function () {
//               const currentIndex = this.point.index;
//               const currentValue = this.y;
//               const previousPoint = this.series.data[currentIndex - 1];
//               const previousValue = previousPoint ? previousPoint.y : null;

//               if (currentValue !== previousValue) {
//                 return me.valueFormat(currentValue);
//               }
//               return null;
//             },
//           },
//           // series: {
//           events: {
//             legendItemClick: function () {
//               const chart = this.chart;

//               // Defer updates until visibility is toggled
//               setTimeout(() => {
//                 // const percentageSeries = chart.series.find(
//                 //   (s) => s.name === "Percentage"
//                 // );
//                 const percentileSeries = chart.series.find(
//                   (s) => s.name === "Percentile (Based on Days)",
//                 );

//                 // const percentageVisible = percentageSeries?.visible;
//                 const percentileVisible = percentileSeries?.visible;

//                 let newTitle = null;
//                 let showLabels = false;

//                 // if (percentageVisible && percentileVisible) {
//                 //   newTitle = "Percentage / Percentile";
//                 //   showLabels = true;
//                 // } else if (percentageVisible) {
//                 //   newTitle = "Percentage";
//                 //   showLabels = true;
//                 // } else
//                 if (percentileVisible) {
//                   newTitle = "Percentile";
//                   showLabels = true;
//                 }

//                 // Update the axis: keep it visible but toggle labels/title
//                 chart.yAxis[1].update({
//                   title: { text: newTitle, rotation: -90 },
//                   labels: { enabled: showLabels },
//                 });
//               }, 0);

//               return true; // proceed with default legend toggle
//             },
//           },
//         },
//       },
//       tooltip: {
//         formatter: function () {
//           // Format the value based on the new logic
//           let value;

//           // The value to format
//           value = me.valueFormat(this.y);
//           return `<b>${this.key}</b><br/>
//           ${this.series.name}: ${value}<br/>`;
//         },
//       },
//       xAxis: {
//         crosshair: {
//           width: 1,
//           color: "grey",
//         },
//         categories: allCategories,
//         title: {
//           text: "Days Used",
//         },
//         gridLineWidth: 1,
//       },
//       yAxis: [
//         {
//           title: { text: "License Used" },
//           min: 0,

//           max: maxAryUH * 1.1, // scaling ratio since right y axis has 110% instead of 100

//           endOnTick: false,
//           gridLineColor: "0xFF",
//           gridLineDashStyle: "longdash",
//           crosshair: {
//             width: 1,
//             color: "grey",
//           },
//           labels: {
//             // formatter: function () {
//             //   let thisVar = this;
//             //   let val = thisVar.value;
//             //   return val == 0 ? "" : val;
//             // },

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
//           title: { text: null }, // Initially hide the title
//           min: 0,
//           max: 110,
//           endOnTick: false,
//           opposite: true,
//           alternateGridColor: "#fbfbfb",
//           gridLineDashStyle: "longdash",
//           tickLength: 0, // hide ticks
//           labels: {
//             enabled: false, // initially hide labels
//             formatter: function () {
//               // let val = this.value + "%";
//               let val = this.value;
//               return val === 0 || val === 110 ? "" : val;

//               // return val === "0%" || val === "110%" ? "" : val;
//             },
//           },
//           crosshair: {
//             width: 1,
//             color: "grey",
//           },
//         },
//       ],
//       series: [
//         {
//           name: "License Used",
//           data: barData,
//           color: this.gblFunctions.USED_BG_COLOR,
//           type: "column",
//           visible: true,
//           yAxis: 0,
//           lineWidth: 1,
//           animation: {
//             duration: 0,
//           },
//           dataLabels: {
//             // inside: true,
//             // rotation: -90,
//             style: {
//               textOutline: "0px transparent", // Alternative way to remove outline
//               fontSize: "12px",
//               fontWeight: 400,
//             },
//           },
//         },
//         {
//           name: "Issued",
//           data: lineData1,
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
//             y: -6,
//           },
//         },
//         // {
//         //   name: "Percentage",
//         //   data: lineData2,
//         //   color: this.gblFunctions.WA_BG_COLOR,

//         //   type: "line",
//         //   visible: false,
//         //   lineWidth: 1,
//         //   yAxis: 1,
//         //   animation: {
//         //     duration: 0,
//         //   },
//         //   marker: { enabled: true },
//         //   dataLabels: {
//         //     enabled: true,
//         //     style: {
//         //       textOutline: "0px transparent", // Alternative way to remove outline
//         //       fontSize: "12px",
//         //     },
//         //     borderRadius: 3,
//         //     backgroundColor: "rgb(255, 103, 0, .3)",
//         //     y: -6,
//         //   },
//         // },
//         {
//           name: "Percentile (Based on Days)",
//           data: lineData3,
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
//           },
//         },

//         {
//           type: "line",
//           name: `Percentile(${this.intpeakLimit}) => ${
//             lineData4[0] ?? 0
//           } License(s) used in ${me.percentileAnnotationDays} Day(s)`,
//           data: lineData4,
//           color: this.gblFunctions.DP_BG_COLOR,
//           visible: true,
//           dataLabels: {
//             style: {
//               textOutline: "0px transparent", // Alternative way to remove outline
//               fontSize: "12px",
//             },
//             borderRadius: 3,
//             backgroundColor: "rgba(20, 20, 225, .3)",

//             y: -6,
//           },

//           marker: {
//             radius: 0,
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
//               this.gblFunctions.chartDownloadCsv(data1);
//             },
//           },
//         },
//         buttons: this.gblFunctions.HighChartMenu,
//       },
//     };
//     setTimeout(() => {
//       this.chart.redraw();
//       this.reloadKey = "STOP";
//       this.asOn = this.gblFunctions.gblAsOn();
//       this.Tabaction.SPINNER_STATE.next(false);
//     }, 100);
//   }

//   public HolidayKey = "Y";
//   workingDayChange() {
//     this.workingDayChecked = !this.workingDayChecked;
//     if (this.workingDayChecked) {
//       this.HolidayKey = "";
//     } else {
//       this.HolidayKey = "Y";
//     }
//     this.loadData();
//     this.getPointsData();
//   }

//   inputChange() {
//     if (this.reductionProc !== this.reductionLimit) {
//       if (this.reductionLimit != "") this.reductionProc = this.reductionLimit;
//       // IF NGMODEL(reductionLimit) IS NOT EMPTY THEN ASSIGN THE VALUE
//       else {
//         this.reductionLimit = this.reductionProc; // IF NGMODEL(reductionLimit) IS EMPTY THEN ASSIGN THE BACKUP VALUE(reductionProc) TO NGMODEL
//       }

//       this.loadData();
//     }
//   }

//   refresh() {
//     let args = this.gblFunctions.updatePeriods();

//     this.procStartDate = args.sDate;
//     this.procEndDate = args.eDate;
//     this.intpeakLimit = this.gblFunctions.getLocalStorage(
//       "SP_REPORT_PERCENTILE",
//     );

//     this.loadData();
//     this.getPointsData();
//   }
//   getModForChart(data) {
//     const initialVal = Math.ceil(data.length / this.interval);
//     return initialVal;
//   }

//   onWindowResize() {
//     this.screenHeight = window.innerHeight - 111 + "px";
//     this.screenWidth = window.innerWidth - 40 + "px";
//   }
// }
