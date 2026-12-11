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
// import { GridApi, GridOptions, SideBarDef } from "ag-grid-enterprise";
// import {
//   ColDef,
//   GetContextMenuItemsParams,
//   GridReadyEvent,
//   MenuItemDef,
// } from "ag-grid-enterprise";

// import { MatSelectionList } from "@angular/material/list";
// import { MatDialogComponent } from "src/app/mat-dialog/mat-dialog.component";
// import { FormBuilder } from "@angular/forms";

// @Component({
//   selector: "app-ev3-lic-org-utilz-hour",
//   templateUrl: "./ev3-lic-org-utilz-hour.component.html",
//   styleUrls: ["./ev3-lic-org-utilz-hour.component.css"],
// })
// export class Ev3LicOrgUtilzHourComponent {
//   public overlayLoadingTemplate =
//     '<div> <img alt="loading" src="../assets/icons/spinner.svg" style="width:100px;height:100px;"/> </div>';
//   @ViewChild("sharePopup") sharePopup: TemplateRef<any>;

//   public overlayNoRowsTemplate = "<span> </span>";
//   public intScreenHeight: number = 0;
//   public screenHeight: any = "0px";
//   public data = this.api.SPArgs.getValue();
//   public dbResult: any = [];
//   public utilzdropDowndata: string[] = ["Value", "Percentage"];
//   public utilzVal: any = "Percentage";
//   public selectdropDowndata: string[] = ["Peak", "Average"];
//   public selectVal: any = "Peak";
//   public componentName = "heatmap";
//   public show_share: boolean = true;
//   public jData: any;
//   public Color7 = "blue"; //'white';
//   public Color6 = "darkblue"; //'lightblue';
//   public Color5 = "orange";
//   public Color4 = "yellow";
//   public Color3 = "green";
//   public Color2 = "lightred";
//   public Color1 = "red";
//   public originalValue: any[] = [];

//   public color1Val = 1;
//   public color2Val = 1;
//   public color3Val = 1;
//   public color4Val = 1;
//   public color5Val = 1;
//   public color6Val = 1;
//   public color7Val = 1;

//   bool_Showpeak: boolean = false;
//   bool_Showpeakper: boolean = false;
//   bool_Showavg: boolean = false;
//   bool_Showavgper: boolean = false;

//   clsShowpeak: string = "clsGridShow";
//   clsShowpeakper: string = "clsGridHide";
//   clsShowavg: string = "clsGridHide";
//   clsShowavgper: string = "clsGridHide";
//   public HEATMAP_0_50 = this.api.getESECData(
//     "HEATMAP_0_50",
//     this.api.ESECWebData.getValue(),
//   );

//   public HEATMAP_50_60 = this.api.getESECData(
//     "HEATMAP_50_60",
//     this.api.ESECWebData.getValue(),
//   );
//   public HEATMAP_60_70 = this.api.getESECData(
//     "HEATMAP_60_70",
//     this.api.ESECWebData.getValue(),
//   );
//   public HEATMAP_70_80 = this.api.getESECData(
//     "HEATMAP_70_80",
//     this.api.ESECWebData.getValue(),
//   );
//   public HEATMAP_80_90 = this.api.getESECData(
//     "HEATMAP_80_90",
//     this.api.ESECWebData.getValue(),
//   );
//   public HEATMAP_90_99 = this.api.getESECData(
//     "HEATMAP_90_99",
//     this.api.ESECWebData.getValue(),
//   );
//   public HEATMAP_100 = this.api.getESECData(
//     "HEATMAP_100",
//     this.api.ESECWebData.getValue(),
//   );
//   public utilzFormGroup: any = this.fb.group({
//     frmCtrlPeakAvg: ["Peak"],
//   });

