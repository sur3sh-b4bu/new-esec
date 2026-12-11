// import {
//   Component,
//   ElementRef,
//   HostListener,
//   TemplateRef,
//   ViewChild,
// } from "@angular/core";
// import { MatDialog } from "@angular/material/dialog";
// import { dictionary_ag } from "../../../../../dictionary-ag";
// import { TabactionService } from "../../../../../api/tabaction.service";
// import { ApiService } from "../../../../../api/api.service";
// import { labeldictionary } from "../../../../../commonLabels";
// import { dictionary } from "../../../../../dictionary";
// import { gblFunctions } from "../../../../../gblfunction";
// import {
//   ColDef,
//   GridApi,
//   SideBarDef,
//   StatusPanelDef,
// } from "ag-grid-enterprise";

// import { AgStatusbarLabelComponent } from "../../../../ag-statusbar/ag-statusbar-label/ag-statusbar-label.component";

// import {
//   ColGroupDef,
//   GetContextMenuItemsParams,
//   GridReadyEvent,
//   MenuItemDef,
// } from "ag-grid-enterprise";

// @Component({
//   selector: "app-ev3-lic-group-usage-member",
//   templateUrl: "./ev3-lic-group-usage-member.component.html",
//   styleUrls: ["./ev3-lic-group-usage-member.component.css"],
// })
// export class Ev3LicGroupUsageMemberComponent {
//   public overlayLoadingTemplate =
//     '<div> <img alt="loading" src="../assets/icons/spinner.svg" style="width:100px;height:100px;"/> </div>';

//   // DEFAULT COLUMN DEFINITION
//   public defaultColDef: ColDef = {
//     filterParams: {
//       refreshValuesOnOpen: true,
//     },
//     minWidth: 20,
//     filter: "agSetColumnFilter",
//     menuTabs: ["filterMenuTab"],
//     headerClass: "ag-center-aligned-header",
//     lockPosition: "left",
//   };

//   public gridApiLeft!: GridApi<any>;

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

//   //  STATUS BAR SETTINGS ( BOTTOM )
//   public statusBar: {
//     statusPanels: StatusPanelDef[];
//   } = {
//     statusPanels: [
//       { statusPanel: "agTotalAndFilteredRowCountComponent", align: "right" },
//       {
//         statusPanel: AgStatusbarLabelComponent,
//         align: "left",
//         key: "statusBarRefCompKey",
//       },
//     ],
//   };

//   @ViewChild("editAdminEsecPref")
//   editAdminEsecPrefTemplateRef: TemplateRef<any>;

//   @ViewChild("change_settings") change_settings: TemplateRef<any>;

//   public screenHeight: any;
//   public screenWidth: any;

//   public rowData: any[] = [];

//   public rowDataDescription: any = "";
//   public rowDataValue: any = "";
//   public rowDataDetail: any = "";

//   public SPResult: any;

//   public disableDesc: boolean = true;
//   public disableDetail: boolean = true;

//   public myToken: any = this.api.myToken + 1;

//   public reloadKey: string = "STOP";
//   public asOn: string;
//   public toolBarTitles: any = "";

//   constructor(
//     public api: ApiService,
//     public gblFunctions: gblFunctions,
//     private Tabaction: TabactionService,
//     public dialog: MatDialog,
//     public dictionary: dictionary,
//     public labeldictionary: labeldictionary,
//     public dictionary_ag: dictionary_ag,
//     public elem: ElementRef,
//   ) {}
//   @ViewChild("org_group_grp_member_toolBar", { static: true })
//   org_group_grp_member_toolBar!: ElementRef;

//   public org_group_grp_member_scroll: Boolean = false;
//   public org_group_grp_member_LeftIcon: boolean = false;
//   public org_group_grp_member_RightIcon: boolean = true;

//   @HostListener("window:resize", ["$event"])
//   onResize(event: any) {
//     let result_dash_config_Usage = this.gblFunctions.getToolBarStatus(
//       this.org_group_grp_member_toolBar,
//     );

