// import {
//   Component,
//   ElementRef,
//   Renderer2,
//   TemplateRef,
//   ViewChild,
// } from "@angular/core";
// import { MatDialog } from "@angular/material/dialog";
// import {
//   ColDef,
//   ColGroupDef,
//   GetContextMenuItemsParams,
//   GridApi,
//   GridReadyEvent,
//   MenuItemDef,
//   SideBarDef,
// } from "ag-grid-enterprise";
// import { ApiService } from "src/app/api/api.service";
// import { TabactionService } from "src/app/api/tabaction.service";
// import { TabService } from "src/app/tab.service";
// import { labeldictionary } from "../../../../commonLabels";
// import { dictionary } from "../../../../dictionary";
// import { gblFunctions } from "../../../../gblfunction";

// import { dictionary_ag } from "../../../../dictionary-ag";
// import { esecPercentile } from "src/app/esec_functions/esec_percentile";
// import { FormBuilder } from "@angular/forms";
// import regression from "regression";
// @Component({
//   selector: "app-ev3-lic-org-qos",
//   templateUrl: "./ev3-lic-org-qos.component.html",
//   styleUrls: ["./ev3-lic-org-qos.component.css"],
// })
// export class Ev3LicOrgQosComponent {
//   public data = this.api.SPArgs.getValue();
//   public intScreenHeight: number = 0;
//   public screenHeight: any = "0px";
//   public screenWidth: any;
//   public reloadKey: string = "STOP";
//   public asOn: string = "";
//   public dbResult: any = [];
//   public dbUsageResult: any = [];

//   public totalRecords: any = [];
//   public xaxisCount: any = 0;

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
//       type: "line",
//     },
//   };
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

//   public licHrsFormGroup: any = this.fb.group({
//     frmCtrlhrs: ["24"],
//   });

//   public categoryFormGroup: any = this.fb.group({
//     frmCtrlhrs: ["Date"],
//   });

//   public usageStartTimeLabel: any;
//   public usageEndTimeLabel: any;

//   public wrkingHrsKey: any = "24";
//   public categoryKey: any = "date";

//   public categoryFormLinearActual: any = this.fb.group({
//     frmCtrlLinearActual: ["Linear"],
//   });

//   public lhpdCheck: boolean = false;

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
//     private fb: FormBuilder,
//   ) {
//     const self = this;
//     // saving highchart reference
//     this.chartCallback = (chart) => {
//       self.chart = chart;
//     };
//   }

//   public labelArgs: any;

//   public interval: number = 30; // default interval for x axis labels
//   public reductionLimit: any = 1;
//   public reductionProc: any = 1;

//   public allowOverlap: boolean = false;
//   public boolLinear: boolean = true;
//   @ViewChild("chartContainer") chartContainerRef!: ElementRef;
//   selectedOrder = "Order 2";
//   public unUsedLabel: any = "";
//   public totalLabel: any = "";

//   ngOnInit(): void {
//     this.api.myToken = this.myToken;
//     this.screenHeight = window.innerHeight - 111 + "px";
//     this.screenWidth = window.innerWidth - 40 + "px";
//     let sTimeLabel = this.api
//       .getESECData("HOUR_START_USAGE", this.api.UserData.getValue())
//       .split(":");
//     let eTimeLabel = this.api
//       .getESECData("HOUR_END_USAGE", this.api.UserData.getValue())
//       .split(":");
//     this.usageStartTimeLabel = sTimeLabel[0] + ":" + sTimeLabel[1];
//     this.usageEndTimeLabel = eTimeLabel[0] + ":" + eTimeLabel[1];
//     this.assignPopupHeightWidth();
//   }
//   ngAfterViewInit() {
//     this.checkReductionLimit(this.data.latest_issued);
//   }
//   listOnSelect(item) {
//     this.selectedChartData = [];
//     // Update selectedChartData
//     this.selectedChartData = this.rowData
//       .filter((row) => row.select)
//       .flatMap((row) => {
//         if (row.type === "Polynominal") {
//           const selected = row.data?.find(
//             (d: any) => d.key === this.selectedOrder,
//           );
//           return selected ? [selected.seriesName] : [];
//         } else {
//           return [row.seriesName];
//         }
//       });

//     // Update chart visibility
//     if (this.chart) {
//       this.chart.series.forEach((series) => {
//         if (
//           series.name === "Percentage" ||
//           series.name === "Days Used" ||
//           series.name === "Data Points" ||
//           series.name === "Usage Percentage" ||
//           series.name === `Usage Percentage (${this.intpeakLimit})`
//         )
//           return; // keep base line visible
//         const isSelected = this.selectedChartData.some(
//           (name) => series.name === name || name.includes(series.name),
//         );
//         if (series.visible !== isSelected) {
//           series.setVisible(isSelected, false); // no redraw yet
//         }
//         const shouldShowLegend = this.selectedChartData.some(
//           (name) => series.name === name || name.includes(series.name),
//         );

//         // Only update if different
//         if (series.options.showInLegend !== shouldShowLegend) {
//           series.update({ showInLegend: shouldShowLegend }, false); // false = no redraw yet
//         }
//       });

//       this.chart.redraw(); // redraw once
//     }
//   }
//   // @ViewChild("edit", { static: true })
//   // addEditAgentAppTemplateRef: TemplateRef<any>;

//   @ViewChild("edit") addEditAgentAppTemplateRef: TemplateRef<any>;

//   checkReductionLimit(limit: any) {
//     let limitFromSettings = Number(
//       this.api.getESECData(
//         "QOS_REDUCTION_POPUP_VALUE",
//         this.api.ESECWebData.getValue(),
//       ),
//     );
//     //limit is last issued value read from the grid
//     if (limit > limitFromSettings) {
//       this.dialog.open(this.addEditAgentAppTemplateRef, {
//         height: "auto",
//         width: "360px",
//         autoFocus: false,
//         disableClose: true,
//       });
//       this.reductionLimit = this.reductionLimitPopup.trim();
//       this.reductionProc = this.reductionLimit;
//       this.asOn = this.gblFunctions.gblAsOn();
//     } else {
//       this.loadData();
//     }
//   }
//   public reductionLimitPopup: any = "10000";

//   reductionSave() {
//     if (this.reductionLimitPopup.trim().length > 0) {
//       this.reductionLimit = this.reductionLimitPopup.trim();
//       this.reductionProc = this.reductionLimit;

//       this.dialog.closeAll();
//       this.loadData();
//     }
//   }

//   // Save() {
//   //   if (this.reductionProc !== this.reductionLimitPopup) {
//   //     if (this.reductionLimitPopup != "")
//   //       this.reductionProc = this.reductionLimitPopup;
//   //     // IF NGMODEL(reductionLimit) IS NOT EMPTY THEN ASSIGN THE VALUE
//   //     else {
//   //       this.reductionLimitPopup = this.reductionProc; // IF NGMODEL(reductionLimit) IS EMPTY THEN ASSIGN THE BACKUP VALUE(reductionProc) TO NGMODEL
//   //     }
//   //     this.dialog.closeAll();

//   //     this.loadData();
//   //   }
//   // }

//   public startTime: any = "";
//   public endTime: any = "";
//   public str_updatePeriods: any = "";
//   @ViewChild("showLoadingSpinner") showLoadingSpinner: TemplateRef<any>;

//   public spinnerDialogRef: any = "";
//   loadData() {
//     this.annotationLabel = "";
//     this.usageAnnotationLabel = "";
//     this.totalLabel = "";
//     this.unUsedLabel = "";

//     this.spinnerDialogRef = this.dialog.open(this.showLoadingSpinner, {
//       height: "auto",
//       width: "200px",
//       autoFocus: false,
//       disableClose: true,
//     });
//     this.dbResult = [];
//     this.str_updatePeriods = this.gblFunctions.updatePeriods();
//     // this.startTime = this.str_updatePeriods.sTime;
//     // this.endTime = this.str_updatePeriods.eTime;
//     this.startTime =
//       this.wrkingHrsKey == "24" ? "00:00" : this.usageStartTimeLabel;
//     this.endTime = this.wrkingHrsKey == "24" ? "24:00" : this.usageEndTimeLabel;
//     setTimeout(() => {
//       this.reloadKey = "START";
//       this.Tabaction.SPINNER_STATE.next(true); // SHOW SPINNER
//     }, 10);
//     var myArgs = "";

//     if (this.procReportName == "Lic_Org_Qos") {
//       this.labelArgs =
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
//         " call esms_m.r_organization_qos('" +
//         this.procServer +
//         "', '" +
//         this.procLicense +
//         "','" +
//         this.categoryKey +
//         "','" +
//         this.wrkingHrsKey +
//         "','" +
//         this.HolidayKey +
//         "','" +
//         this.reductionProc +
//         "','" +
//         this.gblFunctions.formatDate(this.procStartDate) +
//         "','" +
//         this.gblFunctions.formatDate(this.procEndDate) +
//         "','" +
//         this.startTime +
//         "','" +
//         this.endTime +
//         "')";
//     }
//     //  else if (this.procReportName == "Multi_Org_History") {
//     //   this.labelArgs =
//     //     this.procSite +
//     //     ", " +
//     //     this.procServer +
//     //     ", " +
//     //     this.procFeature +
//     //     ", " +
//     //     this.procStartDate +
//     //     "  To  " +
//     //     this.procEndDate +
//     //     ", Last Issued : " +
//     //     this.gblFunctions.numberWithCommas(this.data.latest_issued);
//     //   myArgs =
//     //     "call esms_m.r_organization_qos('" +
//     //     this.procSite +
//     //     "', '" +
//     //     this.procServer +
//     //     "', '" +
//     //     this.procLicense +
//     //     "','" +
//     //     this.gblFunctions.formatDate(this.procStartDate) +
//     //     "','" +
//     //     this.gblFunctions.formatDate(this.procEndDate) +
//     //     "','" +
//     //     this.HolidayKey +
//     //     "','" +
//     //     this.reductionProc +
//     //     "')";
//     // }
//     this.api
//       .ESEC_LICENSE_POST("post_view_call", { sql: myArgs })
//       .subscribe((result) => {
//         // let res = result['message'];

//         var dbstatus = result["status"];
//         var dbResult = result["message"];