//   public reloadKey: string = "STOP";
//   public asOn: string = "";
//   public procStartDate: any = this.data.startdate;
//   public procEndDate: any = this.data.enddate;
//   public endDateLabel: any = this.data.enddateLabel;
//   public toolBarTitles: string;
//   public usedChecked: boolean = true;
//   public issuedChecked: boolean = true;
//   public ratio = "Used / Issued";
//   public boolWorkingDay: boolean = true;
//   public dbresultWithHoliday: any = [];
//   public dbresultWithoutHoliday: any = [];
//   public title: string = "Peak";
//   public prev_nxt_tab: boolean = false;
//   public loadPrevNextVal: any;
//   public Report_Month: any;
//   public Report_Year: any;
//   public gridApi!: GridApi;
//   public pivotAgt_PercentagePeak = "sum";
//   public pivotAgt_PercentageAvg = "";
//   public colDefs: ColDef[] = [];
//   public dynamicRowHeight: number = 40;
//   public gridOptions: GridOptions = {
//     pivotMode: true, // ENABLE PIVOT MODE BY DEFAULT
//     rowHeight: this.dynamicRowHeight, //SET GRID ROW HEIGHT
//     getRowHeight: () => this.dynamicRowHeight, // getRowHeight is evaluated per row, every time the grid renders.
//     // resetRowHeights() forces the grid to re-calculate and repaint row heights.
//     animateRows: false,
//     autoGroupColumnDef: {
//       headerName: "Date", // SET HEADER NAME IN GROUP COLUMN
//       cellRendererParams: {
//         suppressCount: true,
//         // checkbox: true,
//       },
//     },
//   };

//   @ViewChild("selection_utilz") selection_utilz: MatSelectionList;
//   @ViewChild("selection_select") selection_select: MatSelectionList;

//   public srcUtilz = [
//     { text: "Value", value: "Value" },
//     { text: "Percentage", value: "Percentage" },
//   ];

//   public selectDisplayText = "Peak";
//   public defaultColDef: ColDef = {
//     filterParams: {
//       refreshValuesOnOpen: true,
//     },
//     menuTabs: ["filterMenuTab"],
//     sortable: true,
//     cellStyle: this.customCellStyle.bind(this),
//     width: 100,
//     lockPosition: "left",
//     headerClass: "ag-center-aligned-header",
//   };

//   constructor(
//     public api: ApiService,
//     public gblFunctions: gblFunctions,
//     public dictionary: dictionary,
//     public elem: ElementRef,
//     public dialog: MatDialog,
//     private Tabaction: TabactionService,
//     public labeldictionary: labeldictionary,
//     private fb: FormBuilder,
//   ) {}

//   ngOnInit(): void {
//     let urlShareId = this.api.REPORT_ROUTE.getValue();
//     if (urlShareId != null) {
//       this.show_share = false;
//     } else {
//       this.show_share = true;
//     }

//     this.screenHeight = this.gblFunctions.getScreenHeight() - 111 + "px";
//     this.Tabaction.SPINNER_STATE.next(false);
//     this.initLabels();
//   }
//   wrkingDayChange() {
//     this.boolWorkingDay = !this.boolWorkingDay;
//     if (this.boolWorkingDay) {
//       this.dbResult = this.dbresultWithoutHoliday;
//     } else {
//       this.dbResult = this.dbresultWithHoliday;
//     }

//     this.originalValue = this.dbResult.map((row) => ({ ...row }));
//     let uiStateObj = this.getUiStateObj();
//     this.gblFunctions.indexedDb.saveGridState(
//       this.componentName,
//       "ui_state",
//       uiStateObj,
//     );

//     this.reCalculateColorBand();
//   }

//   // DASH CONFIG TOOLBAR
//   @ViewChild("hour_toolBar", { static: true }) hour_toolBar!: ElementRef;

//   public hour_scroll: Boolean = false;
//   public hour_LeftIcon: boolean = false;
//   public hour_RightIcon: boolean = true; // Assuming initially right scroll is enabled

//   @HostListener("window:resize", ["$event"])
//   onResize(event: any) {
//     let result_hour = this.gblFunctions.getToolBarStatus(this.hour_toolBar);
//     if (result_hour.id == this.hour_toolBar) {
//       this.hour_scroll = result_hour.scrollIcon;
//     }
//     if (this.hour_scroll) {
//       this.hour_LeftIcon = false;
//       this.hour_RightIcon = true;
//     }
//   }
//   hour_previousClick() {
//     this.gblFunctions
//       .gbl_summary_previousClick(this.hour_toolBar)
//       .then((result) => {
//         this.hour_LeftIcon = result.left;
//         this.hour_RightIcon = result.right;
//       })
//       .catch((error) => {
//         console.error("Error in gbl_summary_nextClick:", error);
//       });
//   }
//   hour_nextClick() {
//     this.gblFunctions
//       .gbl_summary_nextClick(this.hour_toolBar)
//       .then((result) => {
//         this.hour_LeftIcon = result.left;
//         this.hour_RightIcon = result.right;
//       })
//       .catch((error) => {
//         console.error("Error in gbl_summary_nextClick:", error);
//       });
//   }

