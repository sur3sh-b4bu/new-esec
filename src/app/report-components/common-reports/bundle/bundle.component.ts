// import {
//   Component,
//   HostListener,
//   TemplateRef,
//   ViewChild,
//   ElementRef,
// } from "@angular/core";
// import { Router } from "@angular/router";

// import {
//   ColDef,
//   GridReadyEvent,
//   GetContextMenuItemsParams,
//   MenuItemDef,
//   GridOptions,
//   PostSortRowsParams,
// } from "ag-grid-enterprise"; // Column Definitions Interface

// import { ColGroupDef, GridApi, SideBarDef } from "ag-grid-enterprise";

// import { ApiService } from "src/app/api/api.service";
// import { gblFunctions } from "../../gblfunction";
// import { TabactionService } from "src/app/api/tabaction.service";
// import { TabService } from "../../tab.service";
// import { dictionary_ag } from "../../dictionary-ag";

// @Component({
//   selector: "app-bundle",
//   templateUrl: "./bundle.component.html",
//   styleUrls: ["./bundle.component.css"],
// })
// export class BundleComponent {
//   @ViewChild("dateTimeRange") dateTimeRangeTemplateRef: TemplateRef<any>;
//   @ViewChild("hoursUsedSelector") hoursUsedTemplateRef: TemplateRef<any>;
//   @ViewChild("utilz_hour_day") utilz_hour_day: TemplateRef<any>;

//   @ViewChild("TemplateRange") TemplateRange: TemplateRef<any>;
//   @ViewChild("TemplateMonthYear") TemplateMonthYear: TemplateRef<any>;
//   @ViewChild("TemplateYear") TemplateYear: TemplateRef<any>;
//   @ViewChild("TemplateFeature") TemplateFeature: TemplateRef<any>;

//   public screenHeight: any;
//   public screenWidth: any;
//   public reloadKey: string = "STOP";
//   public asOn: string;
//   public searchText: any = "";
//   public gridApiLeft!: GridApi<any>;
//   public overlayLoadingTemplate =
//     '<div> <img alt="loading" src="../assets/icons/spinner.svg" style="width:100px;height:100px;"/> </div>';

//   public overlayNoRowsTemplate = "<span> </span>";

//   // ROW DECLARATION
//   public rowData: any[] = [];

//   // DEFAULT COLUMN DEFINITION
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
//   };

//   constructor(
//     public api: ApiService,
//     public gblFunctions: gblFunctions,
//     public dictionary_ag: dictionary_ag,
//     private Tabaction: TabactionService,
//     public tabService: TabService,
//     public router: Router,
//     public elem: ElementRef,
//   ) {}

//   public spResult = this.api.SPArgs_bundle.getValue();
//   public orgsData = [];
//   public orgsInputValue = "";

//   ngOnInit() {
//     this.screenHeight = window.innerHeight - 110 + "px";
//     this.screenWidth = window.innerWidth - 40 + "px";
//     this.Tabaction.SPINNER_STATE.next(false);
//     this.orgsData = this.spResult.data;
//     this.orgsInputValue = this.spResult.filterVal.trim();

//     if (this.spResult.reportonstart == "Lic_Org_Bundle") {
//       this.processData(this.orgsData, this.orgsInputValue);
//     }
//   }

//   bundleInputChange(event: KeyboardEvent) {
//     const inputElement = event.target as HTMLInputElement;
//     inputElement.blur();
//     this.orgsInputValue = inputElement.value.trim();

//     this.processData(this.orgsData, this.orgsInputValue);
//   }
//   public toolbarTitles = "";
//   public totalSubmod = []; //ON FILTER TOTAL ROWS COUNT

//   processData(lcldata, inputvalue) {
//     this.reloadKey = "START"; //THIS KEY SENDS DATA TO refresh COMPONENT
//     this.Tabaction.SPINNER_STATE.next(true); // SHOW SPINNER
//     let lclData = JSON.parse(JSON.stringify(lcldata));

//     this.totalSubmod = [];
//     this.mainMod = []; //coldef header

//     // INPUT FILTER
//     let filterVal = inputvalue?.toUpperCase().split(",") ?? [];
//     filterVal = filterVal.map((item) => item.trim());