//         // var dbResult = [
//         //   { used: 6943 },
//         //   { used: 6943 },
//         //   { used: 6943 },
//         //   { used: 6942 },
//         //   { used: 6942 },
//         //   { used: 6941 },
//         //   { used: 6941 },
//         //   { used: 6940 },
//         //   { used: 6940 },
//         //   { used: 6940 },
//         //   { used: 6940 },
//         //   { used: 6938 },
//         //   { used: 6938 },
//         //   { used: 6922 },
//         //   { used: 6921 },
//         //   { used: 6918 },
//         //   { used: 6913 },
//         //   { used: 6735 },
//         //   { used: 6328 },
//         // ];
//         let chartData = [];
//         if (dbstatus != "PASS") {
//           let lclMsg = result["message"];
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
//             this.spinnerDialogRef.close();
//           }, 20);
//           return;
//         } else {
//           this.dbResult = dbResult;
//           this.totalLabel =
//             this.categoryKey == "date"
//               ? "Total Days : " +
//                 this.gblFunctions.valueFormat(dbResult?.length)
//               : "Total Data points : " +
//                 this.gblFunctions.valueFormat(dbResult?.length);

//           const ZeroData = this.dbResult.filter((item) => item.used === 0); // ZEROS COUNT
//           this.unUsedLabel =
//             this.categoryKey == "date"
//               ? "Unused Days : " +
//                 this.gblFunctions.valueFormat(ZeroData?.length)
//               : "Unused Data points : " +
//                 this.gblFunctions.valueFormat(ZeroData?.length);

//           this.loadUsageData();
//         }
//       });
//   }

//   loadUsageData() {
//     this.dbUsageResult = [];
//     this.str_updatePeriods = this.gblFunctions.updatePeriods();

//     this.startTime =
//       this.wrkingHrsKey == "24" ? "00:00" : this.usageStartTimeLabel;
//     this.endTime = this.wrkingHrsKey == "24" ? "24:00" : this.usageEndTimeLabel;

//     var myArgs = "";

//     if (this.procReportName == "Lic_Org_Qos") {
//       myArgs =
//         " call esms_m.r_organization_qos_1('" +
//         this.procServer +
//         "', '" +
//         this.procLicense +
//         // "','" +
//         // this.categoryKey +
//         "','" +
//         this.wrkingHrsKey +
//         "','" +
//         this.HolidayKey +
//         "','" +
//         this.reductionProc +
//         "','" +
//         this.gblFunctions.formatDate(this.procStartDate) +
//         "','" +
//         this.gblFunctions.formatDate(this.procEndDate) +
//         // "','" +
//         // this.startTime +
//         // "','" +
//         // this.endTime +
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
//           chartData = [];
//           if (this.chart?.series?.length > 0) {
//             for (let i = this.chart.series?.length - 1; i >= 0; i--) {
//               this.chart.series[i].remove();
//             }
//           }
//           var DIALOG_COLOR = "re";
//           this.gblFunctions.show_alertdialog(dbResult, DIALOG_COLOR);
//           setTimeout(() => {
//             this.dbUsageResult = [];
//             this.reloadKey = "STOP";
//             this.asOn = this.gblFunctions.gblAsOn();
//             this.Tabaction.SPINNER_STATE.next(false);
//             this.spinnerDialogRef.close();
//           }, 20);
//           return;
//         } else {
//           this.dbUsageResult = dbResult;

//           if (this.boolLinear) {
//             this.processDataLinear("");
//             this.processUsageDataLinear("");
//           } else {
//             this.processDataActual("");
//           }

//           if (this.chart?.series?.length > 0) {
//             for (let i = this.chart.series?.length - 1; i >= 0; i--) {
//               this.chart.series[i].remove();
//             }
//           }

//           this.LoadChart();

//           this.spinnerDialogRef.close();
//         }
//       });
//   }
//   //PERCENTILE INPUT STARTS
//   @ViewChild("id_lic_org_history", { static: false })
//   id_lic_org_history: ElementRef;
//   @ViewChild("id_lic_org_history_reduction", { static: false })
//   id_lic_org_history_reduction: ElementRef;

//   // public intpeakLimit: any = this.gblFunctions.getLocalStorage(
//   //   "SP_REPORT_PERCENTILE"
//   // );
//   public intpeakLimit: any = 90;
//   public lcl_percentile: any = 0;
//   onKeyPress_Percentile(event: KeyboardEvent) {
//     const inputElement = event.target as HTMLInputElement;
//     const inputValue = inputElement.value;
//     this.lcl_percentile = inputValue;
//   }
//   public percentageValue: any = 10;

//   percentileChange(event: any) {
//     this.intpeakLimit = event.target.value;

//     if (this.intpeakLimit > 100 || this.intpeakLimit == 0) {
//       this.intpeakLimit = this.lcl_percentile;
//       this.renderer.setProperty(
//         this.id_lic_org_history.nativeElement,
//         "value",
//         this.intpeakLimit,
//       );
//     } else {
//       this.intpeakLimit = event.target.value;
//     }
//   }

//   lastValidValue: string = "";

//   validateInput(event: Event) {
//     const input = event.target as HTMLInputElement;
//     const val = input.value;

//     // Allow empty input (user clearing the field)
//     if (val === "") {
//       this.intpeakLimit = "";
//       this.lastValidValue = "";
//       return;
//     }

//     const validPattern = /^\d+(\.\d{0,1})?$/;
//     const numericValue = parseFloat(val);

//     if (
//       val === "0" ||
//       !validPattern.test(val) ||
//       isNaN(numericValue) ||
//       numericValue > 100
//     ) {
//       // Revert to last valid value
//       input.value = this.lastValidValue;
//       this.intpeakLimit = this.lastValidValue;
//     } else {
//       this.intpeakLimit = val;
//       this.lastValidValue = val;
//     }
//   }

//   onpercentileEnter(event: any) {
//     const inputElement = event.target as HTMLInputElement;
//     this.intpeakLimit = inputElement.value;
//     // if (this.intpeakLimit == 0) {
//     //   this.intpeakLimit = 90;
//     // }
//     this.percentageValue = 100 - this.intpeakLimit;

//     if (this.dbResult.length > 0) {
//       if (this.boolLinear) {
//         this.processDataLinear("CHANGE");
//       } else {
//         this.processDataActual("CHANGE");
//       }
//     }
//     inputElement.blur();
//   }

//   onpercentileBlur(event: any): void {
//     const inputElement = event.target as HTMLInputElement;
//     this.intpeakLimit = inputElement.value;
//     this.percentageValue = 100 - this.intpeakLimit;
//     if (
//       this.intpeakLimit == undefined ||
//       // this.intpeakLimit == 0 ||
//       this.intpeakLimit == "" ||
//       this.intpeakLimit == null
//     ) {
//       this.intpeakLimit = 90;
//     }

//     if (this.dbResult.length > 0) {
//       if (this.boolLinear) {
//         this.processDataLinear("CHANGE");
//       } else {
//         this.processDataActual("CHANGE");
//       }
//     }
//   }

//   //LHPD HOURS STARTS

//   oninputHrsEnter(event: any) {
//     const inputElement = event.target as HTMLInputElement;
//     this.inputHrs = inputElement.value;

//     inputElement.blur();
//   }

//   oninputHrsBlur(event: any): void {
//     const inputElement = event.target as HTMLInputElement;
//     this.inputHrs = inputElement.value;
//     if (
//       this.inputHrs == undefined ||
//       this.inputHrs == "" ||
//       this.inputHrs == null ||
//       Number(this.inputHrs) > 24 ||
//       Number(this.inputHrs) <= 0
//     ) {
//       this.inputHrs = this.gblFunctions.getLocalStorage("SP_REPORT_LHPD");
//     }
//     if (this.dbUsageResult.length > 0) {
//       if (this.boolLinear) {
//         this.processUsageDataLinear("CHANGE");
//       }
//     }
//   }
//   //LHPD HOURS ENDS
//   insertUserPref() {
//     this.gblFunctions.gblUserPrefObj["parameters_percentile"] =
//       this.gblFunctions.getLocalStorage("SP_REPORT_PERCENTILE");

//     this.gblFunctions.gblInsertUserPref(this.gblFunctions.gblUserPrefObj);
//   }
//   //PERCENTILE INPUT ENDS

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
//   public percentileAnnotationValue = 10;
//   public zeroCount: any = 0;

//   public linearData: any;

//   processDataLinear(args) {
//     let resultArray = [];
//     // resultArray[0] = 0;
//     // dbResult Length = 120
//     for (let i = 0; i < this.dbResult.length; i++) {
//       let data = this.dbResult[i]["used"];
//       // if (data == 0) {
//       //   resultArray[0]++;
//       // }

//       // Bucketing
//       for (let j = 1; j <= data; j++) {
//         resultArray[j] = (resultArray[j] || 0) + 1;
//       }
//     }
//     // this.percentileAnnotationValue =
//     //   (this.intpeakLimit * (resultArray.length - 1)) / 100;

//     // this.percentileAnnotationValue = this.percentageValue; // 90

//     // let result = resultArray.map((dayUsed, index) => {
//     //   let percentage = (dayUsed / this.dbResult.length) * 100;
//     //   let licUsed = index; // 0 1 .... 57

//     //   return {
//     //     licUsed,
//     //     dayUsed,
//     //     percentage: Number(percentage.toFixed(1)), // rounded to 2 decimals
//     //   };
//     // });

//     let arrayLength: any;
//     let limitFromSettings = Number(
//       this.api.getESECData(
//         "QOS_REDUCTION_POPUP_VALUE",
//         this.api.ESECWebData.getValue(),
//       ),
//     );

//     // if (this.data.latest_issued > limitFromSettings) {
//     //   // FOR HYPERMESH
//     //   arrayLength = Math.ceil(this.data.latest_issued / this.reductionLimit);
//     // } else if (resultArray.length > this.data.latest_issued) {
//     //   // IF DB VALUE GRETAER THAN LAST ISSUED
//     //   arrayLength = resultArray.length;
//     // } else {
//     //   arrayLength = this.data.latest_issued;
//     // }
//     arrayLength = resultArray.length - 1;
//     let result = Array.from({ length: arrayLength }, (_, i) => {
//       let licUsed = i + 1; // 1..latest_issued
//       let dayUsed = resultArray[i + 1] ?? 0; // if resultArray shorter, fallback to 0
//       let percentage = (dayUsed / this.dbResult.length) * 100;

//       return {
//         licUsed,
//         dayUsed,
//         percentage: Number(percentage.toFixed(1)),
//       };
//     });