//   //TOOLBAR LABELS
//   initLabels() {
//     if (this.data.reportonstart == "Lic_Config_Hour") {
//       this.toolBarTitles =
//         this.data.feature +
//         ", " +
//         this.gblFunctions.convertDate(this.procStartDate) +
//         " To " +
//         this.gblFunctions.convertDate(this.procEndDate) +
//         ", Last Issued : " +
//         this.gblFunctions.numberWithCommas(this.data.latest_issued);
//     } else if (this.data.reportonstart == "LIC_MY_FEATURE_UTILZ_HOUR") {
//       this.toolBarTitles =
//         this.data.feature +
//         ", " +
//         this.gblFunctions.convertDate(this.procStartDate) +
//         " To " +
//         this.gblFunctions.convertDate(this.procEndDate);
//     } else if (
//       this.data.reportonstart == "Lic_Org_Hour" ||
//       this.data.reportonstart == "My_Report_Server_Hour" ||
//       this.data.reportonstart == "My_Report_Feature_Hour"
//     ) {
//       this.toolBarTitles =
//         this.data.software +
//         ", " +
//         this.data.server +
//         ", " +
//         this.data.feature +
//         ", " +
//         this.gblFunctions.convertDate(this.procStartDate) +
//         " To " +
//         this.gblFunctions.convertDate(this.procEndDate) +
//         ", Last Issued : " +
//         this.gblFunctions.numberWithCommas(this.data.latest_issued);
//     } else if (
//       this.data.reportonstart == "Lic_Divn_Hour" ||
//       this.data.reportonstart == "My_Report_Divn_Hour"
//     ) {
//       this.toolBarTitles =
//         this.data.software +
//         ", " +
//         this.data.server +
//         ", " +
//         this.data.feature +
//         ", " +
//         this.data.division +
//         ", " +
//         this.gblFunctions.convertDate(this.procStartDate) +
//         " To " +
//         this.gblFunctions.convertDate(this.procEndDate) +
//         ", Last Issued : " +
//         this.gblFunctions.numberWithCommas(this.data.latest_issued);
//     } else if (
//       this.data.reportonstart == "Lic_Dept_Hour" ||
//       this.data.reportonstart == "My_Report_Dept_Hour"
//     ) {
//       this.toolBarTitles =
//         this.data.software +
//         ", " +
//         this.data.server +
//         ", " +
//         this.data.feature +
//         ", " +
//         this.data.division +
//         ", " +
//         this.data.department +
//         ", " +
//         this.gblFunctions.convertDate(this.procStartDate) +
//         " To " +
//         this.gblFunctions.convertDate(this.procEndDate) +
//         ", Last Issued : " +
//         this.gblFunctions.numberWithCommas(this.data.latest_issued);
//     } else if (
//       this.data.reportonstart == "Lic_Group_Hour" ||
//       this.data.reportonstart == "My_Report_Group_Hour"
//     ) {
//       this.ratio = "Used / Reserved";
//       this.toolBarTitles =
//         this.data.software +
//         ", " +
//         this.data.server +
//         ", " +
//         this.data.feature +
//         ", " +
//         this.data.grouptype +
//         ", " +
//         this.data.groupname +
//         ", " +
//         this.gblFunctions.convertDate(this.procStartDate) +
//         " To " +
//         this.gblFunctions.convertDate(this.procEndDate) +
//         ", Reserved : " +
//         this.gblFunctions.numberWithCommas(this.data.reserved);
//     }
//   }

//   loadData() {
//     this.dbResult = [];
//     setTimeout(() => {
//       this.reloadKey = "START"; //THIS KEY SENDS DATA TO refresh COMPONENT
//       this.Tabaction.SPINNER_STATE.next(true);
//       this.gridApi.showLoadingOverlay();
//     }, 10);

