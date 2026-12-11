import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FilterBar } from './filter-bar';
import { Gblfunction } from '@app/core/service/gblfunction.service';

describe('FilterBar', () => {
  let component: FilterBar;
  let fixture: ComponentFixture<FilterBar>;
  let gbl: Gblfunction;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FilterBar],
    }).compileComponents();

    gbl = TestBed.inject(Gblfunction);
    fixture = TestBed.createComponent(FilterBar);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create and build default breadcrumbText when showBreadcrumb is enabled', () => {
    expect(component).toBeTruthy();
    const tab = {
      Id: 1,
      MenuName: 'LicenseOrganization',
      subMenuName: 'Month',
      MenuIcon: '',
      software: 'RAMSIS',
      server: '28000@MSILSMES01',
      feature: 'comfort_assess_rnx',
    };
    gbl.tabarr.set([tab]);
    gbl.currenttab.set(tab);
    gbl.statusStartDate.set('2021-02-01');
    gbl.statusEndDate.set('2026-12-08');
    fixture.componentRef.setInput('showBreadcrumb', true);
    fixture.detectChanges();

    const el = fixture.nativeElement.querySelector('.breadcrumb-text') as HTMLElement | null;
    expect(el?.textContent?.trim()).toBe(
      'Month, RAMSIS, 28000@MSILSMES01, comfort_assess_rnx, 2021-02-01 To 2026-12-08',
    );
  });

  it('should render custom breadcrumb input when provided', () => {
    fixture.componentRef.setInput('breadcrumb', 'Custom Path');
    fixture.detectChanges();
    const el = fixture.nativeElement.querySelector('.breadcrumb-text') as HTMLElement | null;
    expect(el?.textContent?.trim()).toBe('Custom Path');
  });

  it('should toggle bands, server, notExpired, and workingDays via div toggles with no checkboxes', () => {
    const tab = { Id: 2, MenuName: 'License', subMenuName: 'Organization', MenuIcon: '' };
    gbl.tabarr.set([tab]);
    gbl.currenttab.set(tab);
    fixture.componentRef.setInput('showBands', true);
    fixture.componentRef.setInput('showServer', true);
    fixture.componentRef.setInput('showNotExpired', true);
    fixture.componentRef.setInput('showWorkingDays', true);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelectorAll('input[type="checkbox"]').length).toBe(0);
    const workingDaysDiv = Array.from(
      fixture.nativeElement.querySelectorAll('.toggle-card') as NodeListOf<HTMLElement>,
    ).find((el) => el.textContent?.trim() === 'Working Days');
    expect(workingDaysDiv?.classList.contains('active')).toBe(true);

    workingDaysDiv!.click();
    fixture.detectChanges();
    expect(gbl.activeTabState().workingDays).toBe(false);
    expect(workingDaysDiv?.classList.contains('active')).toBe(false);
  });

  it('should render toggleGroups and emit controlled workingDaysToggle', () => {
    let toggled = false;
    let selectedMode = 'month';
    fixture.componentRef.setInput('showWorkingDays', true);
    fixture.componentRef.setInput('workingDays', false);
    fixture.componentRef.setInput('toggleGroups', [
      {
        title: 'Mode',
        options: [
          { label: 'Month', active: true, onClick: () => (selectedMode = 'month') },
          { label: 'Date', active: false, onClick: () => (selectedMode = 'date') },
        ],
      },
    ]);
    component.workingDaysToggle.subscribe((v) => (toggled = v));
    fixture.detectChanges();

    const dateBtn = Array.from(
      fixture.nativeElement.querySelectorAll('.bar-box .item') as NodeListOf<HTMLElement>,
    ).find((el) => el.textContent?.trim() === 'Date');
    dateBtn!.click();
    expect(selectedMode).toBe('date');

    const wdBtn = fixture.nativeElement.querySelector('.toggle-card') as HTMLElement;
    wdBtn.click();
    expect(toggled).toBe(true);
  });
});