//     this.linearData = result;
//     if (args == "CHANGE") {
//       if (this.chart?.series?.length > 0) {
//         for (let i = this.chart.series?.length - 1; i >= 0; i--) {
//           this.chart.series[i].remove();
//         }
//       }

//       this.LoadChart();
//     }
//   }

//   public actualData: any;
//   processDataActual(args) {
//     this.boolShowChartPopup = false;
//     const nonZeroData = this.dbResult.filter((item) => item.used !== 0);
//     // Get unique qty_dp values
//     const uniqueUsed = [...new Set(nonZeroData.map((item) => item.used))];
//     // Total number of records
//     // const total = nonZeroData.length;
//     this.xaxisCount = uniqueUsed.length;

//     // Process each unique qty_dp
//     let result = uniqueUsed.map((licUsed) => {
//       let matching;
//       let dayUsed;
//       let percentage;
//       // if (licUsed == 0) {
//       //   matching = this.dbResult.filter((item) => item.used == 0);
//       // } else {
//       //   matching = this.dbResult.filter((item) => item.used >= licUsed);
//       // }
//       matching = nonZeroData.filter((item) => item.used >= licUsed);

//       // For all other used values: match qty_dp >= value
//       dayUsed = matching.length;
//       percentage = (dayUsed / this.dbResult.length) * 100;

//       return {
//         licUsed,
//         dayUsed,
//         percentage: percentage.toFixed(1), // rounded to 2 decimals
//       };
//     });

//     //CALCULATE PERCENTILE VALUE
//     let lcl_perc = this.esecPercentile.esecPercentileValue(
//       uniqueUsed,
//       this.intpeakLimit,
//     );
//     // this.percentileAnnotationValue = Number(lcl_perc.val.toFixed(1));
//     // this.percentileAnnotationValue = this.percentageValue;

//     // Sort descending by qty_dp
//     result.sort((a: any, b: any) => a.licUsed - b.licUsed);
//     // Add percentile based on position
//     // result = result.map((item, index) => {
//     //   const percentile = ((result.length - index) / result.length) * 100;
//     //   return {
//     //     ...item,
//     //     // percentile: percentile.toFixed(2),
//     //     percentileAnnotationvalue: lcl_perc.val,
//     //   };
//     // });

//     this.actualData = result;

//     if (args == "CHANGE") {
//       if (this.chart?.series?.length > 0) {
//         for (let i = this.chart.series?.length - 1; i >= 0; i--) {
//           this.chart.series[i].remove();
//         }
//       }

//       this.LoadChart();
//     }
//   }

//   public inputHrs: any = this.gblFunctions.getLocalStorage("SP_REPORT_LHPD");
//   public linearUsageData: any;
//   processUsageDataLinear(args) {
//     let licUsed = [];
//     for (let i = 0; i < this.dbUsageResult.length; i++) {
//       let data = this.dbUsageResult[i]["used"];
//       let licVal = Math.ceil(data / Number(this.inputHrs));
//       licUsed.push(licVal);
//     }

//     let resultArray = [];
//     for (let i = 0; i < licUsed.length; i++) {
//       let licVal = licUsed[i];

//       // Bucketing
//       for (let j = 1; j <= licVal; j++) {
//         resultArray[j] = (resultArray[j] || 0) + 1;
//       }
//     }

//     // for (let val of licUsed) {
//     //   resultArray[val] = (resultArray[val] || 0) + 1;
//     // }

//     let arrayLength = resultArray.length - 1;
//     let result = Array.from({ length: arrayLength }, (_, i) => {
//       let licUsed = i + 1; // 1..latest_issued
//       let dayUsed = resultArray[i + 1] ?? 0; // if resultArray shorter, fallback to 0
//       let percentage = (dayUsed / this.dbUsageResult.length) * 100;

//       return {
//         licUsed,
//         dayUsed,
//         percentage: Number(percentage.toFixed(1)),
//       };
//     });
//     this.linearUsageData = result;

//  // console.log("bucketing result ", resultArray);
//  // console.log("fnal result ", result);

//     if (args == "CHANGE") {
//       if (this.chart?.series?.length > 0) {
//         for (let i = this.chart.series?.length - 1; i >= 0; i--) {
//           this.chart.series[i].remove();
//         }
//       }

//       this.LoadChart();
//     }
//   }
//   public licenseUsedIndex: any = 0;
//   public boolShowAnnotation = true;
//   public fullscreen: string = "View in full screen";
//   public annotationLabel = "";
//   public usageAnnotationLabel = "";

//   lhpdSelectionChange(event: any): void {
//     this.lhpdCheck = event.target.checked;
//     this.LoadChart();
//   }
//   LoadChart() {
//     // this.rowData = [];
//     // this.selectedOrder = "Order 2";
//     let data;
//     if (this.boolLinear) {
//       data = [...this.linearData];
//     } else {
//       data = [...this.actualData];
//     }
//     let me = this;
//     let xaxisLabel = 0;
//     var prevYval = 0;
//     this.toolbarGrid = `Extrapolation : Percentage : `;

//     let lclXAxis = this.gblFunctions.prepareChartData(data, "licUsed", "float");
//     let yAxisPercentage = this.gblFunctions.prepareChartData(
//       data,
//       "percentage",
//       "float",
//     );

//     const yAxisDaysUsed = this.gblFunctions.prepareChartData(
//       data,
//       "dayUsed",
//       "number",
//     );
//     const dbXYDaysUsedData = lclXAxis.map((x, i) => [x, yAxisDaysUsed[i]]);

//     // Build [x, y] pairs
//     const dbXYPercentageData = lclXAxis.map((x, i) => [x, yAxisPercentage[i]]);

//     //  Prepare regression inputs
//     const regressionInputLinear = dbXYPercentageData;

//     //  Linear regression
//     const result = regression.linear(regressionInputLinear);
//     const m = result.equation[0];
//     const b = result.equation[1];

//     const xIntercept = m > 0 ? -b / m : 0; // y = m*x + b → At y=0 => x = -b/m

//     const xValues = lclXAxis;
//     let extendedX = [...xValues];

//     let xMax = Math.max(...lclXAxis);

//     while (xMax < xIntercept) {
//       xMax += 1; // increase X by 1
//       if (xMax > xIntercept) {
//         extendedX.push(Number(xIntercept));
//         break;
//       }
//       extendedX.push(xMax); // add to X-axis array
//     }

//     let linearYaxisValue: any = [];

//     // extendedX.map((x) => {
//     //   const [_, y] = result.predict(x);
//     //   // let yvalue = y < 0 ? 0 : y;
//     //   linearYaxisValue.push(y);
//     // });

//     let linearPoints = extendedX.map((x, i) => {
//       const [_, y] = result.predict(x);
//       linearYaxisValue.push(y);

//       return {
//         x, // index shifted by -1
//         y,
//       };
//     });
//     //  Polynomial regression (degree 2)
//     const regressionSecOrder = regression.polynomial(dbXYPercentageData, {
//       order: 2,
//       precision: 6,
//     });

//     // The coefficients are stored in regressionSecOrder.equation
//     // For a 2nd-order polynomial: y = d*x² + e*x + f
//     const [d, e, f] = regressionSecOrder.equation;
//     let secOrderXintercept = this.getSecOrderXIntercept(d, e, f);
//     let secOrderExtendX = [...extendedX];
//     if (
//       !secOrderExtendX.includes(secOrderXintercept) &&
//       secOrderXintercept != 0
//     ) {
//       secOrderExtendX.push(secOrderXintercept);
//     }

//     secOrderExtendX.sort((a, b) => a - b);
//     let polynominalSecOrderYaxisValue: any = [];

//     // Predict polynomial points for each X
//     // extendedX.map((x) => {
//     //   const [_, yPred] = regressionSecOrder.predict(x);
//     //   // let yvalue = yPred < 0 ? 0 : yPred;
//     //   polynominalSecOrderYaxisValue.push(yPred);
//     //   return { x: x - 1, y: yPred }; // clip negatives
//     // });

//     let polynominalSecOrderPoints = secOrderExtendX.map((x) => {
//       const [_, yPred] = regressionSecOrder.predict(x);
//       // let yvalue = yPred < 0 ? 0 : yPred;
//       polynominalSecOrderYaxisValue.push(yPred);
//       return { x, y: yPred }; // clip negatives
//     });
//     //  Polynomial regression (degree 3)
//     const regressionThirdOrder = regression.polynomial(dbXYPercentageData, {
//       order: 3,
//       precision: 6,
//     });

//     let [a_coeff, b_coeff, c_coeff, d_coeff] = regressionThirdOrder.equation;
//     let thirdOrderXintercept = this.getThirdOrderXIntercept(
//       a_coeff,
//       b_coeff,
//       c_coeff,
//       d_coeff,
//     );
//     let thirdOrderExtendX = [...extendedX];

//     if (
//       !thirdOrderExtendX.includes(thirdOrderXintercept) &&
//       thirdOrderXintercept != 0
//     ) {
//       thirdOrderExtendX.push(thirdOrderXintercept);
//     }
//     // Sort so points are in order
//     thirdOrderExtendX.sort((a, b) => a - b);
//     let polynominalThirdOrderYaxisValue: any = [];

//     // Predict polynomial points for each X
//     // extendedX.map((x) => {
//     //   const [_, yPred] = regressionThirdOrder.predict(x);
//     //   // let yvalue = yPred < 0 ? 0 : yPred;
//     //   polynominalThirdOrderYaxisValue.push(yPred);
//     //   return { x: x - 1, y: yPred }; // clip negatives
//     // });

//     let polynominalThirdOrderPoints = thirdOrderExtendX.map((x) => {
//       const [_, yPred] = regressionThirdOrder.predict(x);
//       // let yvalue = yPred < 0 ? 0 : yPred;
//       polynominalThirdOrderYaxisValue.push(yPred);
//       return { x, y: yPred }; // clip negatives
//     });

//     //  Polynomial regression (degree 4)
//     const regressionFourthOrder = regression.polynomial(dbXYPercentageData, {
//       order: 4,
//       precision: 6,
//     });
//     let [e_coeff, f_coeff, g_coeff, h_coeff, i_coeff] =
//       regressionFourthOrder.equation;
//     let fourthOrderXintercept = this.getFourthOrderXIntercept(
//       e_coeff,
//       f_coeff,
//       g_coeff,
//       h_coeff,
//       i_coeff,
//     );
//     let fourthOrderExtendX = [...extendedX];