//     if (this.data.reportonstart == "Lic_Config_Hour") {
//       var myArgs = {
//         sql:
//           "call esms_m.r_configuration_dashboard_utilization_hour('" +
//           this.data.feature +
//           "','" +
//           this.gblFunctions.formatDate(this.procStartDate) +
//           "','" +
//           this.gblFunctions.formatDate(this.procEndDate) +
//           "');",
//       };
//     } else if (
//       this.data.reportonstart == "Lic_Org_Hour" ||
//       this.data.reportonstart == "My_Report_Server_Hour" ||
//       this.data.reportonstart == "My_Report_Feature_Hour"
//     ) {
//       var myArgs = {
//         sql:
//           "call esms_m.r_organization_utilization_hour('" +
//           this.data.server +
//           "','" +
//           this.data.license +
//           "','" +
//           this.gblFunctions.formatDate(this.procStartDate) +
//           "','" +
//           this.gblFunctions.formatDate(this.procEndDate) +
//           "');",
//       };
//     } else if (
//       this.data.reportonstart == "Lic_Divn_Hour" ||
//       this.data.reportonstart == "My_Report_Divn_Hour"
//     ) {
//       var myArgs = {
//         sql:
//           "call esms_m.r_division_utilization_hour('" +
//           this.data.server +
//           "','" +
//           this.data.license +
//           "','" +
//           this.data.division +
//           "','" +
//           this.gblFunctions.formatDate(this.procStartDate) +
//           "','" +
//           this.gblFunctions.formatDate(this.procEndDate) +
//           "');",
//       };
//     } else if (
//       this.data.reportonstart == "Lic_Dept_Hour" ||
//       this.data.reportonstart == "My_Report_Dept_Hour"
//     ) {
//       var myArgs = {
//         sql:
//           "call esms_m.r_department_utilization_hour('" +
//           this.data.server +
//           "','" +
//           this.data.license +
//           "','" +
//           this.data.division +
//           "','" +
//           this.data.department +
//           "','" +
//           this.gblFunctions.formatDate(this.procStartDate) +
//           "','" +
//           this.gblFunctions.formatDate(this.procEndDate) +
//           "');",
//       };
//     } else if (
//       this.data.reportonstart == "Lic_Group_Hour" ||
//       this.data.reportonstart == "My_Report_Group_Hour"
//     ) {
//       var myArgs = {
//         sql:
//           "call esms_m.r_group_utilization_hour('" +
//           this.data.server +
//           "','" +
//           this.data.license +
//           "','" +
//           this.data.grouptype +
//           "','" +
//           this.data.groupname +
//           "','" +
//           this.gblFunctions.formatDate(this.procStartDate) +
//           "','" +
//           this.gblFunctions.formatDate(this.procEndDate) +
//           "');",
//       };
//     } else if (this.data.reportonstart == "LIC_MY_FEATURE_UTILZ_HOUR") {
//       var myArgs = {
//         sql:
//           "call esms_m.r_license_utilization_hour('" +
//           this.gblFunctions.getLoggedInUser() +
//           "','" +
//           this.data.feature +
//           "','" +
//           this.gblFunctions.formatDate(this.procStartDate) +
//           "','" +
//           this.gblFunctions.formatDate(this.procEndDate) +
//           "');",
//       };
//     }

//     this.api.ESEC_LICENSE_POST("post_view_call", myArgs).subscribe((result) => {
//       let res = result["message"];
//       var dbstatus = result["status"];

//       if (dbstatus != "PASS") {
//         let lclMsg = result["message"];
//         this.overlayNoRowsTemplate = "<span>" + lclMsg + "</span>";
//         setTimeout(() => {
//           this.dbResult = [];
//           this.dbresultWithHoliday = [];
//           this.dbresultWithoutHoliday = [];

//           this.reloadKey = "STOP";
//           this.asOn = this.gblFunctions.gblAsOn();
//           this.Tabaction.SPINNER_STATE.next(false);
//         }, 20);

//         return;
//       } else {
//         this.overlayNoRowsTemplate = "<span> </span>";

//         let lclData = this.gblFunctions.sortDateOrder(res, "desc");
//         // console.log("lclData", lclData);
//         this.dbresultWithHoliday = lclData.map((row) => ({ ...row }));
//         this.dbresultWithoutHoliday = lclData.filter(
//           (item) => item.holi_date.toUpperCase() !== "Y",
//         ); //UPDATE GRID FOR WORKING DAYS

//         if (this.boolWorkingDay) {
//           this.dbResult = this.dbresultWithoutHoliday;
//         } else {
//           this.dbResult = this.dbresultWithHoliday;
//         }

//         this.originalValue = this.dbResult.map((row) => ({ ...row }));

//         this.reCalculateColorBand();

//         setTimeout(() => {
//           this.gridApi.hideOverlay();
//         }, 20);
//       }

//       this.initLabels();
//       setTimeout(() => {
//         this.reloadKey = "STOP";
//         this.asOn = this.gblFunctions.gblAsOn();
//         this.Tabaction.SPINNER_STATE.next(false);
//       }, 20);
//     });
//   }

//   show_alertdialog(Input_msg, Input_color) {
//     var obj_args = [
//       {
//         msg: Input_msg,
//         clr: Input_color,
//       },
//     ];