//     if (result_dash_config_Usage.id == this.org_group_grp_member_toolBar) {
//       this.org_group_grp_member_scroll = result_dash_config_Usage.scrollIcon;
//     }
//     if (this.org_group_grp_member_scroll) {
//       this.org_group_grp_member_LeftIcon = false;
//       this.org_group_grp_member_RightIcon = true;
//     }
//   }
//   org_group_grp_member_previousClick() {
//     this.gblFunctions
//       .gbl_summary_previousClick(this.org_group_grp_member_toolBar)
//       .then((result) => {
//         this.org_group_grp_member_LeftIcon = result.left;
//         this.org_group_grp_member_RightIcon = result.right;
//       })
//       .catch((error) => {
//         console.error("Error in gbl_summary_nextClick:", error);
//       });
//   }
//   org_group_grp_member_nextClick() {
//     this.gblFunctions
//       .gbl_summary_nextClick(this.org_group_grp_member_toolBar)
//       .then((result) => {
//         this.org_group_grp_member_LeftIcon = result.left;
//         this.org_group_grp_member_RightIcon = result.right;
//       })
//       .catch((error) => {
//         console.error("Error in gbl_summary_nextClick:", error);
//       });
//   }

//   ngOnInit() {
//     this.Tabaction.SPINNER_STATE.next(false);
//     this.api.myToken = this.myToken;

//     this.screenHeight = window.innerHeight - 111 + "px";
//     this.screenWidth = window.innerWidth - 40 + "px";

//     this.SPResult = this.api.SPArgs.getValue();
//   }

//   onGridReady(params: GridReadyEvent) {
//     this.gridApiLeft = params.api;
//     params.api.showLoadingOverlay();
//     this.InitProcess();
//   }

//   public InitProcess() {
//     this.rowData = [];
//     setTimeout(() => {
//       this.reloadKey = "START"; //THIS KEY SENDS DATA TO refresh COMPONENT
//       this.gridApiLeft.showLoadingOverlay();
//       this.Tabaction.SPINNER_STATE.next(true);
//     }, 10);

//     var myArgs =
//       "call esms_m.r_group_member_usage('" +
//       this.SPResult.server +
//       "','" +
//       this.SPResult.license +
//       "','" +
//       this.SPResult.grouptype +
//       "','" +
//       this.SPResult.groupname +
//       "','" +
//       this.gblFunctions.formatDate(this.SPResult.startdate) +
//       "', '" +
//       this.gblFunctions.formatDate(this.SPResult.enddate) +
//       "','" +
//       this.SPResult.workinghrs +
//       "');";

//     this.api
//       .ESEC_LICENSE_POST("post_view_call", {
//         sql: myArgs,
//       })
//       .subscribe((result) => {
//         var dbstatus = result["status"];

//         if (dbstatus != "PASS") {
//           setTimeout(() => {
//             this.rowData = [];
//           }, 20);
//         } else {
//           this.rowData = result["message"];
//           setTimeout(() => {
//             this.gridApiLeft.hideOverlay();
//           }, 20);
//         }
//         this.loadcoldef();
//         setTimeout(() => {
//           this.gblFunctions.ag_restoreColumnState(this.gridApiLeft);
//         }, 100);

//         for (var i = 0; i < this.rowData.length; i++) {
//           this.rowData[i].du = Number(this.rowData[i].du);
//           this.rowData[i].p_du = Number(this.rowData[i].p_du);
//           this.rowData[i].qty_b = Number(this.rowData[i].qty_b);
//         }

//         var lclData =
//           "Member" +
//           ",|" +
//           this.SPResult.software +
//           ",|" +
//           this.SPResult.server +
//           ",|" +
//           this.SPResult.license +
//           ",|" +
//           this.SPResult.grouptype +
//           ",|" +
//           this.SPResult.groupname +
//           ",|" +
//           this.gblFunctions.convertDate(this.SPResult.startdate) +
//           " To " +
//           this.gblFunctions.convertDate(this.SPResult.enddate) +
//           ",|" +
//           this.SPResult.workinghrs;

