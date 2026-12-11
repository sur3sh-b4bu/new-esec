// import { HostListener } from "@angular/core";
// import { Component, ElementRef, TemplateRef, ViewChild } from "@angular/core";

// import {
//   ColDef,
//   GridApi,
//   GridReadyEvent,
//   ColGroupDef,
//   SideBarDef,
// } from "ag-grid-enterprise"; // Column Definition Type Interface
// import { HttpClient } from "@angular/common/http";
// import { ApiService } from "src/app/api/api.service";

// import { TabactionService } from "src/app/api/tabaction.service";
// import { MatDialog } from "@angular/material/dialog";
// import { gblFunctions } from "../../../gblfunction";

// import { dictionary } from "../../../dictionary";
// import { MatYesNoComponent } from "src/app/mat-yes-no/mat-yes-no.component";
// import { MatDialogComponent } from "src/app/mat-dialog/mat-dialog.component";

// import { dictionary_ag } from "../../../dictionary-ag";

// @Component({
//   selector: "app-ev3-report-type-one",
//   templateUrl: "./ev3-report-type-one.component.html",
//   styleUrls: ["./ev3-report-type-one.component.css"],
// })
// export class Ev3ReportTypeOneComponent {
//   public overlayLoadingTemplate =
//     '<div> <img alt="loading" src="../assets/icons/spinner.svg" style="width:100px;height:100px;"/> </div>';

//   public overlayNoRowsTemplate = "<span></span>";
//   title = "NScomp";
//   public reportKey: any;
//   @ViewChild("TemplateRange") TemplateRange: TemplateRef<any>;
//   @ViewChild("TemplateLoad") TemplateConfiguration: TemplateRef<any>;

//   public dialogRange: any;
//   // public screenHeight: any;
//   // public screenheight: any;
//   public dropdownData: any;
//   public key: any = "";
//   // public screenWidth: any;
//   public selectedType: any = "Svr-Ftr";

//   public type = ["Svr-Ftr", "Ftr", "Join"];
//   public dropdownopentype = false;

//   public sessionLoadValue: any = "";

//   public loadDefaultRange: any;
//   public selectedSessionName: any;
//   public selectedSessionObj: any;
//   public lastSelectedSoftwareIndex: number = -1;
//   public lastSelectedServerIndex: number = -1;
//   public lastSelectedFeatureIndex: number = -1;
//   public selectedLoad: string[] = [];
//   public lastSelectedLoadIndex: number = -1;
//   public boolSaveIcon: Boolean = false;
//   public saveBool = false;
//   public abs_bool: Boolean = false;
//   public inputArgs_Dashboard: any;
//   public inputArgs_usage: any;
//   public inputArgs_utilzhrs: any;

//   public inputArgs_denial: any;
//   public inputArgs_borrow: any;
//   public inputArgs_percentile: any;
//   public inputArgs_merge: any;
//   public inputArgs_licMonth: any;
//   public inputArgs_date: any;
//   public inputArgs_Checkout: any;
//   public boolRefresh: any; //loadusage not working for license hr perday input enter
//   public inputArgs_utilz: any;
//   public inputArgs_longDuration: any;

//   public rowData: any = [];
//   public selectedMenuId: string = "";
//   public selectedRowData: any;