//     if (
//       !fourthOrderExtendX.includes(fourthOrderXintercept) &&
//       fourthOrderXintercept != 0
//     ) {
//       fourthOrderExtendX.push(fourthOrderXintercept);
//     }
//     // Sort so points are in order
//     fourthOrderExtendX.sort((a, b) => a - b);
//     let polynominalFourthOrderYaxisValue: any = [];

//     // Predict polynomial points for each X
//     // extendedX.map((x) => {
//     //   const [_, yPred] = regressionFourthOrder.predict(x);
//     //   // let yvalue = yPred < 0 ? 0 : yPred;
//     //   polynominalFourthOrderYaxisValue.push(yPred);
//     //   return { x: x - 1, y: yPred }; // clip negatives
//     // });

//     let polynominalFourthOrderPoints = fourthOrderExtendX.map((x) => {
//       const [_, yPred] = regressionFourthOrder.predict(x);
//       // let yvalue = yPred < 0 ? 0 : yPred;
//       polynominalFourthOrderYaxisValue.push(yPred);
//       return { x, y: yPred }; // clip negatives
//     });
//     const num = Number(me.percentageValue.toFixed(1)); // GIVEN PERCENTAGE INPUT VALUE fixed to 1

//     //LINEAR ANNOTATION VALUE
//     let linearResult: any = this.getPercentageValue(
//       extendedX,
//       linearYaxisValue,
//     );
//     let linearIdx = linearResult.index;
//     let linearVal = linearResult.licCnt;
//     let linearXaxisVal = linearResult.xaxisVal;

//     //polynominalSecOrder ANNOTATION VALUE
//     let polynominalSecOrderResult: any = this.getPercentageValue(
//       secOrderExtendX,
//       polynominalSecOrderYaxisValue,
//     );
//     let polynominalSecOrderIdx = polynominalSecOrderResult.index;
//     let polynominalSecOrderVal = polynominalSecOrderResult.licCnt;
//     let polynominalSecOrderXaxisVal = polynominalSecOrderResult.xaxisVal;

//     //polynominalThirdOrder ANNOTATION VALUE
//     let polynominalThirdOrderResult: any = this.getPercentageValue(
//       thirdOrderExtendX,
//       polynominalThirdOrderYaxisValue,
//     );
//     let polynominalThirdOrderIdx = polynominalThirdOrderResult.index;
//     let polynominalThirdOrderVal = polynominalThirdOrderResult.licCnt;
//     let polynominalThirdOrderXaxisVal = polynominalThirdOrderResult.xaxisVal;

//     //polynominalFourthOrder ANNOTATION VALUE
//     let polynominalFourthOrderResult: any = this.getPercentageValue(
//       fourthOrderExtendX,
//       polynominalFourthOrderYaxisValue,
//     );
//     let polynominalFourthOrderIdx = polynominalFourthOrderResult.index;
//     let polynominalFourthOrderVal = polynominalFourthOrderResult.licCnt;
//     let polynominalFourthOrderXaxisVal = polynominalFourthOrderResult.xaxisVal;

//     let idx = -1;
//     let xFraction = 0;

//     this.boolShowAnnotation = true; //ANNOTATION SERIES VISIBLE BASED ON THE BOOL
//     let licCnt;
//     let normalVal: any = "";

//     if (yAxisPercentage.length > 0) {
//       //IS THERE NO yAxisPercentage came using reduction change
//       for (let i = 0; i < yAxisPercentage.length - 1; i++) {
//         //[1,2,3]
//         const current = yAxisPercentage[i]; // index of 0,1 can enter to this loop..index 2 cannot enter
//         const next = yAxisPercentage[i + 1];

//         if (num <= current && num >= next && current !== next) {
//           const range = current - next; // Important: descending range // 13.3 - 9.2 = 4.1
//           const positionInRange = current - num; //13.3 - percentileAnnotationValue (10) = 3.3
//           xFraction = positionInRange / range; //3.3 / 4.1 = 0.8

//           idx = i + xFraction;
//           this.licenseUsedIndex = i; // THIS INDEX USED TO GET THE ANNOTATION LABEL.. TO MAP WITH XAXISARRAY
//         }
//         if (current === num && next === num) {
//           idx = i + 1;
//           this.licenseUsedIndex = i;
//         }
//       }

//       // If index not found, fallback
//       if (idx === -1) {
//         const exactIdx = yAxisPercentage.findIndex(
//           (x) => Number(x.toFixed(1)) === num,
//         );

//         if (exactIdx !== -1) {
//           idx = exactIdx; // IF yAxisPercentage ARRAY HAS LENGTH AS ONE, IT WILL USE WHEN THE percentageValue(100 - INPUT) EXACTLY MATCHES WITH  yAxisPercentage ARRAY VALUE THEN IT WILL PLOT ANNOTATION LINE
//           this.licenseUsedIndex = idx;
//         } else {
//           this.boolShowAnnotation = false; // IF yAxisPercentage ARRAY HAS NO PERCENTAGE VALUE THAT MATCHES WITH percentageValue(100 - INPUT) THEN ERROR MSG IS SHOWN AND ANNOTATION SERIES IS HIDDEN
//           this.annotationLabel = "QOS not achievable";
//           normalVal = "QOS not achievable";
//         }
//       }

//       if (lclXAxis.length > 1) {
//         let xaxis1 = lclXAxis[this.licenseUsedIndex]; //get the xaxis value e.g 18
//         let xaxis2 = lclXAxis[this.licenseUsedIndex + 1]; //get the xaxis value e.g 20

//         let xaxisdiff = xaxis2 - xaxis1;
//         xaxisLabel = xFraction * xaxisdiff;
//       }

//       licCnt = this.boolLinear
//         ? lclXAxis[me.licenseUsedIndex] + xFraction
//         : lclXAxis[me.licenseUsedIndex] + xaxisLabel;

//       let lcl_lic = Number(licCnt.toFixed(1)) * Number(this.reductionProc);
//       if (this.boolShowAnnotation) {
//         this.annotationLabel = `License Required: ${this.gblFunctions.valueFormat(
//           Number(lcl_lic.toFixed(1)),
//         )}`;
//         normalVal = this.gblFunctions.valueFormat(Number(lcl_lic.toFixed(1)));
//       }
//     } else {
//       this.boolShowAnnotation = false; // IF  yAxisPercentage ARRAY HAS NO LENGTH THEN ALSO ERROR MSG IS SHOWN AND ANNOTATION SERIES IS HIDDEN
//       this.annotationLabel = "QOS not achievable";
//       normalVal = "QOS not achievable";
//     }

//  // console.log("normal Lic Count", normalVal);
//  // console.log("linear Lic Count", linearVal);
//  // console.log("polynominal 2nd Order Lic Count", polynominalSecOrderVal);
//  // console.log("polynominal 3rd Order Lic Count", polynominalThirdOrderVal);
//  // console.log("polynominal 4th Order Lic Count", polynominalFourthOrderVal);

//     // Update top-level licCount values
//     const normalItem = this.rowData.find((item) => item.type === "Normal");
//     if (normalItem) {
//       normalItem.licCount = normalVal;
//       normalItem.seriesName = `Percentage (${this.intpeakLimit})`;
//     }

//     const linearItem = this.rowData.find((item) => item.type === "Linear");
//     if (linearItem) {
//       linearItem.licCount = linearVal;
//       linearItem.seriesName = [
//         "Percentage (Linear Regression)",
//         `Linear (${this.intpeakLimit})`,
//       ];
//     }

//     // Update nested Polynominal licCounts
//     const polyItem = this.rowData.find((item) => item.type === "Polynominal");
//     if (polyItem && Array.isArray(polyItem.data)) {
//       polyItem.data.forEach((d) => {
//         switch (d.key) {
//           case "Order 2":
//             d.licCount = polynominalSecOrderVal;
//             d.seriesName = [
//               "Percentage (Polynominal Regression 2nd Order)",
//               `Polynominal 2nd Order (${this.intpeakLimit})`,
//             ];

//             break;
//           case "Order 3":
//             d.licCount = polynominalThirdOrderVal;
//             d.seriesName = [
//               "Percentage (Polynominal Regression 3rd Order)",
//               `Polynominal 3rd Order (${this.intpeakLimit})`,
//             ];

//             break;
//           case "Order 4":
//             d.licCount = polynominalFourthOrderVal;
//             d.seriesName = [
//               "Percentage (Polynominal Regression 4th Order)",
//               `Polynominal 4th Order (${this.intpeakLimit})`,
//             ];

//             break;
//         }
//       });
//     }
//     this.rowData = [normalItem, linearItem, polyItem];

//     //USAGE DATA PERCENTAGE SERIES

//     let lclUsageXAxis = this.gblFunctions.prepareChartData(
//       this.linearUsageData,
//       "licUsed",
//       "float",
//     );
//     let usageYAxisPercentage = this.gblFunctions.prepareChartData(
//       this.linearUsageData,
//       "percentage",
//       "float",
//     );

//     // const yAxisDaysUsed = this.gblFunctions.prepareChartData(
//     //   data,
//     //   "dayUsed",
//     //   "number"
//     // );
//     const dbUsageXYPercentageData = lclUsageXAxis.map((x, i) => [
//       x,
//       usageYAxisPercentage[i],
//     ]);

//     //Usage Data ANNOTATION VALUE
//     let usageDataResult: any = this.getPercentageValue(
//       lclUsageXAxis,
//       usageYAxisPercentage,
//     );
//     this.usageAnnotationLabel = usageDataResult.licCnt;
//     let UsageXaxisVal = usageDataResult.xaxisVal;

//     this.chartOptions = {
//       chart: {
//         animation: false,
//         zoomType: "x",
//         panning: true,
//         panKey: "shift",

//         events: {
//           load: function () {
//             const chart = this;

//             // Your fullscreen toggle code...
//             document.addEventListener("fullscreenchange", () => {
//               const isFullscreen = !!document.fullscreenElement;
//               const newText = isFullscreen
//                 ? "Exit from full screen"
//                 : "View in full screen";
//               if (
//                 chart.options?.exporting?.menuItemDefinitions?.viewFullscreen
//               ) {
//                 chart.update({
//                   exporting: {
//                     menuItemDefinitions: {
//                       viewFullscreen: {
//                         text: newText,
//                       },
//                     },
//                   },
//                 });
//               }
//               me.chart?.reflow(); // Resize chart