//         this.api.statusLabel.next({
//           token: this.myToken,
//           key: lclData,
//         });

//         this.toolBarTitles =
//           "Member" +
//           ",  " +
//           this.SPResult.software +
//           ",  " +
//           this.SPResult.server +
//           ",  " +
//           this.SPResult.license +
//           ",  " +
//           this.SPResult.grouptype +
//           ",  " +
//           this.SPResult.groupname +
//           ",  " +
//           this.gblFunctions.convertDate(this.SPResult.startdate) +
//           " To " +
//           this.gblFunctions.convertDate(this.SPResult.enddate) +
//           ",  " +
//           this.SPResult.workinghrs;
//         setTimeout(() => {
//           this.reloadKey = "STOP";
//           this.Tabaction.SPINNER_STATE.next(false);
//           this.asOn = this.gblFunctions.gblAsOn();
//         }, 20);

//         // console.log('helloo'+ this.SPResult.grouptype)
//       });
//   }
//   public colDefs: (ColDef | ColGroupDef)[] = [];

//   loadcoldef() {
//     this.colDefs = [
//       {
//         field: "sno",
//         headerName: this.dictionary_ag.HEADER_SERIALNO,
//         width: 60,
//         lockPosition: "left",
//         menuTabs: [],
//         valueGetter: "node.rowIndex+1",
//         filter: false,
//       },
//       {
//         field: "date",
//         headerName: this.dictionary_ag.HEADER_DATE,
//         width: 150,
//         filter: "agSetColumnFilter",
//         comparator: (a: string, b: string) => {
//           if (!a) return -1;
//           if (!b) return 1;
//           return (
//             this.gblFunctions.gblCustomNewDate(a).getTime() -
//             this.gblFunctions.gblCustomNewDate(b).getTime()
//           );
//         },
//         filterParams: this.gblFunctions.getDateFilterParams(),
//       },

//       {
//         field: "g_member",
//         headerName: "Group Member",
//         width: 150,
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
//               if (this.gblFunctions.gblGDPR_Status == "y") {
//                 return this.gblFunctions.gblGDPR_Text;
//               } else {
//                 return params.data.user_id;
//               }
//             },
//           },
//           {
//             field: this.gblFunctions.gblGDPR_Status == "y" ? "" : "user_name",
//             headerName: this.dictionary_ag.HEADER_USERNAME,
//             width: 130,
//             valueGetter: (params: any) => {
//               if (this.gblFunctions.gblGDPR_Status == "y") {
//                 return this.gblFunctions.gblGDPR_Text;
//               } else {
//                 return params.data.user_name;
//               }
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
//             headerName: "Reporting Id",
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
//             headerName: this.gblFunctions.LBL_BUILDING,
//             width: 150,
//             hide: true,
//           },
//         ],
//       },
//       {
//         field: this.gblFunctions.gblGDPR_Status == "y" ? "" : "wksn",
//         headerName: this.dictionary_ag.HEADER_COMPUTER,
//         width: 140,
//         valueGetter: (params: any) => {
//           if (this.gblFunctions.gblGDPR_Status == "y") {
//             return this.gblFunctions.gblGDPR_Text;
//           } else {
//             return params.data.wksn;
//           }
//         },
//       },
//       {
//         field: "qty_b",
//         headerName: this.dictionary_ag.HEADER_BORROW,
//         width: 90,
//         filter: "agNumberColumnFilter",
//         type: "rightAligned",
//         valueFormatter: (params: any) => {
//           try {
//             return this.gblFunctions.numberWithCommas(params.data.qty_b);
//           } catch (error) {}
//         },
//       },
//       {
//         groupId: "user",
//         headerName: this.dictionary_ag.HEADER_HOURS,
//         children: [
//           {
//             field: "du",
//             headerName: this.dictionary_ag.HEADER_USED,
//             width: 120,
//             filter: "agNumberColumnFilter",
//             type: "rightAligned",
//             valueFormatter: (params: any) => {
//               try {
//                 return this.gblFunctions.numberWithCommas(params.data.du);
//               } catch (error) {}
//             },
//           },
//           {
//             field: "p_du",
//             headerName: "(%) ",
//             width: 80,
//             filter: "agNumberColumnFilter",
//             type: "rightAligned",
//             cellRenderer: (params: any) => {
//               const daysValue = params.value;
//               let dotColor;
//               if (
//                 daysValue <
//                 Number(window.localStorage.getItem("LS_CBAND_1_VALUE"))
//               ) {
//                 dotColor = window.localStorage.getItem("CBAND_1_COLOR"); // Change color for values <= 10
//               } else if (
//                 daysValue >=
//                   Number(window.localStorage.getItem("LS_CBAND_1_VALUE")) &&
//                 daysValue <
//                   Number(window.localStorage.getItem("LS_CBAND_2_VALUE"))
//               ) {
//                 dotColor = window.localStorage.getItem("CBAND_2_COLOR");
//                 // Change color for values between 11 and 20
//               } // Change color for values > 20
//               else {
//                 dotColor = window.localStorage.getItem("CBAND_3_COLOR");
//               }
//               return `<div style="display: flex; align-items: center;"><div style="width: 10px; height: 10px; border-radius: 50%; background-color: ${dotColor}; margin-right: 5px;"></div>${daysValue}</div>`;
//             },
//           },
//         ],
//       },
//     ];
//   }