//   public isPanelCollapsed: boolean = false;
//   public selectedMenu: any = ""; //DEFAULT MENU SELECTION
//   public treeData = [
//     {
//       name: "Dashboard",
//       id: "id_rpt1_Dashboard",
//     },
//     {
//       name: "Utilization",
//       id: "id_rpt1_Utilization",
//     },
//     {
//       name: "Group",
//       id: "id_rpt1_Group",
//     },
//     {
//       name: "Date",
//       id: "id_rpt1_Lic_Date",
//     },
//     {
//       name: "Merge",
//       id: "id_rpt1_Merge",
//     },
//     {
//       name: "License Month",
//       id: "id_rpt1_Lic_Month",
//     },
//     {
//       name: "Percentile",
//       id: "id_rpt1_Percentile",
//     },
//     {
//       name: "Usage",
//       id: "id_rpt1_Usage",
//     },
//     // {
//     //   name: "Usage (Daywise Session)",
//     //   id: "id_rpt1_daywise",
//     // },
//     {
//       name: "Utilization and Hours",
//       id: "id_rpt1_UtilizationHrsDate",
//     },
//     {
//       name: "Checkout User",
//       id: "id_rpt1_Lic_Checkout",
//     },
//     {
//       name: "Long Duration",
//       id: "id_rpt1_Lic_LongDuration",
//     },
//     {
//       name: "Denial",
//       id: "id_rpt1_Denial",
//     },
//     {
//       name: "Borrow",
//       id: "id_rpt1_Borrow",
//     },
//   ];
//   public dbSessionData: any = [];
//   public reducedData: any = [];
//   public selectedUnselectedFtr: any;
//   public drpdownData: any;
//   public str_updatePeriods: any;
//   public selectedTabValue: any = "";
//   public selectedRange = "";
//   public isMouseDown = false;
//   public dupLoad: any;
//   public loadValue: any = "";

//   public loadSrc: any;
//   public listSrc: any;

//   public rangeObj: any;
//   public dup_reportSubmenu: any;
//   public reportSelected: any;
//   public boolShowGrid: boolean = false;

//   public ftrFiltered: any = "";

//   public isIndeterminate = false;

//   public boolSave: Boolean = true;

//   public workinghrs: any = this.gblFunctions.LICENSE_WORKING_HOURS_PER_DAY;
//   public intpeakLimit: any = 95;
//   public defaultRange: any;

//   public screenHeightTab: any;

//   public boolShowVersion: Boolean = true;

//   public NOR1: number = 0;
//   public NOR2: number = 0;
//   public NOR3: number = 0;

//   public gridApi!: GridApi<any>;

//   public toggleType: Boolean = false;
//   public toggleSave: Boolean = false;

//   public peakInput: Boolean = false;
//   public prevNext: Boolean = false;

//   public reportSubTab1: any = [
//     "Utilization",
//     "Merge",
//     "Percentile",
//     "Denial",
//     "Borrow",
//     "Usage",
//     "License Month",
//   ];

//   public rangeSrc: any = "";

//   public boolReportFlag: Boolean = false;

//   public reportFrom = "REPORT_TYPE_1";

//   constructor(
//     public gblFunctions: gblFunctions,
//     private Tabaction: TabactionService,
//     private http: HttpClient,
//     public api: ApiService,
//     public dialog: MatDialog,
//     public dictionary: dictionary,
//     public elem: ElementRef,
//     public dictionary_ag: dictionary_ag,
//   ) {}

//   @HostListener("document:click", ["$event"])
//   clickout(event: any) {
//     if (!event.target.closest(".dropdown-options-type")) {
//       this.dropdownopentype = false;
//     }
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
//   ngOnInit() {
//     var reportName = this.api.SPArgs.getValue();
//     this.reportKey = reportName.reportName;

//     // this.screenWidth = window.innerWidth - 40 + "px";
//     // this.screenHeight = window.innerHeight - 105 + "px";
//     // this.screenheight = window.innerHeight - 150 + "px";

//     this.dup_reportSubmenu = this.reportSubTab1;

//     this.workinghrs = this.gblFunctions.getLocalStorage("SP_REPORT_LHPD");
//     this.intpeakLimit = this.gblFunctions.getLocalStorage(
//       "SP_REPORT_PERCENTILE",
//     );

//     if (
//       this.workinghrs == null ||
//       this.workinghrs == undefined ||
//       this.workinghrs == ""
//     ) {
//       this.workinghrs = this.gblFunctions.LICENSE_WORKING_HOURS_PER_DAY;
//     }

//     if (
//       this.intpeakLimit == null ||
//       this.intpeakLimit == undefined ||
//       this.intpeakLimit == ""
//     ) {
//       this.intpeakLimit = 95;
//     }

//     this.defaultRange = {
//       key: "YTD",
//       value: "YTD",
//     };

//     this.rangeSrc = {
//       key: "REPORT TYPE 1",
//     };