//               me.chart?.redraw(); // Redraw chart elements
//             });
//           },
//           selection: function (event) {
//             if (event.xAxis) {
//               // Zoomed in → set x offset to 0
//               this.update({
//                 plotOptions: {
//                   column: {
//                     dataLabels: {
//                       x: 0,
//                     },
//                   },
//                 },
//               });
//             }
//           },
//         },
//       },

//       title: {
//         text: "",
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
//           pointRange: 1,

//           marker: {
//             enabled: true,
//             symbol: "circle",
//             radius: 3,
//           },
//           animation: {
//             duration: 0,
//           },
//           style: {
//             color: "#000000",
//             fontFamily: "system-ui, -apple-system, serif", // Change font family
//           },

//           dataLabels: {
//             enabled: this.show_label,
//             allowOverlap: this.allowOverlap,
//             inside: false, // keep labels outside the bars
//             crop: false, // keep labels outside the bars
//             overflow: "none", // keep labels outside the bars
//             x: 5, // positive value move labels left side.
//             // useHTML: true, // needed for HTML spaces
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
//           events: {
//             legendItemClick: function () {
//               const chart = this.chart;

//               // Defer updates until visibility is toggled
//               setTimeout(() => {
//                 let lclVal =
//                   me.categoryKey == "date" ? "Days Used" : "Data Points";
//                 const percentileSeries = chart.series.find(
//                   (s) => s.name === lclVal,
//                 );

//                 const percentileVisible = percentileSeries?.visible;

//                 let newTitle = null;
//                 let showLabels = false;

//                 if (percentileVisible) {
//                   newTitle =
//                     me.categoryKey == "date" ? "Days Used" : "Data Points";
//                   showLabels = true;
//                 }

//                 // Update the axis: keep it visible but toggle labels/title
//                 chart.yAxis[1].update({
//                   title: { text: newTitle, rotation: -90 },
//                   style: {
//                     color: "#000000",
//                     fontFamily: "system-ui, -apple-system, serif", // Change font family
//                   },
//                   labels: { enabled: showLabels },
//                 });

//                 // console.log("Updated visible series:", visibleSeries);
//               }, 0);

//               return true; // proceed with default legend toggle
//             },
//           },
//         },
//       },
//       tooltip: {
//         formatter: function () {
//           if (this.point.customTooltip) {
//             return this.point.customTooltip;
//           }
//           return `<b>${this.key.toFixed(1)}</b><br/>${
//             this.series.name
//           }: ${me.valueFormat(this.y)}`;
//         },
//       },

//       xAxis: [
//         {
//           // Primary axis (for bar/category series)
//           crosshair: {
//             width: 1,
//             color: "grey",
//           },
//           categories: this.boolLinear ? null : lclXAxis,
//           tickInterval: 1,
//           startOnTick: false,
//           endOnTick: false,
//           title: { text: "License Used" },
//           gridLineWidth: 1,
//           events: {
//             setExtremes: function (e) {
//               if (
//                 typeof e.min === "undefined" &&
//                 typeof e.max === "undefined"
//               ) {
//                 this.chart.update({
//                   plotOptions: {
//                     column: { dataLabels: { x: 5 } },
//                   },
//                 });
//               }
//             },
//           },
//         },
//       ],

//       yAxis: [
//         {
//           title: { text: "Percentage" }, // Initially hide the title
//           min: 0,
//           // max: 110,
//           endOnTick: false,
//           alternateGridColor: "#fbfbfb",
//           gridLineDashStyle: "longdash",
//           tickLength: 0, // hide ticks
//           labels: {
//             enabled: true, // initially hide labels
//             inside: false, // keep labels outside the bars
//             crop: false,
//             formatter: function () {
//               let val = this.value + "%";
//               return val === "0%" ? "" : val;
//             },
//           },
//           crosshair: {
//             width: 1,
//             color: "grey",
//           },
//         },
//         {
//           title: {
//             text: null,
//             style: {
//               color: "#000000",
//               fontFamily: "system-ui, -apple-system, serif", // Change font family
//             },
//           },
//           min: 0,
//           max: this.dbResult.length * 1.1, // scaling ratio since right y axis has 110% instead of 100
//           endOnTick: false,
//           opposite: true,
//           gridLineColor: "0xFF",
//           crosshair: {
//             width: 1,
//             color: "grey",
//           },
//           labels: {
//             enabled: false,
//             formatter: function () {
//               // Format the value based on the new logic
//               let value;
//               // The value to format
//               value = me.valueFormat(this.value);
//               return value == 0 ? "" : value;
//             },
//           },
//         },
//       ],
//       series: [
//         {
//           name: "Percentage",
//           // data: yAxisPercentage,
//           data: this.boolLinear ? dbXYPercentageData : yAxisPercentage,

//           color: "#46C2CB",
//           type: "column",
//           visible: this.boolLinear ? false : true,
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
//               fontWeight: 400,
//             },
//           },
//         },
//         {
//           name: this.categoryKey == "date" ? "Days Used" : "Data Points",
//           data: this.boolLinear ? dbXYDaysUsedData : yAxisDaysUsed,
//           zIndex: this.gblFunctions.ISSUED_ZINDEX,
//           color: this.gblFunctions.WA_BG_COLOR,
//           type: "line",
//           visible: false,
//           yAxis: 1,
//           lineWidth: 1,
//           animation: {
//             duration: 0,
//           },
//           dataLabels: {
//             style: {
//               textOutline: "0px transparent", // Alternative way to remove outline
//               fontSize: "12px",
//             },
//             borderRadius: 3,
//             backgroundColor: "rgb(255, 103, 0, .3)",
//             // y: -6,
//           },
//         },

//         ...(this.boolShowAnnotation
//           ? [
//               {
//                 type: "line",
//                 name: `Percentage (${this.intpeakLimit})`,
//                 yAxis: 1,
//                 zIndex: this.gblFunctions.ISSUED_ZINDEX,

//                 data: [
//                   {
//                     x: this.boolLinear
//                       ? (lclXAxis[me.licenseUsedIndex] + xFraction).toFixed(1)
//                       : idx,
//                     y: 0,
//                     customTooltip: `<b>License Required :</b>${
//                       this.boolLinear
//                         ? (lclXAxis[me.licenseUsedIndex] + xFraction).toFixed(1)
//                         : (lclXAxis[me.licenseUsedIndex] + xaxisLabel).toFixed(
//                             1,
//                           )
//                     }`,
//                   },
//                   {
//                     x: this.boolLinear
//                       ? (lclXAxis[me.licenseUsedIndex] + xFraction).toFixed(1)
//                       : idx,
//                     y: this.dbResult.length,
//                     customTooltip: `<b>License Required :</b>${
//                       this.boolLinear
//                         ? (lclXAxis[me.licenseUsedIndex] + xFraction).toFixed(1)
//                         : (lclXAxis[me.licenseUsedIndex] + xaxisLabel).toFixed(
//                             1,
//                           )
//                     }`,
//                   },
//                 ],

//                 color: this.gblFunctions.DP_BG_COLOR,
//                 visible: this.boolLinear ? false : true,
//                 showInLegend: this.boolLinear ? false : true, // show legend entry by default
//                 dataLabels: {
//                   formatter: function () {
//                     return this.y == 0
//                       ? null
//                       : this.boolLinear
//                       ? (lclXAxis[me.licenseUsedIndex] + xFraction).toFixed(1)
//                       : (lclXAxis[me.licenseUsedIndex] + xaxisLabel).toFixed(1); // Show x-axis value as label
//                   },
//                   style: {
//                     textOutline: "0px transparent", // Alternative way to remove outline
//                     fontSize: "12px",
//                   },
//                   borderRadius: 3,
//                   backgroundColor: "rgba(20, 20, 225, .3)",

//                   y: -6,
//                 },

//                 marker: {
//                   radius: 0,
//                 },
//               },
//             ]
//           : []),

//         ...(this.boolLinear
//           ? [
//               {
//                 type: "line",
//                 name: `Usage Percentage`,
//                 yAxis: 0,
//                 zIndex: this.gblFunctions.ISSUED_ZINDEX,

//                 data: dbUsageXYPercentageData,

//                 color: "#c508c5",
//                 visible: this.lhpdCheck,
//                 showInLegend: this.lhpdCheck,
//                 lineWidth: 1,
//                 animation: {
//                   duration: 0,
//                 },
//                 dataLabels: {
//                   style: {
//                     textOutline: "0px transparent", // Alternative way to remove outline
//                     fontSize: "12px",
//                   },
//                   borderRadius: 3,
//                   backgroundColor: "rgb(197, 8, 197, .3)",
//                   // y: -6,
//                 },
//               },
//             ]
//           : []),
//         ...(this.boolLinear && this.usageAnnotationLabel != "QOS not achievable"
//           ? [
//               {
//                 type: "line",
//                 name: `Usage Percentage (${this.intpeakLimit})`,
//                 yAxis: 1,
//                 zIndex: this.gblFunctions.ISSUED_ZINDEX,

//                 data: [
//                   {
//                     x: UsageXaxisVal,
//                     y: 0,
//                     customTooltip: `<b>License Required :</b>${UsageXaxisVal.toFixed(
//                       1,
//                     )}`,
//                   },
//                   {
//                     x: UsageXaxisVal,
//                     y: this.dbResult.length,
//                     customTooltip: `<b>License Required :</b>${UsageXaxisVal.toFixed(
//                       1,
//                     )}`,
//                   },
//                 ],

//                 color: "#c508c5",
//                 visible: this.lhpdCheck,
//                 showInLegend: this.lhpdCheck,

//                 dataLabels: {
//                   formatter: function () {
//                     return this.y == 0 ? null : UsageXaxisVal.toFixed(1); // Show x-axis value as label
//                   },
//                   style: {
//                     textOutline: "0px transparent", // Alternative way to remove outline
//                     fontSize: "12px",
//                   },
//                   borderRadius: 3,
//                   backgroundColor: "rgb(197, 8, 197, .3)",

//                   y: -6,
//                 },

//                 marker: {
//                   radius: 0,
//                 },
//               },
//             ]
//           : []),

//         ...(this.boolLinear && linearVal != "QOS not achievable"
//           ? [
//               {
//                 name: "Percentage (Linear Regression)",
//                 type: "line",
//                 zIndex: this.gblFunctions.ISSUED_ZINDEX,