//     // 1️ FILTER BY FIRST PART OF LIC NAME
//     let filteredData = lclData.filter((item) => {
//       //FILTER BY THE INPUT VALUE
//       const lclmainMod = item.lic_name.split("_")[0];
//       return filterVal.includes(lclmainMod.toUpperCase());
//     });

//     let dbData = filteredData.map((element) => {
//       const mainMdl = element.lic_name.split("_")[0];
//       const subMdl = element.lic_name.substring(
//         element.lic_name.indexOf("_") + 1,
//       );

//       if (mainMdl !== subMdl) {
//         return {
//           ...element,
//           mainmod: mainMdl,
//           submod: subMdl,
//         };
//       }
//     }); //DATA FORMED

//     dbData = dbData.filter(Boolean);

//     // 3️ GROUP BY MAINMOD → SUBMOD[]
//     const grouped: { [mainmod: string]: string[] } = {};

//     dbData.forEach((e) => {
//       if (!grouped[e.mainmod]) grouped[e.mainmod] = [];
//       grouped[e.mainmod].push(e.submod);
//     });

//     // UNIQUE LIST MAINMOD
//     Object.keys(grouped).forEach((k) => {
//       grouped[k] = [...new Set(grouped[k])];
//     });

//     // 4️⃣ COMMON SUBMODS — SAFE REDUCE() FIX
//     const groupedValues = Object.values(grouped);

//     const commonLic: string[] =
//       groupedValues.length > 0
//         ? groupedValues.reduce((a, b) => a.filter((x) => b.includes(x)))
//         : [];

//     // 5️⃣ UNCOMMON SUBMODS (per server)
//     const uncommonMap: { [mainmod: string]: string[] } = {};

//     Object.keys(grouped).forEach((mainmod) => {
//       uncommonMap[mainmod] = grouped[mainmod].filter(
//         (x) => !commonLic.includes(x),
//       );
//     });

//     // 6️⃣ FILTER ACCORDING TO DROPDOWN (empStatus)
//     let finalData = dbData;

//     if (this.empStatus === "Common") {
//       finalData = dbData.filter((row) => commonLic.includes(row.submod));
//     }

//     if (this.empStatus === "Uncommon") {
//       finalData = dbData.filter((row) =>
//         uncommonMap[row.mainmod]?.includes(row.submod),
//       );
//     }

//     // If dropdown = "" or "All" → full data
//     if (!this.empStatus || this.empStatus === "All") {
//       finalData = dbData;
//     }

//     // 7️⃣ SUM PER SERVER-SUBMOD
//     let sumMap: { [key: string]: any } = {};
//     let sumRowMap: { [key: string]: any } = {};
//     let uniqueServers = new Set<string>();

//     finalData.forEach((entry) => {
//       const { l_qty_i, qty_dp, server, submod, mainmod } = entry;
//       const key = `${server}-${submod}`;

//       if (!sumMap[key]) {
//         sumMap[key] = {
//           server,
//           mainmod: "Sum",
//           submod,
//           l_qty_i: 0,
//           qty_dp: 0,
//         };
//       }
//       sumMap[key].l_qty_i += Number(l_qty_i);
//       sumMap[key].qty_dp += Number(qty_dp);

//       if (!sumRowMap[mainmod]) {
//         sumRowMap[mainmod] = {
//           mainmod: mainmod,
//           submod: "Server Count",
//           l_qty_i: 0,
//           qty_dp: -1,
//         };
//       }
//       const uniqueKey = `${server}_${mainmod}`;
//       if (l_qty_i > 0 && !uniqueServers.has(uniqueKey)) {
//         uniqueServers.add(uniqueKey);
//         sumRowMap[mainmod].l_qty_i += 1;
//       }
//     });

//     // 8️⃣ FINAL GRID DATA
//     finalData = [
//       ...Object.values(sumRowMap),
//       ...Object.values(sumMap),
//       ...finalData,
//     ];
//     const groupedData = Object.values(
//       finalData.reduce((acc: any, item: any) => {
//         const main = item.mainmod;
//         const sub = item.submod;