//     this.initProcess();
//     this.loadTemplate();
//   }

//   // MENU TOOLBAR
//   public bool_toolbar_scroll: Boolean = false;
//   public bool_toolbar_leftIcon: boolean = false;
//   public bool_toolbar_rightIcon: boolean = true;
//   @ViewChild("lic_orgs_reportType1_toolbar", { static: true })
//   lic_orgs_reportType1_toolbar!: ElementRef;

//   @HostListener("window:resize", ["$event"])
//   onResize(event: any) {
//     let result_menu_toolbar = this.gblFunctions.getToolBarStatus(
//       this.lic_orgs_reportType1_toolbar,
//     );

//     if (result_menu_toolbar.id == this.lic_orgs_reportType1_toolbar) {
//       this.bool_toolbar_scroll = result_menu_toolbar.scrollIcon;
//     }
//     if (this.bool_toolbar_scroll) {
//       this.bool_toolbar_leftIcon = false;
//       this.bool_toolbar_rightIcon = true;
//     }
//   }

//   previousClick() {
//     this.gblFunctions
//       .gbl_summary_previousClick(this.lic_orgs_reportType1_toolbar)
//       .then((result) => {
//         this.bool_toolbar_leftIcon = result.left;
//         this.bool_toolbar_rightIcon = result.right;
//       })
//       .catch((error) => {
//         console.error("Error in gbl_summary_nextClick:", error);
//       });
//   }
//   nextClick() {
//     this.gblFunctions
//       .gbl_summary_nextClick(this.lic_orgs_reportType1_toolbar)
//       .then((result) => {
//         this.bool_toolbar_leftIcon = result.left;
//         this.bool_toolbar_rightIcon = result.right;
//       })
//       .catch((error) => {
//         console.error("Error in gbl_summary_nextClick:", error);
//       });
//   }

//   loadTemplate() {
//     var myArgs =
//       "call esms_m.r_report_view_1_load('" +
//       this.gblFunctions.getLoggedInUser() +
//       "');";
//     this.api
//       .ESEC_LICENSE_POST("post_view_call", {
//         sql: myArgs,
//       })
//       .subscribe((dbResult: any) => {
//         var dbstatus = dbResult["status"];
//         var lcldata = dbResult["message"];

//         if (dbstatus != "PASS") {
//           this.loadSrc = [];
//           this.dupLoad = [];
//           return;
//         } else {
//           // this.loadSrc = JSON.stringify(lcldata.session);
//           this.loadSrc = dbResult["message"];
//           this.dupLoad = dbResult["message"];
//         }
//       });
//   }

//   handleInput(event: any) {
//     const inputVal = event.target.value.toLowerCase();
//     this.dupLoad = this.loadSrc.filter((option) =>
//       option["session"].toLowerCase().includes(inputVal.toLowerCase()),
//     );
//   }

//   onLoadDivClick(str: any) {
//     this.selectedSessionObj = str;
//     let lclSession = JSON.stringify(str.session);
//     this.selectedSessionName = lclSession.substring(1, lclSession.length - 1);
//     this.loadValue = str.no;

//     if (this.selectedLoad.length === 1) {
//       this.selectedSessionName = this.selectedLoad[0];
//       let deleteList = this.loadSrc.filter(
//         (item) => item?.session == this.selectedSessionName,
//       );
//       this.selectedSessionObj = deleteList[0];
//     } else {
//       this.selectedSessionName = "";
//     }
//   }

//   onLoadClick() {
//     this.selectedMenu = "";
//     if (this.selectedLoad.length > 1) {
//       return;
//     } else {
//       this.sessionLoadValue = this.selectedSessionObj.session;
//       // console.log('Selected Template No. : ' + this.selectedSessionObj.no);
//       this.dialog.closeAll();

//       var proc =
//         "call esms_m.r_report_view_1_load_1('" +
//         this.selectedSessionObj.no +
//         "');";

//       var myArgs = {
//         sql: proc,
//       };