//                 visible: false,
//                 showInLegend: false, // show legend entry by default

//                 data: linearPoints,
//                 color: "red",
//                 yAxis: 0,
//                 animation: {
//                   duration: 0,
//                 },
//                 // dashStyle: "Dash",
//                 marker: { enabled: true },
//                 dataLabels: {
//                   style: {
//                     textOutline: "0px transparent", // Alternative way to remove outline
//                     fontSize: "12px",
//                     fontWeight: 400,
//                   },

//                   // formatter: function () {
//                   //   let thisVar = this;
//                   //   if (thisVar.y != prevYval) {
//                   //     prevYval = thisVar.y;
//                   //     return (
//                   //       '<span style="font-weight: 500;">' +
//                   //       prevYval.toFixed(1) +
//                   //       "</span>"
//                   //     ); // Adding font weight using HTML
//                   //   }
//                   // },
//                   formatter: function () {
//                     let thisVar = this;
//                     const currentIndex = this.point.index;
//                     const currentValue = this.y;
//                     const previousPoint = this.series.data[currentIndex - 1];
//                     const previousValue = previousPoint
//                       ? previousPoint.y
//                       : null;

//                     if (currentValue !== previousValue) {
//                       return (
//                         '<span style="font-weight: 500;">' +
//                         currentValue.toFixed(1) +
//                         "</span>"
//                       ); // Adding font weight using HTML
//                     }
//                     return null;
//                   },
//                 },
//               },

//               {
//                 type: "line",
//                 name: `Linear (${this.intpeakLimit})`,
//                 yAxis: 1,
//                 zIndex: this.gblFunctions.ISSUED_ZINDEX,

//                 data: [
//                   {
//                     x: linearXaxisVal,
//                     y: 0,
//                     customTooltip: `<b>License Required :</b>${linearXaxisVal.toFixed(
//                       1,
//                     )}`,
//                   },
//                   {
//                     x: linearXaxisVal,
//                     y: this.dbResult.length,
//                     customTooltip: `<b>License Required :</b>${linearXaxisVal.toFixed(
//                       1,
//                     )}`,
//                   },
//                 ],

//                 color: "red",
//                 visible: false,
//                 showInLegend: false, // show legend entry by default
//                 dataLabels: {
//                   formatter: function () {
//                     return this.y == 0 ? null : linearXaxisVal.toFixed(1); // Show x-axis value as label
//                   },
//                   style: {
//                     textOutline: "0px transparent", // Alternative way to remove outline
//                     fontSize: "12px",
//                   },
//                   borderRadius: 3,
//                   backgroundColor: "rgba(255, 0, 0, 0.3)",

//                   y: -6,
//                 },

//                 marker: {
//                   radius: 0,
//                 },
//               },
//             ]
//           : []),
//         ...(this.boolLinear && polynominalSecOrderVal != "QOS not achievable"
//           ? [
//               {
//                 name: "Percentage (Polynominal Regression 2nd Order)",
//                 data: polynominalSecOrderPoints,
//                 zIndex: this.gblFunctions.ISSUED_ZINDEX,

//                 color: "#ff00ff", // ✅ correct
//                 type: "line",
//                 visible: false,
//                 showInLegend: false, // show legend entry by default
//                 lineWidth: 1,
//                 yAxis: 0,
//                 animation: {
//                   duration: 0,
//                 },
//                 marker: { enabled: true },
//                 dataLabels: {
//                   style: {
//                     textOutline: "0px transparent", // Alternative way to remove outline
//                     fontSize: "12px",
//                     fontWeight: 400,
//                   },
//                   // formatter: function () {
//                   //   let thisVar = this;
//                   //   if (thisVar.y != prevYval) {
//                   //     prevYval = thisVar.y;
//                   //     return (
//                   //       '<span style="font-weight: 500;">' +
//                   //       prevYval.toFixed(1) +
//                   //       "</span>"
//                   //     ); // Adding font weight using HTML
//                   //   }
//                   // },

//                   formatter: function () {
//                     let thisVar = this;
//                     const currentIndex = this.point.index;
//                     const currentValue = this.y;
//                     const previousPoint = this.series.data[currentIndex - 1];
//                     const previousValue = previousPoint
//                       ? previousPoint.y
//                       : null;

//                     if (currentValue !== previousValue) {
//                       return (
//                         '<span style="font-weight: 500;">' +
//                         currentValue.toFixed(1) +
//                         "</span>"
//                       ); // Adding font weight using HTML
//                     }
//                     return null;
//                   },
//                 },
//               },

//               {
//                 type: "line",
//                 name: `Polynominal 2nd Order (${this.intpeakLimit})`,
//                 yAxis: 1,
//                 zIndex: this.gblFunctions.ISSUED_ZINDEX,

//                 data: [
//                   {
//                     x: polynominalSecOrderXaxisVal,
//                     y: 0,
//                     customTooltip: `<b>License Required :</b>${polynominalSecOrderXaxisVal.toFixed(
//                       1,
//                     )}`,
//                   },
//                   {
//                     x: polynominalSecOrderXaxisVal,
//                     y: this.dbResult.length,
//                     customTooltip: `<b>License Required :</b>${polynominalSecOrderXaxisVal.toFixed(
//                       1,
//                     )}`,
//                   },
//                 ],
//                 color: "#ff00ff",

//                 visible: false,
//                 showInLegend: false, // show legend entry by default
//                 dataLabels: {
//                   formatter: function () {
//                     return this.y == 0
//                       ? null
//                       : polynominalSecOrderXaxisVal.toFixed(1); // Show x-axis value as label
//                   },
//                   style: {
//                     textOutline: "0px transparent", // Alternative way to remove outline
//                     fontSize: "12px",
//                   },
//                   borderRadius: 3,
//                   backgroundColor: "rgba(255, 0, 255, 0.3)",

//                   y: -6,
//                 },

//                 marker: {
//                   radius: 0,
//                 },
//               },
//             ]
//           : []),
//         ...(this.boolLinear && polynominalThirdOrderVal != "QOS not achievable"
//           ? [
//               {
//                 name: "Percentage (Polynominal Regression 3rd Order)",
//                 data: polynominalThirdOrderPoints,
//                 zIndex: this.gblFunctions.ISSUED_ZINDEX,

//                 color: "green",
//                 type: "line",
//                 visible: false,
//                 showInLegend: false, // show legend entry by default
//                 lineWidth: 1,
//                 yAxis: 0,
//                 animation: {
//                   duration: 0,
//                 },
//                 marker: { enabled: true },
//                 dataLabels: {
//                   style: {
//                     textOutline: "0px transparent", // Alternative way to remove outline
//                     fontSize: "12px",
//                     fontWeight: 400,
//                   },
//                   // formatter: function () {
//                   //   let thisVar = this;
//                   //   if (thisVar.y != prevYval) {
//                   //     prevYval = thisVar.y;
//                   //     return (
//                   //       '<span style="font-weight: 500;">' +
//                   //       prevYval.toFixed(1) +
//                   //       "</span>"
//                   //     ); // Adding font weight using HTML
//                   //   }
//                   // },
//                   formatter: function () {
//                     let thisVar = this;
//                     const currentIndex = this.point.index;
//                     const currentValue = this.y;
//                     const previousPoint = this.series.data[currentIndex - 1];
//                     const previousValue = previousPoint
//                       ? previousPoint.y
//                       : null;

//                     if (currentValue !== previousValue) {
//                       return (
//                         '<span style="font-weight: 500;">' +
//                         currentValue.toFixed(1) +
//                         "</span>"
//                       ); // Adding font weight using HTML
//                     }
//                     return null;
//                   },
//                 },
//               },
//               {
//                 type: "line",
//                 name: `Polynominal 3rd Order (${this.intpeakLimit})`,
//                 yAxis: 1,
//                 zIndex: this.gblFunctions.ISSUED_ZINDEX,

//                 data: [
//                   {
//                     x: polynominalThirdOrderXaxisVal,
//                     y: 0,
//                     customTooltip: `<b>License Required :</b>${polynominalThirdOrderXaxisVal.toFixed(
//                       1,
//                     )}`,
//                   },
//                   {
//                     x: polynominalThirdOrderXaxisVal,
//                     y: this.dbResult.length,
//                     customTooltip: `<b>License Required :</b>${polynominalThirdOrderXaxisVal.toFixed(
//                       1,
//                     )}`,
//                   },
//                 ],

//                 color: "green",
//                 visible: false,
//                 showInLegend: false, // show legend entry by default
//                 dataLabels: {
//                   formatter: function () {
//                     return this.y == 0
//                       ? null
//                       : polynominalThirdOrderXaxisVal.toFixed(1); // Show x-axis value as label
//                   },
//                   style: {
//                     textOutline: "0px transparent", // Alternative way to remove outline
//                     fontSize: "12px",
//                   },
//                   borderRadius: 3,
//                   backgroundColor: "rgba(0, 128, 0, 0.3)",

//                   y: -6,
//                 },

//                 marker: {
//                   radius: 0,
//                 },
//               },
//             ]
//           : []),
//         ...(this.boolLinear && polynominalFourthOrderVal != "QOS not achievable"
//           ? [
//               {
//                 name: "Percentage (Polynominal Regression 4th Order)",
//                 data: polynominalFourthOrderPoints,
//                 zIndex: this.gblFunctions.ISSUED_ZINDEX,

//                 color: "orange",
//                 type: "line",
//                 visible: false,
//                 showInLegend: false, // show legend entry by default

//                 lineWidth: 1,
//                 yAxis: 0,
//                 animation: {
//                   duration: 0,
//                 },
//                 marker: { enabled: true },
//                 dataLabels: {
//                   style: {
//                     textOutline: "0px transparent", // Alternative way to remove outline
//                     fontSize: "12px",
//                     fontWeight: 400,
//                   },
//                   // formatter: function () {
//                   //   let thisVar = this;
//                   //   if (thisVar.y != prevYval) {
//                   //     prevYval = thisVar.y;
//                   //     return (
//                   //       '<span style="font-weight: 500;">' +
//                   //       prevYval.toFixed(1) +
//                   //       "</span>"
//                   //     ); // Adding font weight using HTML
//                   //   }
//                   // },
//                   formatter: function () {
//                     let thisVar = this;
//                     const currentIndex = this.point.index;
//                     const currentValue = this.y;
//                     const previousPoint = this.series.data[currentIndex - 1];
//                     const previousValue = previousPoint
//                       ? previousPoint.y
//                       : null;