//     const dialogRef = this.dialog.open(MatDialogComponent, {
//       panelClass: "custom_dialog_box",
//       data: obj_args,
//     });
//   }

//   onWindowResize() {
//     this.screenHeight = this.gblFunctions.getScreenHeight() - 111 + "px";
//   }

//   public sideBar: SideBarDef | string | string[] | boolean | null = {
//     toolPanels: [
//       {
//         id: "columns",
//         labelDefault: "Columns",
//         labelKey: "columns",
//         iconKey: "columns",
//         toolPanel: "agColumnsToolPanel",
//         toolPanelParams: {
//           suppressAggFuncInHeader: true,
//           suppressRowGroups: false,
//           suppressValues: false,
//           suppressPivots: true,
//           suppressPivotMode: false,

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

//   async onGridReady(params: GridReadyEvent) {
//     this.gridApi = params.api;
//     params.api.showLoadingOverlay();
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
//       //peak , average
//       this.utilzFormGroup.patchValue({
//         frmCtrlPeakAvg: uiState.utiltzradioval,
//       });

//       let radioValue = uiState.utiltzradioval;
//       if (radioValue == "Peak") {
//         this.pivotAgt_PercentagePeak = "sum";
//         this.pivotAgt_PercentageAvg = "";
//       } else if (radioValue == "Average") {
//         this.pivotAgt_PercentagePeak = "";
//         this.pivotAgt_PercentageAvg = "sum";
//       }

//       //WORKING DAY
//       this.boolWorkingDay = uiState.wrkgdaybool;

//       //NEW CALC CHECKBOX
//       this.issuedChecked = uiState.issuedcheck;
//       this.usedChecked = uiState.usedcheck;

//       // COLORBAND //
//       this.boolButton1State = uiState.boolButton1State;
//       this.boolButton2State = uiState.boolButton2State;
//       this.boolButton3State = uiState.boolButton3State;
//       this.boolButton4State = uiState.boolButton4State;
//       this.boolButton5State = uiState.boolButton5State;
//       this.boolButton6State = uiState.boolButton6State;
//       this.boolButton7State = uiState.boolButton7State;
//     }
//     this.loadData();
//     this.loadColDefs();
//   }

//   refresh() {
//     let args = this.gblFunctions.updatePeriods();
//     this.procStartDate = args.sDate;
//     this.procEndDate = args.eDate;
//     this.initLabels();

//     this.loadData();
//     this.loadColDefs();
//   }

//   //STRING NUMBER CONVERSION
//   pivotChangeOrder = (valueA: string, valueB: string): number => {
//     const numA = parseFloat(valueA);
//     const numB = parseFloat(valueB);
//     return numA - numB;
//   };

//   loadColDefs() {
//     const lclIsuued = Number(this.data.latest_issued);
//     let issuedValue = this.gblFunctions.valueFormat(lclIsuued);

//     let lclWidth = 70;
//     if (this.usedChecked && this.issuedChecked) {
//       if (typeof issuedValue === "string") {
//         lclWidth = 120;
//       }
//     }
//     if (!this.usedChecked && !this.issuedChecked) {
//       this.dynamicRowHeight = 23;

//       this.gridApi.resetRowHeights(); //  Triggers re-render
//     } else {
//       this.dynamicRowHeight = 40;
//       this.gridApi.resetRowHeights(); //  Triggers re-render
//     }

//     this.colDefs = [];
//     setTimeout(() => {
//       this.colDefs = [
//         {
//           field: "c_date",
//           headerName: "Date",
//           rowGroup: true,
//           comparator: (a: string, b: string) => {
//             if (!a) return -1;
//             if (!b) return 1;
//             return (
//               this.gblFunctions.gblCustomNewDate(a).getTime() -
//               this.gblFunctions.gblCustomNewDate(b).getTime()
//             );
//           },
//           filterParams: this.gblFunctions.getDateFilterParams(),

//           cellRenderer: (params) => {
//             const value = params.value;
//             const backgroundColor = this.changeColor(params);

//             let final;

//             if (!this.issuedChecked && !this.usedChecked) {
//               final = `<div style="background-color: ${backgroundColor}">${value}</div>`;
//             } else {
//               final = `<div style="background-color: ${backgroundColor}; display: flex; align-items: center; height: 37px; padding: 10px;">${value}</div>`;
//             }

//             return final;
//           },
//         },
//         {
//           field: "holi_date",
//           headerName: "Holiday",
//           // width: 50,
//         },
//         {
//           field: "c_hour",
//           headerName: "Hour",
//           pivot: true, //SET C_HOUR AS COLUMN LABEL BY DEFAULT
//           pivotComparator: this.pivotChangeOrder,
//         },

