import { Component, signal, inject, ChangeDetectionStrategy, OnInit } from '@angular/core';
import { ColDef, ColGroupDef, GridApi } from 'ag-grid-community';
import { AgGridAngular } from 'ag-grid-angular';
import { Gblfunction } from '@app/core/service/gblfunction.service';
import { FilterBar } from '@app/shared/filter-bar/filter-bar';
import { ApiService } from '@app/core/service/api.service';
import { Dictionary } from '@app/core/service/dictionary.service';

@Component({
  selector: 'app-active-licenses',
  standalone: true,
  imports: [AgGridAngular, FilterBar],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './active-licenses.html',
  styleUrl: './active-licenses.css',
})
export class ActiveLicenses implements OnInit {
  public gbl = inject(Gblfunction);
  public api = inject(ApiService);
  public dictionary = inject(Dictionary);

  public rowData: any[] = [];
  public colDefs: (ColDef | ColGroupDef)[] = [
    { headerName: 'S.No', valueGetter: 'node.rowIndex+1', width: 74, filter: false },
    { field: 'name', headerName: 'Name', width: 180 },
    { field: 'status', headerName: 'Status', width: 120 },
  ];

  ngOnInit() {
    this.loadInit();
  }

  loadInit() {
  }
}