//       this.api
//         .ESEC_LICENSE_POST("post_view_call", myArgs)
//         .subscribe((result) => {
//           var dbstatus = result["status"];
//           var dbResult: any = result["message"];

//           if (dbstatus != "PASS") {
//             return;
//           } else {
//             // console.log('Load Session Data : ' + dbResult[0]['output']);
//             this.key = "LOAD";
//             var lclDropdownData = JSON.parse(dbResult[0]["output"]);
//             var lclModifiedData = [];
//             for (var i = 0; i < lclDropdownData.length; i++) {
//               for (var j = 0; j < this.dropdownData.length; j++) {
//                 if (
//                   this.dropdownData[j].sw === lclDropdownData[i].sw &&
//                   this.dropdownData[j].server === lclDropdownData[i].server &&
//                   this.dropdownData[j].lic === lclDropdownData[i].lic &&
//                   this.dropdownData[j].lic_name === lclDropdownData[i].lic_name
//                 ) {
//                   lclModifiedData.push(lclDropdownData[i]);
//                 }
//               }
//             }
//             this.dropdownData = lclModifiedData;

//             // this.dropdownData = JSON.parse(dbResult[0]["output"]);

//             this.loadDefaultRange = dbResult[0]["drange"].split("|");
//             this.defaultRange = {
//               key: this.loadDefaultRange[0],
//               value: this.loadDefaultRange[1],
//             };

//             var count = Object.keys(this.dropdownData).length;
//           }
//         });
//       this.selectedTabValue = "";
//     }
//   }

//   initProcess() {
//     if (this.reportKey == "MYREPORT") {
//       var proc =
//         "call esms_m.r_my_group_report_view_1_select_parameters('" +
//         this.gblFunctions.getLoggedInUser() +
//         "');";
//     } else if (this.reportKey == "LICENSE") {
//       var proc = "call esms_m.r_report_view_1_select_parameters();";
//     }

//     var myArgs = {
//       sql: proc,
//     };

//     this.api.ESEC_LICENSE_POST("post_view_call", myArgs).subscribe((result) => {
//       var dbstatus = result["status"];
//       let dbResult = result["message"];

//       for (var i = 0; i < dbResult.length; i++) {
//         //ADDING A COLUMN FOR SELECT AND FILTER
//         dbResult[i].select = ""; //LET DEFAULT VALUE BE EMPTY
//       }

//       this.key = "INIT";
//       this.dropdownData = dbResult;

//       this.Tabaction.SPINNER_STATE.next(false);
//     });
//   }

//   // SELECT AND DESELECT OF THE ITEMS IN THE DROPDOWN //
//   toggleSelection(item: string, dropdown: string, event?: Event) {
//     const isShiftKey = event instanceof MouseEvent && event.shiftKey;

//     switch (dropdown) {
//       case "load":
//         this.handleSelectionWithShift(item, "load", isShiftKey);
//         break;
//     }
//   }

//   handleSelectionWithShift(
//     item: string,
//     dropdown: string,
//     isShiftKey: boolean,
//   ) {
//     let options: string[] = [];
//     let selectedOptions: string[] = [];
//     let lastSelectedIndex: any;
//     let loadVal: any = [];
//     this.loadSrc.forEach((element) => {
//       loadVal.push(element.session);
//     });
//     switch (dropdown) {
//       case "load":
//         options = loadVal;
//         selectedOptions = this.selectedLoad;
//         lastSelectedIndex = this.lastSelectedLoadIndex;
//         break;
//     }

//     const currentIndex = options.indexOf(item);
//     // console.log('CURRENT INDEX: ' + currentIndex);

//     if (isShiftKey && lastSelectedIndex !== -1) {
//       const [start, end] = [lastSelectedIndex, currentIndex].sort(
//         (a, b) => a - b,
//       );
//       const range = options.slice(start, end + 1);
//       if (selectedOptions.includes(item)) {
//         // Deselecting items in the range
//         range.forEach((option) => {
//           if (selectedOptions.includes(option)) {
//             selectedOptions = selectedOptions.filter((val) => val !== option);
//           }
//         });
//       } else {
//         // Selecting items in the range
//         range.forEach((option) => {
//           if (!selectedOptions.includes(option)) {
//             selectedOptions.push(option);
//           }
//         });
//       }
//     } else {
//       if (selectedOptions.includes(item)) {
//         selectedOptions = selectedOptions.filter((val) => val !== item);
//       } else {
//         selectedOptions.push(item);
//       }
//       lastSelectedIndex = currentIndex;
//     }