//                     if (currentValue !== previousValue) {
//                       return (
//                         '<span style="font-weight: 500;">' +
//                         currentValue.toFixed(1) +
//                         "</span>"
//                       ); // Adding font weight using HTML
//                     }
//                     return null;
//                   },
//                 },
//               },
//               {
//                 type: "line",
//                 name: `Polynominal 4th Order (${this.intpeakLimit})`,
//                 yAxis: 1,
//                 zIndex: this.gblFunctions.ISSUED_ZINDEX,

//                 data: [
//                   {
//                     x: polynominalFourthOrderXaxisVal,
//                     y: 0,
//                     customTooltip: `<b>License Required :</b>${polynominalFourthOrderXaxisVal.toFixed(
//                       1,
//                     )}`,
//                   },
//                   {
//                     x: polynominalFourthOrderXaxisVal,
//                     y: this.dbResult.length,
//                     customTooltip: `<b>License Required :</b>${polynominalFourthOrderXaxisVal.toFixed(
//                       1,
//                     )}`,
//                   },
//                 ],

//                 color: "orange",
//                 visible: false,
//                 showInLegend: false, // show legend entry by default
//                 dataLabels: {
//                   formatter: function () {
//                     return this.y == 0
//                       ? null
//                       : polynominalFourthOrderXaxisVal.toFixed(1); // Show x-axis value as label
//                   },
//                   style: {
//                     textOutline: "0px transparent", // Alternative way to remove outline
//                     fontSize: "12px",
//                   },
//                   borderRadius: 3,
//                   backgroundColor: "rgba(255, 165, 0, 0.3)",

//                   y: -6,
//                 },

//                 marker: {
//                   radius: 0,
//                 },
//               },
//             ]
//           : []),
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
//           viewFullscreen: {
//             onclick: () => {
//               const elem = this.chartContainerRef?.nativeElement;
//               const isCurrentlyFullscreen = !!document.fullscreenElement;

//               if (!isCurrentlyFullscreen) {
//                 this.fullscreen = "Exit from full screen";
//                 elem?.requestFullscreen?.();
//               } else {
//                 this.fullscreen = "View in full screen";
//                 document.exitFullscreen?.();
//               }

//               // Update chart menu text
//               this.chart?.update({
//                 exporting: {
//                   menuItemDefinitions: {
//                     viewFullscreen: {
//                       text: this.fullscreen,
//                     },
//                   },
//                 },
//               });
//             },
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
//         },
//         buttons: this.gblFunctions.HighChartMenu,
//       },
//     };
//     setTimeout(() => {
//       if (!this.boolLinear) {
//         this.chart.redraw();
//         this.reloadKey = "STOP";
//         this.asOn = this.gblFunctions.gblAsOn();
//         this.Tabaction.SPINNER_STATE.next(false);
//         return;
//       }
//       this.selectedChartData = [];
//       // Build selectedChartData based on current selection
//       this.selectedChartData = this.rowData
//         .filter((row) => row.select)
//         .flatMap((row) => {
//           if (row.type === "Polynominal") {
//             const selected = row.data?.find(
//               (d: any) => d.key === this.selectedOrder,
//             );
//             return selected ? [selected.seriesName] : [];
//           } else {
//             return [row.seriesName];
//           }
//         });

//       // Toggle series visibility in the chart
//       if (this.chart) {
//         this.chart.series.forEach((series) => {
//           if (
//             series.name === "Days Used" ||
//             series.name === "Data Points" ||
//             series.name === "Usage Percentage" ||
//             series.name === `Usage Percentage (${this.intpeakLimit})`
//           )
//             return;
//           if (series.name === "Percentage") {
//             series.setVisible(true, true); // triggers redraw and legend update
//             return;
//           }
//           const shouldBeVisible = this.selectedChartData.some(
//             (name) => series.name === name || name.includes(series.name),
//           );

//           if (series.visible !== shouldBeVisible) {
//             series.setVisible(shouldBeVisible, true); // triggers redraw and legend update
//           }
//           const shouldShowLegend = this.selectedChartData.some(
//             (name) => series.name === name || name.includes(series.name),
//           );

//           // Only update if different
//           if (series.options.showInLegend !== shouldShowLegend) {
//             series.update({ showInLegend: shouldShowLegend }, false); // false = no redraw yet
//           }
//         });
//         this.chart.redraw(); // One redraw after all updates
//       }
//       this.reloadKey = "STOP";
//       this.asOn = this.gblFunctions.gblAsOn();
//       this.Tabaction.SPINNER_STATE.next(false);
//     }, 10);
//   }

//   getSecOrderXIntercept(a, b, c) {
//     // Formula: (-b ± √(b² - 4ac)) / 2a
//     const d = b * b - 4 * a * c; // discriminant b² - 4ac

//     if (d < 0) return null; // no real roots

//     const sqrtD = Math.sqrt(d);
//     const x1 = (-b + sqrtD) / (2 * a);
//     const x2 = (-b - sqrtD) / (2 * a);

//     // Return the positive root only (if any)
//     if (x1 > 0 && x2 > 0) return Math.min(x1, x2);
//     if (x1 > 0) return x1;
//     if (x2 > 0) return x2;

//     return null; // no positive roots
//   }

//   getThirdOrderXIntercept(a, b, c, d) {
//     // Formula (Cubic equation): ax³ + bx² + cx + d = 0
//     // Depressed cubic form: t³ + pt + q = 0
//     // where:
//     //   p = (3ac - b²) / (3a²)
//     //   q = (2b³ - 9abc + 27a²d) / (27a³)
//     //
//     // Discriminant: Δ = (q² / 4) + (p³ / 27)
//     //
//     // If Δ > 0 → one real root:
//     //   x = ∛(-q/2 + √Δ) + ∛(-q/2 - √Δ) - (b / 3a)
//     //
//     // If Δ = 0 → all roots real, at least two equal:
//     //   x₁ = 2∛(-q/2) - (b / 3a)
//     //   x₂ = -∛(-q/2) - (b / 3a)
//     //
//     // If Δ < 0 → three distinct real roots:
//     //   r = √(-p³ / 27)
//     //   φ = arccos(-q / (2r))
//     //   x₁ = 2∛(r)cos(φ/3) - b/(3a)
//     //   x₂ = 2∛(r)cos((φ + 2π)/3) - b/(3a)
//     //   x₃ = 2∛(r)cos((φ + 4π)/3) - b/(3a)

//     if (a === 0) {
//       // Degenerates to quadratic
//       const delta = c * c - 4 * b * d;
//       if (delta < 0) return [];
//       const sqrtD = Math.sqrt(delta);
//       return [(-c + sqrtD) / (2 * b), (-c - sqrtD) / (2 * b)];
//     }

//     // Normalize coefficients
//     const p = (3 * a * c - b * b) / (3 * a * a);
//     const q =
//       (2 * b * b * b - 9 * a * b * c + 27 * a * a * d) / (27 * a * a * a);

//     const discriminant = (q * q) / 4 + (p * p * p) / 27;
//     const roots = [];

//     if (discriminant > 0) {
//       // One real root
//       const u = Math.cbrt(-q / 2 + Math.sqrt(discriminant));
//       const v = Math.cbrt(-q / 2 - Math.sqrt(discriminant));
//       const x = u + v - b / (3 * a);
//       roots.push(x);
//     } else if (discriminant === 0) {
//       // All roots real, at least two equal
//       const u = Math.cbrt(-q / 2);
//       roots.push(2 * u - b / (3 * a));
//       roots.push(-u - b / (3 * a));
//     } else {
//       // Three distinct real roots
//       const r = Math.sqrt((-p * p * p) / 27);
//       const phi = Math.acos(-q / (2 * r));
//       const t = 2 * Math.cbrt(r);
//       roots.push(t * Math.cos(phi / 3) - b / (3 * a));
//       roots.push(t * Math.cos((phi + 2 * Math.PI) / 3) - b / (3 * a));
//       roots.push(t * Math.cos((phi + 4 * Math.PI) / 3) - b / (3 * a));
//     }

//     // Keep only positive roots
//     const positiveRoots = roots.filter((x) => x > 0);
//     return positiveRoots.length > 0 ? Math.min(...positiveRoots) : 0;
//   }

//   getFourthOrderXIntercept(a, b, c, d, e) {
//     // Formula (Quartic equation): ax⁴ + bx³ + cx² + dx + e = 0
//     // There is no simple closed-form formula like the quadratic or cubic,
//     // so numerical root finding (bisection) is used here.
//     //
//     // Method:
//     // 1. Step through range [-10, 10]
//     // 2. Detect sign changes of f(x) = ax⁴ + bx³ + cx² + dx + e
//     // 3. Use bisection to refine root within tolerance (1e-10)
//     // 4. Return smallest positive root

//     if (a === 0) {
//       // Degenerates to cubic
//       return this.getThirdOrderXIntercept(b, c, d, e);
//     }

//     const f = (x) => a * x ** 4 + b * x ** 3 + c * x ** 2 + d * x + e;
//     const roots = [];
//     const minX = -10;
//     const maxX = 10;
//     const step = 0.01;

//     let prevX = minX;
//     let prevY = f(prevX);

//     for (let x = minX + step; x <= maxX; x += step) {
//       const y = f(x);
//       if (prevY * y <= 0) {
//         const root = bisect(f, prevX, x, 1e-10);
//         if (root !== null) roots.push(root);
//       }
//       prevX = x;
//       prevY = y;
//     }

//     const positiveRoots = roots.filter((x) => x > 0);
//     return positiveRoots.length > 0 ? Math.min(...positiveRoots) : 0;

//     function bisect(fn, a, b, tol) {
//       let fa = fn(a),
//         fb = fn(b);
//       if (fa * fb > 0) return null;
//       let mid;
//       while (b - a > tol) {
//         mid = (a + b) / 2;
//         const fm = fn(mid);
//         if (fa * fm <= 0) b = mid;
//         else a = mid;
//       }
//       return (a + b) / 2;
//     }
//   }

