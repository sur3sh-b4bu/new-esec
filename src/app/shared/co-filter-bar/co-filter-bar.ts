import { Component, ChangeDetectionStrategy, OnInit, computed, inject, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Gblfunction } from '@app/core/service/gblfunction.service';

@Component({
  selector: 'app-co-filter-bar',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './co-filter-bar.html',
  styleUrl: './co-filter-bar.css',
})
export class CoFilterBar implements OnInit {
  public gbl = inject(Gblfunction);

  public showSummary = input<boolean>(false);
  public showUtilization = input<boolean>(false);
  public showHistory = input<boolean>(false);
  public showQos = input<boolean>(false);
  public showHeatmap = input<boolean>(false);
  public showMember = input<boolean>(false);
  public showMonth = input<boolean>(false);
  public showDate = input<boolean>(false);
  public showHours = input<boolean>(false);
  public showUsage = input<boolean>(false);
  public showUtilizationAndHours = input<boolean>(false);
  public showCheckoutUser = input<boolean>(false);
  public showCheckoutCount = input<boolean>(false);
  public showLongDuration = input<boolean>(false);
  public showDenial = input<boolean>(false);
  public showBorrow = input<boolean>(false);
  public showDivision = input<boolean>(false);
  public showDepartment = input<boolean>(false);
  public showReservation = input<boolean>(false);
  public showAssetInfo = input<boolean>(false);
  public showDebugData = input<boolean>(false);
  public showBundle = input<boolean>(false);

  public visibleTabs = computed<string[]>(() => {
    const items: [boolean, string][] = [
      [this.showSummary(), 'Summary'],
      [this.showUtilization(), 'Utilization'],
      [this.showHistory(), 'History'],
      [this.showQos(), 'QOS'],
      [this.showHeatmap(), 'Heatmap'],
      [this.showMember(), 'Member'],
      [this.showMonth(), 'Month'],
      [this.showDate(), 'Date'],
      [this.showHours(), 'Hours'],
      [this.showUsage(), 'Usage'],
      [this.showUtilizationAndHours(), 'Utilization and Hours'],
      [this.showCheckoutUser(), 'Checkout User'],
      [this.showCheckoutCount(), 'Checkout Count'],
      [this.showLongDuration(), 'Long Duration'],
      [this.showDenial(), 'Denial'],
      [this.showBorrow(), 'Borrow'],
      [this.showDivision(), 'Division'],
      [this.showDepartment(), 'Department'],
      [this.showReservation(), 'Reservation'],
      [this.showAssetInfo(), 'Asset Info'],
      [this.showDebugData(), 'Debug Data'],
      [this.showBundle(), 'Bundle'],
    ];
    return items.filter(([show]) => show).map(([, label]) => label);
  });

  ngOnInit() {
    const tabs = this.visibleTabs();
    if (tabs.length && !tabs.includes(this.gbl.selectedCoFilter())) {
      this.gbl.selectedCoFilter.set(tabs[0]);
    }
  }

  selectTab(tab: string) {
    this.gbl.selectedCoFilter.set(tab);
  }
}