//     switch (dropdown) {
//       case "load":
//         this.selectedLoad = selectedOptions;
//         this.lastSelectedLoadIndex = lastSelectedIndex;
//         break;
//     }
//   }

//   onRangeSelectionChanged(event: any) {
//     const cellRanges = this.gridApi.getCellRanges(); //RETURNS SELECTED CELL RANGES
//     var startRowIndex = cellRanges[0].startRow.rowIndex;
//     var endRowIndex = cellRanges[0].endRow.rowIndex;

//     for (let i = startRowIndex; i <= endRowIndex; i++) {
//       const rowNode = this.gridApi.getDisplayedRowAtIndex(i); //RETURNS THE GIVEN INDEX ROW
//       if (rowNode) {
//         rowNode.setSelected(true); //ENABLE CHECKBOX WHILE RANGE SELECTION
//       }
//     }
//   }

//   onSelectionChanged(event: any) {
//     let lclVal = this.gridApi.getSelectedRows();
//     let ary = [];
//     for (let i = 0; i < lclVal.length; i++) {
//       ary.push(lclVal[i]);
//     }
//   }

//   onMouseDown(event: MouseEvent, item: any, dropdown: string) {
//     this.isMouseDown = true;
//     // this.toggleChk(item, dropdown);
//     this.toggleSelection(item.session, dropdown, event);
//     event.preventDefault();
//   }
//   onMouseUp() {
//     this.isMouseDown = false;
//   }
//   onMouseEnter(item: any, dropdown: string) {
//     if (this.isMouseDown) {
//       this.toggleSelection(item.session, dropdown);
//     }
//   }
//   onDeleteClick() {
//     // Remove the selected value from the array
//     let deleteList = this.loadSrc.filter((item) =>
//       this.selectedLoad.includes(item.session),
//     );
//     let finalResult: any = [];

//     deleteList.forEach((element) => {
//       finalResult.push(element.no);
//     });

//     let deleteAry = [];
//     finalResult.forEach((element) => {
//       deleteAry.push("call esms_m.r_report_view_1_delete('" + element + "')");
//     });

//     // }
//     let dialogRef;
//     if (this.selectedLoad.length >= 1) {
//       dialogRef = this.dialog.open(MatYesNoComponent, {
//         panelClass: "custom_dialog_box",
//         data: `Are you sure to Delete (${this.selectedLoad.length}) Template ?`,
//       });
//     } else {
//       // dialogRef = this.dialog.open(MatYesNoComponent, {
//       //   panelClass: 'custom_dialog_box',
//       //   data: `Are you sure to Delete (${this.selectedLoad.length}) Templates ?`,
//       // });
//     }

//     dialogRef.disableClose = true;
//     dialogRef.afterClosed().subscribe((res) => {
//       var msg = dialogRef.componentInstance.results;
//       if (msg == 1) {
//         var myArgs = {
//           sql: deleteAry,
//         };

//         this.api
//           .ESEC_LICENSE_POST("post_delete", myArgs)
//           .subscribe((result) => {
//             var dbstatus = result["status"];
//             var message = result["message"];
//             if (dbstatus != "PASS") {
//               this.Tabaction.SPINNER_STATE.next(false); // HIDE SPINNER
//               var DIALOG_MSG = message;
//               var DIALOG_COLOR = "re";
//               this.gblFunctions.show_alertdialog(DIALOG_MSG, DIALOG_COLOR);
//               return;
//             }
//           });

//         this.clearAll();
//       }
//       this.dialog.closeAll();
//     });
//   }

//   Temploadclick() {
//     this.dialog.open(this.TemplateConfiguration, {
//       height: "172px",
//       width: "200px",
//       position: {
//         top: "152px",
//         left: "46px",
//       },
//     });

