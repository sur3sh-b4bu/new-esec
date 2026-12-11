// import { Component, Input } from "@angular/core";
// import { gblFunctions } from "../../../gblfunction";
// import { ApiService } from "src/app/api/api.service";

// @Component({
//   selector: "app-ev3-lic-usage-matrix-ddg",
//   templateUrl: "./ev3-lic-usage-matrix-ddg.component.html",
//   styleUrls: ["./ev3-lic-usage-matrix-ddg.component.css"],
// })
// export class Ev3LicUsageMatrixDdgComponent {
//   // Disabling tab animation
//   public animation: object = {
//     previous: { effect: "", duration: 0, easing: "" },
//     next: { effect: "", duration: 0, easing: "" },
//   };

//   boolTab: boolean = true;

//   token: any = 0;
//   public tabs: any = [
//     this.gblFunctions.LBL_DIVISION,
//     this.gblFunctions.LBL_DEPARTMENT,
//     "Group",
//     "Cluster",
//   ];

//   constructor(public gblFunctions: gblFunctions, public api: ApiService) {}

//   @Input() masterSummaryData: any = {};
//   @Input() filteredSrc: any;

//   ngOnInit(): void {}

//   public filteredData_DIVN: any;
//   public filteredData_DEPT: any;
//   public filteredData_GRP: any;
//   public filteredData_CLUS: any;

//   outputFilteredData(event: any, args: any) {
//     if (args == "DIVN") {
//       this.filteredData_DEPT = event;
//       this.filteredData_GRP = event;
//       this.filteredData_CLUS = event;
//     } else if (args == "DEPT") {
//       this.filteredData_DIVN = event;
//       this.filteredData_GRP = event;
//       this.filteredData_CLUS = event;
//     } else if (args == "GRP") {
//       this.filteredData_DIVN = event;
//       this.filteredData_DEPT = event; // this contains the json of the source with select y value
//       this.filteredData_CLUS = event;
//     } else if (args == "CLUSTER") {
//       this.filteredData_DIVN = event;
//       this.filteredData_DEPT = event; // this contains the json of the source with select y value
//       this.filteredData_GRP = event;
//     }
//   }
// }