//   getSelectedPolynomial(item: any): any {
//     return item.data?.find((d: any) => d.key === this.selectedOrder);
//   }
//   getPercentageValue(xaxisArray, percentageArray) {
//     const num = Number(this.percentageValue.toFixed(1)); // GIVEN PERCENTAGE INPUT VALUE fixed to 1
//     let xFraction = 0;
//     let idx = -1;
//     let percentageIdx: any;
//     let xaxisLabel = 0;
//     if (percentageArray.length > 0) {
//       //IS THERE NO yAxisPercentage came using reduction change
//       for (let i = 0; i < percentageArray.length - 1; i++) {
//         //[1,2,3]
//         const current = percentageArray[i]; // index of 0,1 can enter to this loop..index 2 cannot enter
//         const next = percentageArray[i + 1];

//         if (num <= current && num >= next && current !== next) {
//           const range = current - next; // Important: descending range // 13.3 - 9.2 = 4.1
//           const positionInRange = current - num; //13.3 - percentileAnnotationValue (10) = 3.3
//           xFraction = positionInRange / range; //3.3 / 4.1 = 0.8

//           idx = i + xFraction;
//           percentageIdx = i; // THIS INDEX USED TO GET THE ANNOTATION LABEL.. TO MAP WITH XAXISARRAY
//         }
//         if (current === num && next === num) {
//           idx = i + 1;
//           percentageIdx = i;
//         }
//       }

//       let lcl_lic: any;
//       // If index not found, fallback
//       if (idx === -1) {
//         const exactIdx = percentageArray.findIndex(
//           (x) => Number(x.toFixed(1)) === num,
//         );

//         if (exactIdx !== -1) {
//           idx = exactIdx; // IF yAxisPercentage ARRAY HAS LENGTH AS ONE, IT WILL USE WHEN THE percentageValue(100 - INPUT) EXACTLY MATCHES WITH  yAxisPercentage ARRAY VALUE THEN IT WILL PLOT ANNOTATION LINE
//           percentageIdx = idx;
//         } else {
//           let obj = {
//             index: idx,
//             licCnt: "QOS not achievable",
//             xaxisVal: 0,
//           };
//           return obj;
//         }
//       }

//       if (xaxisArray.length > 1) {
//         let xaxis1 = xaxisArray[percentageIdx]; //get the xaxis value e.g 18
//         let xaxis2 = xaxisArray[percentageIdx + 1]; //get the xaxis value e.g 20

//         let xaxisdiff = xaxis2 - xaxis1;
//         xaxisLabel = xFraction * xaxisdiff;
//       }
//       let xaxisValue = xaxisArray[percentageIdx] + xaxisLabel;

//       lcl_lic = Number(xaxisValue.toFixed(1)) * Number(this.reductionProc);
//       let obj = {
//         index: idx, // TO PLOT ANNOTATION LABEL SERIES  ON CHART (CHART NEED INDEX)
//         licCnt: this.gblFunctions.valueFormat(Number(lcl_lic.toFixed(1))), // LIC REQ COUNT
//         xaxisVal: xaxisValue, //EXACT XAXIS VALUE FROM THE XAXIS ARRAY
//       };

//       return obj;
//     } else {
//       let obj = {
//         index: idx,
//         licCnt: "QOS not achievable",
//         xaxisVal: 0,
//       };
//       return obj;
//     }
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
//     // this.intpeakLimit = this.gblFunctions.getLocalStorage(
//     //   "SP_REPORT_PERCENTILE"
//     // );
//     this.boolShowAnnotation = true;
//     this.annotationLabel = "";
//     this.inputHrs = this.gblFunctions.getLocalStorage("SP_REPORT_LHPD");
//     this.loadData();
//   }
//   getModForChart(data) {
//     const initialVal = Math.ceil(data.length / this.interval);
//     return initialVal;
//   }

//   wrkingHrsChange(args: any) {
//     if (args == "24") {
//       this.wrkingHrsKey = "24";
//     } else if (args == "wrknghrs") {
//       this.wrkingHrsKey = "";
//     }
//     this.loadData();
//   }
//   categoryChange(args: any) {
//     if (args == "Date") {
//       this.categoryKey = "date";
//     } else if (args == "Data") {
//       this.categoryKey = "";
//     }
//     this.loadData();
//   }

//   onWindowResize() {
//     this.screenHeight = window.innerHeight - 111 + "px";
//     this.screenWidth = window.innerWidth - 40 + "px";
//     this.assignPopupHeightWidth();
//   }
//   categoryLinearActual(args: any) {
//     this.chart?.zoomOut();
//     if (args == "Linear") {
//       this.boolLinear = true;
//       this.processDataLinear("CHANGE");
//     } else if (args == "Actual") {
//       this.boolLinear = false;
//       this.processDataActual("CHANGE");
//     }
//   }

//   reductionDialogClose() {
//     this.dialog.closeAll();
//   }
//   public boolShowChartPopup: boolean = false;
//   public toolbarGrid: any;
//   onChartClick() {
//     this.boolShowChartPopup = true;
//   }

//   public rowData: any = [
//     {
//       type: "Normal",
//       licCount: 0,
//       seriesName: [`Percentage (${this.intpeakLimit})`],
//       select: true,
//     },
//     {
//       type: "Linear",
//       licCount: 0,
//       seriesName: [
//         "Percentage (Linear Regression)",
//         `Linear (${this.intpeakLimit})`,
//       ],
//       select: false,
//     },
//     {
//       type: "Polynominal",
//       data: [
//         {
//           licCount: 0,
//           seriesName: [
//             "Percentage (Polynominal Regression 2nd Order)",
//             `Polynominal 2nd Order (${this.intpeakLimit})`,
//           ],
//           key: "Order 2",
//         },
//         {
//           licCount: 0,
//           seriesName: [
//             "Percentage (Polynominal Regression 3rd Order)",
//             `Polynominal 3rd Order (${this.intpeakLimit})`,
//           ],
//           key: "Order 3",
//         },
//         {
//           licCount: 0,
//           seriesName: [
//             "Percentage (Polynominal Regression 4th Order)",
//             `Polynominal 4th Order (${this.intpeakLimit})`,
//           ],
//           key: "Order 4",
//         },
//       ],
//       select: false,
//     },
//   ];

//   public selectedChartData = [];

//   chartPopupClose() {
//     this.boolShowChartPopup = false;
//     this.position = { top: 85, left: null }; // Reset to initial state
//     this.screenHeightUser = "127px";
//     this.screenWidthUser = "335px";
//   }
//   chartSelectionChange(item: any, event: any): void {
//     if (!this.boolLinear) return;

//     item.select = event.target.checked;
//     this.selectedChartData = [];
//     // Build selectedChartData based on current selection
//     this.selectedChartData = this.rowData
//       .filter((row) => row.select)
//       .flatMap((row) => {
//         if (row.type === "Polynominal") {
//           const selected = row.data?.find(
//             (d: any) => d.key === this.selectedOrder,
//           );
//           return selected ? [selected.seriesName] : [];
//         } else {
//           return [row.seriesName];
//         }
//       });

//     // Toggle series visibility in the chart
//     if (this.chart) {
//       this.chart.series.forEach((series) => {
//         if (
//           series.name === "Percentage" ||
//           series.name === "Days Used" ||
//           series.name === "Data Points" ||
//           series.name === "Usage Percentage" ||
//           series.name === `Usage Percentage (${this.intpeakLimit})`
//         )
//           return;

//         const shouldBeVisible = this.selectedChartData.some(
//           (name) => series.name === name || name.includes(series.name),
//         );

//         if (series.visible !== shouldBeVisible) {
//           series.setVisible(shouldBeVisible, true); // triggers redraw and legend update
//         }
//         const shouldShowLegend = this.selectedChartData.some(
//           (name) => series.name === name || name.includes(series.name),
//         );

//         // Only update if different
//         if (series.options.showInLegend !== shouldShowLegend) {
//           series.update({ showInLegend: shouldShowLegend }, false); // false = no redraw yet
//         }
//       });
//       this.chart.redraw(); // One redraw after all updates
//     }
//   }

//   // EXTRAPOLATION GRID DRAG SECTION STARTS

//   position = { top: 85, left: null };
//   public isDragging = false;
//   public dragStartX = 0;
//   public dragStartY = 0;

//   startDrag(event: MouseEvent): void {
//     const target = event.target as HTMLElement;
//     if (!target.classList.contains("drag-handle")) return;

//     const popup = document.querySelector(".draggable-popup") as HTMLElement;
//     if (!popup) return;

//     // Convert right to left on first drag
//     if (this.position.left === null) {
//       const boundingRect = popup.getBoundingClientRect();
//       this.position.left = boundingRect.left;
//       // Remove inline `right` style
//       popup.style.right = "";
//     }

//     this.isDragging = true;
//     this.dragStartX = event.clientX - this.position.left;
//     this.dragStartY = event.clientY - this.position.top;
//     event.preventDefault();
//   }

//   onDrag(event: MouseEvent): void {
//     if (!this.isDragging) return;

//     let newLeft = event.clientX - this.dragStartX;
//     let newTop = event.clientY - this.dragStartY;

//     const minTop = 10;
//     const minLeft = 0;

//     const element = document.querySelector(".draggable-popup") as HTMLElement;
//     if (!element) return;

//     const popupWidth = element.offsetWidth;
//     const popupHeight = element.offsetHeight;

//     const maxTop = Number(this.screenHeight.split("px")[0]) - popupHeight;
//     const maxLeft = Number(this.screenWidth.split("px")[0]) - popupWidth;

//     newTop = Math.max(minTop, Math.min(newTop, maxTop));
//     newLeft = Math.max(minLeft, Math.min(newLeft, maxLeft));

//     this.position.top = newTop;
//     this.position.left = newLeft;
//     this.assignPopupHeightWidth();
//   }
//   public screenHeightUser: any;
//   public screenWidthUser: any;
//   assignPopupHeightWidth() {
//     let lclScreenHeight = window.innerHeight - 111; // or your custom padding
//     let lclScreenWidth = window.innerWidth - 40;

//     let lclHeight = 127;
//     if (lclScreenHeight <= 127 + this.position.top) {
//       lclHeight = lclScreenHeight - this.position.top;
//     }
//     this.screenHeightUser = lclHeight + "px";

//     let lclWidth = 335;
//     if (lclScreenWidth <= 335 + this.position.left) {
//       lclWidth = lclScreenWidth - this.position.left;
//     }
//     this.screenWidthUser = lclWidth + "px";
//   }
//   stopDrag(): void {
//     this.isDragging = false;
//   }

//   // EXTRAPOLATION GRID DRAG SECTION ENDS
// }