//     this.selectedLoad = [];
//     this.loadSrc = [];
//     this.loadTemplate(); // Load the Template from DB
//     this.selectedSessionName = "";
//     this.ftrFiltered = "";
//     this.reportSelected = "";
//     this.dup_reportSubmenu = this.reportSubTab1;

//     this.loadValue = "";
//   }

//   clearAll() {
//     this.selectedMenu = "";
//     this.dropdownData = [];
//     this.selectedType = "Svr-Ftr";
//     this.loadValue = "";
//     this.defaultRange = {
//       key: "YTD",
//       value: "YTD",
//     };

//     this.sessionLoadValue = "";
//     this.ftrFiltered = "";
//     this.reducedData = [];

//     this.reportSelected = "";
//     this.dup_reportSubmenu = this.reportSubTab1;

//     this.rowData = [];

//     this.boolReportFlag = false;
//     this.boolUsage = false;
//     this.boolDashboard = false;
//     this.boolUtilization = false;
//     this.boolGroup = false;
//     this.boolDate = false;
//     this.boolMerge = false;
//     this.boolLicmonth = false;
//     this.boolPercentile = false;
//     this.boolUtilizationhrs = false;
//     this.boolCheckoutUser = false;
//     this.boolLongduration = false;
//     this.boolDenial = false;
//     this.boolBorrow = false;
//     this.initProcess();
//     this.selectedTabValue = "";
//   }

//   sessionChange(event: any) {
//     let value = event.target.value;
//     if (value.length > 0) {
//       this.saveBool = true;
//     } else {
//       this.saveBool = false;
//     }
//   }

//   outputSaveSrc(event) {
//     this.dbSessionData = event.dbSessionData; //SAVE ENTIRE SRC
//     this.saveTemplateName();
//   }

//   boolSaveResult(event) {
//     this.boolSaveIcon = event;
//   }

//   save() {
//     if (this.sessionLoadValue.length == 0) return;
//     this.dbSessionData = [];
//     this.key = "SAVE";
//   }

//   saveTemplateName() {
//     this.boolSave = false;

//     var myArgs = {
//       sql:
//         "call esms_m.r_report_view_1_save('" +
//         this.gblFunctions.getLoggedInUser() +
//         "', '" +
//         this.sessionLoadValue.trim() +
//         "', '" +
//         "YTD|YTD" +
//         "', '" +
//         JSON.stringify(this.dbSessionData) +
//         "');",
//     };

//     this.api
//       .ESEC_LICENSE_POST("post_insert_update", myArgs)
//       .subscribe((result) => {
//         var dbstatus = result["status"];
//         var message = result["message"];
//         this.Tabaction.SPINNER_STATE.next(false); // HIDE SPINNER
//         if (dbstatus != "PASS") {
//           var DIALOG_MSG = message;
//           var DIALOG_COLOR = "re";
//           this.show_alertdialog(DIALOG_MSG, DIALOG_COLOR);
//           return;
//         } else {
//           var DIALOG_MSG = "Data Saved";
//           var DIALOG_COLOR = "re";
//           this.show_alertdialog(DIALOG_MSG, DIALOG_COLOR);

//           this.key = "LOAD";
//         }
//       });
//     // console.log(this.sessionLoadValue);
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
//     this.boolSave = true;
//   }

//   onXClick() {
//     this.boolReportFlag = false;
//     this.abs_bool = false;
//     this.selectedTabValue = "";
//   }

//   // onWindowResize() {
//   //   this.screenWidth = window.innerWidth - 40 + "px";
//   //   this.screenHeight = window.innerHeight - 105 + "px";
//   //   this.screenheight = window.innerHeight - 150 + "px";
//   // }
//   public backupdata: any = [];
//   public backupsdate: any = "";
//   public backupedate: any = "";

//   outputResultdropdown(event: any) {
//     this.reducedData = event.reducedData; // Contains Server and Feature
//     this.drpdownData = this.reducedData;
//   }