//   public selectedRows: any = "";

//   onCellContextMenu(params: any) {
//     params.event.preventDefault();
//     this.selectedRows = params.data;
//     // console.log('Context Menu:', JSON.stringify(params.data));
//   }

//   getContextMenuItems(
//     params: GetContextMenuItemsParams,
//   ): string | MenuItemDef[] {
//     this.rowDataValue = "";
//     var result;

//     if (params.node != null) {
//       var rowData = params.node.data;
//       this.rowDataDescription = rowData.ESEC_DESC;
//       this.rowDataValue = rowData.ESEC_VALUE;
//       this.rowDataDetail = rowData.ESEC_DESC_DETAIL;
//     }

//     var result: any = [];
//     if (params.node != null) {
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

//   public searchText: any = "";

//   clearGridFilter() {
//     this.searchText = "";
//     this.gridApiLeft.setGridOption("quickFilterText", "");
//   }
//   public onFilterTextBoxChanged() {
//     setTimeout(() => {
//       this.gridApiLeft.setGridOption(
//         "quickFilterText",
//         (
//           this.elem.nativeElement.querySelector(
//             "#id_dash_agent_comp_filter",
//           ) as HTMLInputElement
//         ).value,
//       );
//     }, 100);
//     this.gblFunctions.getNOR(this.gridApiLeft, this.rowData);
//   }
//   clearFilter(params) {
//     params.api.setFilterModel(null);
//     this.searchText = "";
//     this.gridApiLeft.setGridOption("quickFilterText", "");
//     this.gblFunctions.getNOR(this.gridApiLeft, this.rowData);
//   }
//   refresh() {
//     // this.reloadKey = 'START';
//     // this.rowData = [];
//     // setTimeout(() => {
//     // this.gridApiLeft.showLoadingOverlay();

//     // }, 10);
//     this.searchText = "";
//     this.gridApiLeft.setGridOption("quickFilterText", "");
//     let args = this.gblFunctions.updatePeriods();
//     let lcl_whrs = this.gblFunctions.getLocalStorage("SP_REPORT_LHPD");

//     this.SPResult.startdate = args.sDate;
//     this.SPResult.enddate = args.eDate;
//     this.SPResult.workinghrs = lcl_whrs;

//     this.InitProcess();
//   }

//   onWindowResize() {
//     this.screenHeight = window.innerHeight - 111 + "px";
//     this.screenWidth = window.innerWidth - 40 + "px";
//   }
// }
