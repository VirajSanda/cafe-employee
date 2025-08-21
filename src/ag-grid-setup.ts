import { AllCommunityModule, ModuleRegistry } from "ag-grid-community";

// Register Community Features
ModuleRegistry.registerModules([AllCommunityModule]);

// If you have Enterprise features, register them too
// ModuleRegistry.registerModules([
//   RowGroupingModule,
//   SetFilterModule,
//   MenuModule,
//   ColumnsToolPanelModule,
//   FiltersToolPanelModule,
// ], false); // false indicates these are enterprise modules