//         {
//           field: "p_qty_p",
//           headerName: "Peak %",

//           width: lclWidth,

//           type: "rightAligned",
//           enableValue: true,
//           cellClass: "my-column", // Applies the CSS class
//           aggFunc: this.pivotAgt_PercentagePeak, //SET P_QTY_P AS DEFAULT VALUE BY DEFAULT
//           cellRenderer: (params: any) => {
//             const daysValue = params.value;
//             let usedValue;
//             let lclIssuedValue;

//             // Step 1: Get the pivot column hour (e.g. '08')
//             const pivotKeys = params.column.getColDef().pivotKeys ?? [];
//             const targetHour = pivotKeys[0];

//             // Step 2: Get the grouped row value (e.g. c_date)
//             const targetDate = params.node.key; // or use params.node.groupData?.c_date

//             // Step 3: Find matching child node
//             const leafChildren = params.node.allLeafChildren ?? [];

//             const match = leafChildren.find(
//               (child) =>
//                 child.data?.c_hour === targetHour &&
//                 child.data?.c_date === targetDate,
//             );

//             usedValue = this.gblFunctions.valueFormat(match?.data?.qty_p) ?? 0;
//             lclIssuedValue =
//               this.gblFunctions.valueFormat(match?.data?.qty_i) ?? 0;

//             let final;
//             if (Number(lclIssuedValue) === 0) {
//               let heightval;
//               if (!this.usedChecked && !this.issuedChecked) {
//                 heightval = "19px"; //rowheight value 23px
//               } else {
//                 heightval = "35px"; //rowheight value 40px
//               }
//               final = `<div style="font-size: 12px;display: flex;justify-content: center;align-items: center; padding: 0px 5px;height:${heightval}">${lclIssuedValue}</div>`;
//             } else if (this.usedChecked && this.issuedChecked) {
//               final = ` <div style="    padding: 0px 5px;">
//   <div  style="font-size: 12px; height: 18px;display: flex;justify-content: center;align-items: center;">${usedValue} / ${lclIssuedValue}</div>
//   <div style="font-size: 12px;height: 18px;display: flex;justify-content: center;align-items: center;">${daysValue}</div></div>`;
//             } else if (this.usedChecked) {
//               final = ` <div style="    padding: 0px 5px;">
//   <div  style="font-size: 12px; height: 18px;display: flex;justify-content: center;align-items: center;">${usedValue}</div>
//   <div style="font-size: 12px;height: 18px;display: flex;justify-content: center;align-items: center;">${daysValue}</div></div>`;
//             } else if (this.issuedChecked) {
//               final = ` <div style="    padding: 0px 5px;">
//   <div  style="font-size: 12px; height: 18px;display: flex;justify-content: center;align-items: center;">${lclIssuedValue}</div>
//   <div style="font-size: 12px;height: 18px;display: flex;justify-content: center;align-items: center;">${daysValue}</div></div>`;
//             } else {
//               final = `<div style="font-size: 12px;display: flex;justify-content: center;align-items: center; padding: 0px 5px;">${daysValue}</div>`;
//             }
//             return final;
//           },
//         },
//         {
//           field: "p_qty_a",
//           headerName: "Avg %",

//           width: lclWidth,

//           type: "rightAligned",
//           enableValue: true,
//           aggFunc: this.pivotAgt_PercentageAvg,
//           cellRenderer: (params: any) => {
//             const daysValue = params.value;
//             let usedValue;
//             let lclIssuedValue;

//             // Step 1: Get the pivot column hour (e.g. '08')
//             const pivotKeys = params.column.getColDef().pivotKeys ?? [];
//             const targetHour = pivotKeys[0];

//             // Step 2: Get the grouped row value (e.g. c_date)
//             const targetDate = params.node.key; // or use params.node.groupData?.c_date

//             // Step 3: Find matching child node
//             const leafChildren = params.node.allLeafChildren ?? [];

//             const match = leafChildren.find(
//               (child) =>
//                 child.data?.c_hour === targetHour &&
//                 child.data?.c_date === targetDate,
//             );

