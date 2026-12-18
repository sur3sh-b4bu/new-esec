import {
  ModuleRegistry,
  provideGlobalGridOptions,
  themeBalham,
  ClientSideRowModelModule,
  ClientSideRowModelApiModule,
  QuickFilterModule,
  TextFilterModule,
  NumberFilterModule,
  CsvExportModule,
  CellStyleModule,
  RowStyleModule,
  RenderApiModule,
  RowApiModule,
  GridOptions,
} from 'ag-grid-community';

import {
  ColumnsToolPanelModule,
  FiltersToolPanelModule,
  ContextMenuModule,
  ExcelExportModule,
  SetFilterModule,
  TreeDataModule,
  ClipboardModule,
  LicenseManager,
  CellSelectionModule,
  ColumnMenuModule,
} from 'ag-grid-enterprise';

let isGridInitialized = false;

const BASE_BALHAM_PARAMS = {
  headerBackgroundColor: '#ffffff',
  headerTextColor: '#ffffff',
  headerColumnBorder: { width: 1, color: '#8b96a4' },
  headerRowBorder: { width: 1, color: '#8b96a4' },
  headerColumnBorderHeight: '100%',
  headerFontSize: 13,
  headerFontWeight: 400,
  rowHoverColor: '#e6eff8',
  borderColor: '#d0d7de',
  fontSize: 11,
  cellHorizontalPadding: 6,
  columnBorder: true,
  rowBorder: true,
  dataFontSize: 12,
  fontFamily: 'Segoe UI, Roboto, Arial, sans-serif',
  foregroundColor: '#000000',
};

export const heatmapGridTheme = themeBalham.withParams({
  ...BASE_BALHAM_PARAMS,
  oddRowBackgroundColor: '#ffffff',
  rowHeight: 40,
});

export const HEATMAP_GRID_OPTIONS: GridOptions = {
  theme: heatmapGridTheme,
  rowHeight: 40,
  sideBar: false,
  suppressHeaderFocus: true,
  defaultColDef: {
    headerClass: 'ag-center-aligned-header',
    sortable: false,
    resizable: true,
    suppressHeaderFilterButton: true,
    suppressHeaderMenuButton: true,
    cellStyle: {
      textAlign: 'center',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '11px',
      fontWeight: '500',
      lineHeight: '1.2',
      whiteSpace: 'normal',
    },
  },
};

export function initAgGrid() {
  if (isGridInitialized) return;
  isGridInitialized = true;

  LicenseManager.setLicenseKey(
    'Using_this_{AG_Charts_and_AG_Grid}_Enterprise_key_{AG-053467}_in_excess_of_the_licence_granted_is_not_permitted___Please_report_misuse_to_legal@ag-grid.com___For_help_with_changing_this_key_please_contact_info@ag-grid.com___{Nibana_Solutions_Private_Limited}_is_granted_a_{Single_Application}_Developer_License_for_the_application_{ESEC}_only_for_{1}_Front-End_JavaScript_developer___All_Front-End_JavaScript_developers_working_on_{ESEC}_need_to_be_licensed___{ESEC}_has_not_been_granted_a_Deployment_License_Add-on___This_key_works_with_{AG_Charts_and_AG_Grid}_Enterprise_versions_released_before_{11_February_2025}____[v3]_[0102]_MTczOTIzMjAwMDAwMA==c176d61178d76e5b03620b35bede95e7',
  );

  ModuleRegistry.registerModules([
    ClientSideRowModelModule,
    ClientSideRowModelApiModule,
    QuickFilterModule,
    TextFilterModule,
    NumberFilterModule,
    CsvExportModule,
    CellStyleModule,
    RenderApiModule,
    RowApiModule,
    RowStyleModule,
    TreeDataModule,
    ColumnsToolPanelModule,
    FiltersToolPanelModule,
    ContextMenuModule,
    ExcelExportModule,
    SetFilterModule,
    ClipboardModule,
    CellSelectionModule,
    ColumnMenuModule,
  ]);

  const myCustomBalhamTheme = themeBalham.withParams({
    ...BASE_BALHAM_PARAMS,
    oddRowBackgroundColor: '#f0f9fd',
    rowHeight: 25,
  });

  provideGlobalGridOptions({
    theme: myCustomBalhamTheme,
    overlayLoadingTemplate:
      '<div class="ag-overlay-loading-center" style="border:none;background:transparent;box-shadow:none;"><img src="assets/grid_loading.gif" alt="Loading..." style="height:90px;display:block;margin:0 auto;" /></div>',
    overlayNoRowsTemplate:
      '<span class="ag-overlay-no-rows-center">ESEC System does not have data for the given parameter</span>',
    animateRows: false,
    rowBuffer: 25,
    cellSelection: true,
    suppressAnimationFrame: true,
    onRowDataUpdated: (event) => {
      if (event.api.getDisplayedRowCount() > 0) {
        event.api.setGridOption('loading', false);
      }
    },
    onModelUpdated: (event) => {
      const snoCols: any = event.api
        .getColumns()
        ?.filter((c) => c.getColDef().headerName == 'S.No');
      snoCols?.length ? event.api.refreshCells({ columns: snoCols, force: true }) : [];
    },
    sideBar: {
      toolPanels: ['columns', 'filters'],
    },
    defaultColDef: {
      headerClass: 'ag-center-aligned-header',
      cellStyle: { textAlign: 'left' },
      filter: true,
      suppressHeaderFilterButton: false,
      suppressHeaderMenuButton: true,
      floatingFilter: false,
    },
  });
}