//         if (!acc[sub]) {
//           acc[sub] = { submod: sub };
//         }

//         if (!acc[sub][main]) {
//           acc[sub][main] = {
//             l_qty_i: 0,
//             qty_dp: 0,
//           };
//         }

//         acc[sub][main].l_qty_i += Number(item.l_qty_i || 0);
//         acc[sub][main].qty_dp += Number(item.qty_dp || 0);

//         return acc;
//       }, {}),
//     );
//     if (groupedData.length > 0) {
//       this.gridApiLeft?.setGridOption("pinnedTopRowData", [groupedData[0]]);
//       groupedData.shift(); //sumRowMap - pinnedtoprowdata eliminate
//     }

//     this.rowData = groupedData;

//     this.mainMod = [...new Set(finalData.map((item) => item.mainmod))];
//     this.totalSubmod = [
//       ...new Set(groupedData.map((item: any) => item.submod)),
//     ];
//     this.loadColDefs();
//     this.gridApiLeft?.onFilterChanged();

//     this.reloadKey = "STOP";
//     this.asOn = this.gblFunctions.gblAsOn();
//     this.Tabaction.SPINNER_STATE.next(false);
//   }

//   // processData(lcldata, inputvalue) {
//   //   let lclData = JSON.parse(JSON.stringify(lcldata)); //lic orgs data
//   //   let filterVal = inputvalue.toUpperCase()?.split(",") ?? []; //inputvalue
//   //   filterVal = filterVal.map((item) => item.trim());
//   //   let filteredData = lclData.filter((item) => {
//   //     const first = item.lic_name.split("_")[0];
//   //     return filterVal.includes(first.toUpperCase());
//   //   });

//   //   let dbData = filteredData.map((element) => {
//   //     const first = element.lic_name.split("_")[0]; // before first "_"
//   //     const second = element.lic_name.substring(
//   //       element.lic_name.indexOf("_") + 1
//   //     ); // after first "_"

//   //     return {
//   //       ...element,
//   //       mainmod: first,
//   //       submod: second,
//   //     };
//   //   });
//   //   let sumMap = {};

//   //   dbData?.forEach((entry) => {
//   //     const { l_qty_i, qty_dp, server, submod } = entry;
//   //     const lclKeySum = `${server} - ${submod}`;
//   //     if (!sumMap[lclKeySum]) {
//   //       sumMap[lclKeySum] = {
//   //         server: server,
//   //         mainmod: "Sum",
//   //         submod: submod,
//   //         l_qty_i: l_qty_i,
//   //         qty_dp: qty_dp,
//   //       };
//   //     }
//   //   });
//   //   Object.values(sumMap).forEach((sumEntry: any) => {
//   //     const matchingPidEntries = dbData.filter(
//   //       (entry: any) =>
//   //         `${entry.server} - ${entry.submod}` ===
//   //         `${sumEntry.server} - ${sumEntry.submod}`
//   //     );

//   //     sumEntry.l_qty_i = matchingPidEntries.reduce(
//   //       (acc: number, cur: any) => acc + Number(cur.l_qty_i),
//   //       0
//   //     );
//   //     sumEntry.qty_dp = matchingPidEntries.reduce(
//   //       (acc: number, cur: any) => acc + Number(cur.qty_dp),
//   //       0
//   //     );
//   //   });

//   //   this.rowData = [...Object.values(sumMap), ...Object.values(dbData)];
//   //   console.log('row data ' + JSON.stringify(Object.values(dbData)))
//   //   setTimeout(() => {
//   //     this.loadColDefs();
//   //   }, 100);
//   // }

//   // dropdown
//   public empStatus: string = "All";
//   public stsFiltered = [];
//   public stsArray = ["All", "Common", "Uncommon"];
//   public boolstsDropdown: boolean = false;

//   public stsProcValue: any = "";

//   toggleDropdownsts() {
//     this.boolstsDropdown = !this.boolstsDropdown;
//     this.stsFiltered = this.stsArray;
//   }