//             usedValue = this.gblFunctions.valueFormat(match?.data?.qty_a) ?? 0;
//             lclIssuedValue =
//               this.gblFunctions.valueFormat(match?.data?.qty_i) ?? 0;
//             let final;
//             if (Number(lclIssuedValue) === 0) {
//               let heightval;
//               if (!this.usedChecked && !this.issuedChecked) {
//                 heightval = "19px"; //rowheight value 23px
//               } else {
//                 heightval = "35px"; //rowheight value 40px
//               }
//               final = `<div style="font-size: 12px;display: flex;justify-content: center;align-items: center; padding: 0px 5px;height:${heightval}">${lclIssuedValue}</div>`;
//             } else if (this.usedChecked && this.issuedChecked) {
//               final = ` <div style="    padding: 0px 5px;">
//   <div  style="font-size: 12px; height: 18px;display: flex;justify-content: center;align-items: center;">${usedValue} / ${lclIssuedValue}</div>
//   <div style="font-size: 12px;height: 18px;display: flex;justify-content: center;align-items: center;">${daysValue}</div></div>`;
//             } else if (this.usedChecked) {
//               final = ` <div style="    padding: 0px 5px;">
//   <div  style="font-size: 12px; height: 18px;display: flex;justify-content: center;align-items: center;">${usedValue}</div>
//   <div style="font-size: 12px;height: 18px;display: flex;justify-content: center;align-items: center;">${daysValue}</div></div>`;
//             } else if (this.issuedChecked) {
//               final = ` <div style="    padding: 0px 5px;">
//   <div  style="font-size: 12px; height: 18px;display: flex;justify-content: center;align-items: center;">${lclIssuedValue}</div>
//   <div style="font-size: 12px;height: 18px;display: flex;justify-content: center;align-items: center;">${daysValue}</div></div>`;
//             } else {
//               final = `<div style="font-size: 12px;display: flex;justify-content: center;align-items: center; padding: 0px 5px;">${daysValue}</div>`;
//             }
//             return final;
//           },
//         },
//       ];
//     }, 10);
//   }

//   getContextMenuItems(
//     params: GetContextMenuItemsParams,
//   ): string | MenuItemDef[] {
//     var result;

//     result = ["export"];

//     return result;
//   }

//   //CHANGE DATE COLUMN COLOR BASED ON HOLIDAY
//   changeColor(data: any): string {
//     for (var i = 0; i < this.dbResult.length; i++) {
//       if (this.dbResult[i]["c_date"] == data.value) {
//         if (this.dbResult[i].holi_date == "y") {
//           return "#FAA0A0";
//         } else {
//           return "#fff";
//         }
//       }
//     }
//   }

//   //CELL COLOR CHANGE
//   customCellStyle(params: any): any {
//     if (typeof params.value === "number") {
//       if (params.value >= 0.01 && params.value <= 50) {
//         return { backgroundColor: this.HEATMAP_0_50 }; //light blue
//       } else if (params.value >= 50.01 && params.value <= 60) {
//         return { backgroundColor: this.HEATMAP_50_60 }; // dark blue
//       } else if (params.value >= 60.01 && params.value <= 70) {
//         return { backgroundColor: this.HEATMAP_60_70 }; // green
//       } else if (params.value >= 70.01 && params.value <= 80) {
//         return { backgroundColor: this.HEATMAP_70_80 }; // yellow
//       } else if (params.value >= 80.01 && params.value <= 90) {
//         return { backgroundColor: this.HEATMAP_80_90 }; // orange
//       } else if (params.value >= 90.01 && params.value <= 99.99) {
//         return { backgroundColor: this.HEATMAP_90_99 }; // pink
//       } else if (params.value == 100) {
//         return { backgroundColor: this.HEATMAP_100, color: "#fff" }; // red
//       } else if (params.value == 0) {
//         return { backgroundColor: "white" };
//       }
//     }
//     return null;
//   }

//   public boolButton1State: boolean = true;
//   public boolButton2State: boolean = true;
//   public boolButton3State: boolean = true;
//   public boolButton4State: boolean = true;
//   public boolButton5State: boolean = true;
//   public boolButton6State: boolean = true;
//   public boolButton7State: boolean = true;

//   //COLOR BAND FUNCTION CALL
//   changeToZero(args) {
//     switch (args) {
//       case 1: {
//         this.boolButton1State = !this.boolButton1State;
//         this.reCalculateColorBand();
//         break;
//       }
//       case 2: {
//         this.boolButton2State = !this.boolButton2State;
//         this.reCalculateColorBand();
//         break;
//       }
//       case 3: {
//         this.boolButton3State = !this.boolButton3State;
//         this.reCalculateColorBand();
//         break;
//       }
//       case 4: {
//         this.boolButton4State = !this.boolButton4State;
//         this.reCalculateColorBand();
//         break;
//       }
//       case 5: {
//         this.boolButton5State = !this.boolButton5State;
//         this.reCalculateColorBand();
//         break;
//       }
//       case 6: {
//         this.boolButton6State = !this.boolButton6State;
//         this.reCalculateColorBand();
//         break;
//       }
//       case 7: {
//         this.boolButton7State = !this.boolButton7State;
//         this.reCalculateColorBand();
//         break;
//       }
//     }
//   }

