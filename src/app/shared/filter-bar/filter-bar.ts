import { Component, ChangeDetectionStrategy, computed, inject, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Gblfunction } from '@app/core/service/gblfunction.service';

export interface FilterToggleOption {
  label: string;
  active: boolean;
  cls?: string;
  onClick: () => void;
}

export interface FilterToggleGroup {
  title?: string;
  options: FilterToggleOption[];
}

@Component({
  selector: 'app-filter-bar',
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './filter-bar.html',
  styleUrl: './filter-bar.css',
})

export class FilterBar {
  public gbl = inject(Gblfunction);

  public showViews = input<boolean>(false);
  public showSearch = input<boolean>(false);
  public showRange = input<boolean>(false);
  public showOption = input<boolean>(false);
  public showFeature = input<boolean>(false);
  public showServer = input<boolean>(false);
  public showGroup = input<boolean>(false);
  public showNotExpired = input<boolean>(false);
  public showBands = input<boolean>(false);
  public showWorkingDays = input<boolean>(false);
  public showPercentile = input<boolean>(false);
  public showThreshold = input<boolean>(false);
  public showBreadcrumb = input<boolean>(false);
  public showRowCount = input<boolean>(false);
  public showShare = input<boolean>(false);

  public toggleGroups = input<FilterToggleGroup[]>([]);
  public workingDays = input<boolean | null>(null);
  public threshold = input<number>(5);
  public shareTitle = input<string>('Export / Share');
  public breadcrumb = input<string | null>(null);
  public rowCount = input<number | string | null>(null);

  public workingDaysToggle = output<boolean>();
  public thresholdChange = output<number>();
  public shareClick = output<void>();

  public readonly isWorkingDays = computed(() =>
    this.workingDays() !== null ? Boolean(this.workingDays()) : this.gbl.activeTabState().workingDays,
  );

  onWorkingDaysClick() {
    if (this.workingDays() !== null) {
      this.workingDaysToggle.emit(!this.workingDays());
    } else {
      this.gbl.updateActiveFilter('workingDays', !this.gbl.activeTabState().workingDays);
    }
  }

  public breadcrumbText = computed(() => {
    const custom = this.breadcrumb();
    if (custom !== null) return custom;
    const tab = this.gbl.currenttab();
    return [
      tab?.subMenuName || this.gbl.selectedCoFilter(),
      tab?.software || this.gbl.software(),
      tab?.server || this.gbl.server(),
      tab?.feature || this.gbl.feature(),
      `${this.gbl.statusStartDate()} To ${this.gbl.statusEndDate()}`,
    ]
      .filter(Boolean)
      .join(', ');
  });

}