//   openRange() {
//     var rect: any = this.gblFunctions.gblRotateArrowUp(
//       this.elem,
//       "#idRange",
//       "#idRangeArrow",
//     );
//     const bodyRect = document.body.getBoundingClientRect();

//     const left = rect.left - bodyRect.left;
//     const top = rect.top - bodyRect.top;

//     let dialogRange = this.dialog.open(this.TemplateRange, {
//       height: "auto",
//       width: "74px",
//       position: {
//         left: left + 33 + "px",
//         top: top + 23 + "px",
//       },
//       backdropClass: "no-backdrop",
//     });

//     dialogRange.disableClose = true;

//     dialogRange.backdropClick().subscribe((result) => {
//       this.gblFunctions.gblRotateArrowDown(this.elem, "#idRangeArrow");
//       dialogRange.close();
//     });
//   }

//   onRangeClick() {
//     this.okRange();
//   }

//   okRange() {
//     this.gblFunctions.gblRotateArrowDown(this.elem, "#idRangeArrow");
//   }


//   public boolUsage: any = false;
//   public boolDashboard: any = false;
//   public boolUtilization: any = false;
//   public boolGroup: any = false;
//   public boolDate: any = false;
//   public boolMerge: any = false;
//   public boolLicmonth: any = false;
//   public boolPercentile: any = false;
//   public boolUtilizationhrs: any = false;
//   public boolCheckoutUser: any = false;
//   public boolLongduration: any = false;
//   public boolDenial: any = false;
//   public boolBorrow: any = false;

//   //ON CLICK EVENT FOR SUBMENU
//   selectNode(args) {
//     this.selectedMenu = args.name; //Summary
//     this.selectedMenuId = args.id; //id_orgs_Summary
//     let dateArgs = this.gblFunctions.updatePeriods();
//     let sDate = dateArgs.sDate;
//     let eDate = dateArgs.eDate;

//     if (
//       JSON.stringify(this.backupdata) != JSON.stringify(this.drpdownData) ||
//       this.backupsdate != sDate ||
//       this.backupedate != eDate
//     ) {
//       this.backupdata = JSON.parse(JSON.stringify(this.drpdownData));
//       this.backupsdate = sDate;
//       this.backupedate = eDate;

//       this.boolUsage = false;
//       this.boolDashboard = false;
//       this.boolUtilization = false;
//       this.boolGroup = false;
//       this.boolDate = false;
//       this.boolMerge = false;
//       this.boolLicmonth = false;
//       this.boolPercentile = false;
//       this.boolUtilizationhrs = false;
//       this.boolCheckoutUser = false;
//       this.boolLongduration = false;
//       this.boolDenial = false;
//       this.boolBorrow = false;
//     }
//     setTimeout(() => {
//       switch (this.selectedMenu) {
//         case "Dashboard":
//           this.boolDashboard = true;

//           break;
//         case "Utilization":
//           this.boolUtilization = true;

//           break;
//         case "Group":
//           this.boolGroup = true;

//           break;
//         case "Date":
//           this.boolDate = true;

//           break;
//         case "Merge":
//           this.boolMerge = true;

//           break;
//         case "License Month":
//           this.boolLicmonth = true;

//           break;
//         case "Percentile":
//           this.boolPercentile = true;

//           break;
//         case "Usage":
//           this.boolUsage = true;

//           break;
//         case "Utilization and Hours":
//           this.boolUtilizationhrs = true;

//           break;
//         case "Checkout User":
//           this.boolCheckoutUser = true;

//           break;
//         case "Long Duration":
//           this.boolLongduration = true;

//           break;
//         case "Denial":
//           this.boolDenial = true;

//           break;
//         case "Borrow":
//           this.boolBorrow = true;

//           break;

//         default:
//           break;
//       }
//     }, 0);

//     this.selectedTabValue = "";
//     setTimeout(() => {
//       this.selectedTabValue = this.selectedMenu;
//     }, 10);
//     // this.reportFilterTabClick(this.selectedMenu);
//   }

//   toggleLeftPanel() {
//     this.isPanelCollapsed = !this.isPanelCollapsed;
//   }
// }