//   public reCalculateColorBand() {
//     this.dbResult = this.originalValue.map((row) => ({ ...row }));

//     for (let i = 0; i < this.dbResult.length; i++) {
//       let lcl = this.gblFunctions.gblCustomNewDate(this.dbResult[i].c_date);
//       this.dbResult[i]["c_date"] = this.gblFunctions.convertDate(lcl);
//     }

//     if (this.boolButton1State == false) this.changeValue(100, 100);
//     if (this.boolButton2State == false) this.changeValue(90.01, 99.99);
//     if (this.boolButton3State == false) this.changeValue(80.01, 90);
//     if (this.boolButton4State == false) this.changeValue(70.01, 80);
//     if (this.boolButton5State == false) this.changeValue(60.01, 70);
//     if (this.boolButton6State == false) this.changeValue(50.01, 60);
//     if (this.boolButton7State == false) this.changeValue(0.01, 50);

//     let uiStateObj = this.getUiStateObj();
//     this.gblFunctions.indexedDb.saveGridState(
//       this.componentName,
//       "ui_state",
//       uiStateObj,
//     );
//   }

//   //CHANGING VALUES
//   changeValue(minValue: number, maxValue: number) {
//     this.dbResult.forEach((row) => {
//       if (row.p_qty_p >= minValue && row.p_qty_p <= maxValue) {
//         row.p_qty_p = 0;
//       }
//       if (row.p_qty_a >= minValue && row.p_qty_a <= maxValue) {
//         row.p_qty_a = 0;
//       }
//     });
//   }

//   //SELECT DROPDOWM VALUE CLICK

//   onSelectClick(event: any) {
//     this.selectDisplayText = event;
//     let uiStateObj = this.getUiStateObj();
//     this.gblFunctions.indexedDb.saveGridState(
//       this.componentName,
//       "ui_state",
//       uiStateObj,
//     );

//     this.selectUtilzChanges();
//   }

//   //TUTILZATION AND SELECT DROPDOWN CHANGES
//   selectUtilzChanges() {
//     this.colDefs = [];
//     setTimeout(() => {
//       if (this.selectDisplayText == "Peak") {
//         this.pivotAgt_PercentagePeak = "sum";
//         this.pivotAgt_PercentageAvg = "";
//       } else if (this.selectDisplayText == "Average") {
//         this.pivotAgt_PercentagePeak = "";
//         this.pivotAgt_PercentageAvg = "sum";
//       }
//       this.loadColDefs();
//     }, 10);
//   }

//   async onShareClk() {
//     let mainMenuName = this.data?.shareInfo.mainMenu;
//     let subMenuName = this.data?.shareInfo.subMenu;
//     let inputData = this.data;

//     inputData["startdate"] = this.procStartDate;
//     inputData["enddate"] = this.procEndDate;

//     const gridPreferences: Record<string, any> = {};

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

//   getUiStateObj() {
//     let obj = {
//       utiltzradioval: this.utilzFormGroup.get("frmCtrlPeakAvg")?.value, //radio value peak, average
//       wrkgdaybool: this.boolWorkingDay, //WORKING DAY
//       issuedcheck: this.issuedChecked, //issued checkbox
//       usedcheck: this.usedChecked, //used checkbox
//       boolButton1State: this.boolButton1State,
//       boolButton2State: this.boolButton2State,
//       boolButton3State: this.boolButton3State,
//       boolButton4State: this.boolButton4State,
//       boolButton5State: this.boolButton5State,
//       boolButton6State: this.boolButton6State,
//       boolButton7State: this.boolButton7State,
//     };

//     return obj;
//   }

//   checkboxChange(args: any) {
//     if (args === "issued") {
//       this.issuedChecked = !this.issuedChecked;
//     } else {
//       this.usedChecked = !this.usedChecked;
//     }
//     let uiStateObj = this.getUiStateObj();
//     this.gblFunctions.indexedDb.saveGridState(
//       this.componentName,
//       "ui_state",
//       uiStateObj,
//     );
//     this.loadColDefs();
//   }
// }