//   selectSts(args: any) {
//     this.empStatus = args;
//     this.stsProcValue = args;
//     this.processData(this.orgsData, this.orgsInputValue);
//     this.boolstsDropdown = false;
//   }

//   clearSts() {
//     this.empStatus = "";
//     this.stsProcValue = "";
//   }
//   @HostListener("document:click", ["$event"])
//   clickout(event: any) {
//     if (!event.target.closest(".dropdown")) {
//       this.boolstsDropdown = false;
//     }
//   }

//   filterOptionwrksts(event: any) {
//     this.boolstsDropdown = true;

//     const arr_val = event.target.value.toLowerCase();
//     const filteredList = this.stsArray.filter((option: any) =>
//       option.toLowerCase().includes(arr_val),
//     );

//     // this.stsProcValue = this.stsArray.find(
//     //   //IF THIS TWO VALUE MACHES SAVE ENABLED SO WE ASSIGN THE VALUE TO THE VAR
//     //   (level) => level.toLowerCase() === this.empStatus?.toLowerCase()
//     // );

//     if (filteredList.length == 0) {
//       this.stsFiltered = [];
//     } else {
//       this.stsFiltered = filteredList;
//     }
//   }
//   clearFilterOrg() {
//     this.orgsInputValue = "";
//   }
//   // MAIN TOOLBAR
//   public lic_debug_data_scroll: Boolean = false;
//   public lic_debug_data_LeftIcon: boolean = false;
//   public lic_debug_data_RightIcon: boolean = true;
//   @ViewChild("lic_debug_data_toolbar", { static: true })
//   lic_debug_data_toolbar!: ElementRef;

//   @HostListener("window:resize", ["$event"])
//   onResize(event: any) {
//     let result_lic_debug_data = this.gblFunctions.getToolBarStatus(
//       this.lic_debug_data_toolbar,
//     );

//     if (result_lic_debug_data.id == this.lic_debug_data_toolbar) {
//       this.lic_debug_data_scroll = result_lic_debug_data.scrollIcon;
//     }
//     if (this.lic_debug_data_scroll) {
//       this.lic_debug_data_LeftIcon = false;
//       this.lic_debug_data_RightIcon = true;
//     }
//   }
//   lic_debug_data_previousClick() {
//     this.gblFunctions
//       .gbl_summary_previousClick(this.lic_debug_data_toolbar)
//       .then((result) => {
//         this.lic_debug_data_LeftIcon = result.left;
//         this.lic_debug_data_RightIcon = result.right;
//       })
//       .catch((error) => {
//         console.error("Error in gbl_summary_nextClick:", error);
//       });
//   }
//   lic_debug_data_nextClick() {
//     this.gblFunctions
//       .gbl_summary_nextClick(this.lic_debug_data_toolbar)
//       .then((result) => {
//         this.lic_debug_data_LeftIcon = result.left;
//         this.lic_debug_data_RightIcon = result.right;
//       })
//       .catch((error) => {
//         console.error("Error in gbl_summary_nextClick:", error);
//       });
//   }
//   @HostListener("contextmenu", ["$event"])
//   onRightClick(event: any) {
//     event.preventDefault();
//   }
//   public colDefs: (ColDef | ColGroupDef)[] = [];
//   // INDIVIDUAL LEFT COLUMN DEFINITION
//   public mainMod = [];
//   loadColDefs() {
//     this.colDefs = [
//       {
//         field: "sno",
//         headerName: this.dictionary_ag.HEADER_SERIALNO,
//         width: 60,
//         lockPosition: "left",
//         menuTabs: [],
//         valueGetter: (params: any) => {
//           if (params.node.rowPinned) {
//             return ``; // custom style for pinned rows
//           } else return params.node.rowIndex + 1;
//         },

//         filter: false,
//         pinned: "left",
//       },

//       {
//         field: "submod",
//         width: 330,
//         headerName: "Bundle - Sub Module",
//         pinned: "left",
//         cellClassRules: {
//           "submod-pinned-top-align-right": (params) =>
//             params.node.rowPinned === "top",
//         },
//       },
//     ];

//     this.mainMod.forEach((mainmod: string) => {
//       this.colDefs.push({
//         groupId: "mainmod",
//         headerName: mainmod,
//         children: [
//           {
//             field: `${mainmod}.l_qty_i`,
//             width: 100,
//             headerName: "I",
//             type: "rightAligned",
//             valueGetter: (params: any) => params.data[mainmod]?.l_qty_i ?? "",
//             pinned: mainmod == "Sum" ? "left" : null,
//             hide: !this.headerTitles[0].selected,
//             filter: "agNumberColumnFilter",
//           },
//           {
//             field: `${mainmod}.qty_dp`,

//             width: 80,
//             headerName: "DP",

//             type: "rightAligned",
//             valueGetter: (params: any) => params.data[mainmod]?.qty_dp ?? "",

//             pinned: mainmod == "Sum" ? "left" : null,
//             hide: !this.headerTitles[1].selected,

//             cellRenderer: (params: any) => {
//               const val = params.value;
//               if (val == -1) {
//                 return " ";
//               } else {
//                 return val;
//               }
//             },
//             filter: "agNumberColumnFilter",
//           },
//         ],
//       });
//     });
//   }

//   //CONTEXT MENU:

//   getContextMenuItems(
//     params: GetContextMenuItemsParams,
//   ): (string | MenuItemDef)[] {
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

//   onGridReady(params: GridReadyEvent) {
//     this.gridApiLeft = params.api;
//   }
//   onFilterSortChange() {
//     if (this.gridApiLeft) {
//       let filteredData = [];
//       this.gridApiLeft.forEachNodeAfterFilterAndSort((node) => {
//         filteredData.push(node.data);
//       });
//       let submodArr = [];
//       filteredData.forEach((element) => {
//         submodArr.push(element.submod);
//       });
//       // Option 1: Filter then map
//       let subModulescount = [...new Set(submodArr)];
//       this.toolbarTitles = `Sub Module Count: ${subModulescount.length} of ${this.totalSubmod.length}`;
//     }
//   }
//   clearFilter(params) {
//     params.api.setFilterModel(null);
//     this.searchText = "";
//     this.gridApiLeft.setGridOption("quickFilterText", "");
//   }

//   onCellContextMenu(params: any) {
//     params.event.preventDefault();
//   }
//   clearFilter_grid() {
//     this.searchText = "";
//     this.gridApiLeft.setGridOption("quickFilterText", "");
//   }

//   public onFilterTextBoxChanged() {
//     this.gridApiLeft.setGridOption(
//       "quickFilterText",
//       (this.elem.nativeElement.querySelector("#id_bundle") as HTMLInputElement)
//         .value,
//     );
//   }

//   refresh() {
//     this.searchText = "";
//     this.gridApiLeft.setGridOption("quickFilterText", "");
//     this.spResult = this.api.SPArgs_bundle.getValue();

//     this.orgsData = this.spResult.data;
//     // this.orgsInputValue = this.spResult.filterVal.trim();
//     this.processData(this.orgsData, this.orgsInputValue);
//   }

//   public getRowStyle = (params: any) => {
//     if (params.node.rowPinned) {
//       return { backgroundColor: "#A7E6FF" };
//     }
//     return null;
//   };
//   onWindowResize() {
//     this.screenHeight = window.innerHeight - 110 + "px";
//     this.screenWidth = window.innerWidth - 40 + "px";
//   }
//   headerTitles: any = [
//     {
//       text: "I-Issued",
//       selected: true,
//       colId: "l_qty_i",
//     },
//     {
//       text: "DP-Day Peak",
//       selected: true,
//       colId: "qty_dp",
//     },
//   ];
//   onCheckboxChange(selected: boolean, colId: string) {
//     const allCols = this.gridApiLeft.getAllGridColumns();

//     allCols.forEach((col: any) => {
//       const suffix = col.getColId().split(".").pop(); // units, uhours, sw_hrs

//       if (suffix.includes(colId)) {
//         // SHOW (sum) or HIDE (no aggFunc)
//         this.gridApiLeft.applyColumnState({
//           state: [
//             {
//               colId: col.colId,
//               hide: !selected,
//             },
//           ],
//           applyOrder: false,
//         });
//       }
//     });
//   }
// }
