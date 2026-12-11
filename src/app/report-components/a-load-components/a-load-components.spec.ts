import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ALoadComponents } from './a-load-components';
import { Gblfunction, TAB_ID } from '@app/core/service/gblfunction.service';

describe('ALoadComponents', () => {
  let component: ALoadComponents;
  let fixture: ComponentFixture<ALoadComponents>;
  let gbl: Gblfunction;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ALoadComponents],
    }).compileComponents();

    gbl = TestBed.inject(Gblfunction);
    fixture = TestBed.createComponent(ALoadComponents);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should isolate TAB_ID injectors and filter state per tab', () => {
    const tab1 = { Id: 1001, MenuName: 'License', subMenuName: 'Organization', MenuIcon: '' };
    const tab2 = { Id: 1002, MenuName: 'LicenseOrganization', subMenuName: 'Division', MenuIcon: '' };
    gbl.tabarr.set([tab2, tab1]);
    gbl.currenttab.set(tab2);
    fixture.detectChanges();

    const inj1 = component.getTabInjector(1001);
    const inj2 = component.getTabInjector(1002);
    expect(inj1.get(TAB_ID)).toBe(1001);
    expect(inj2.get(TAB_ID)).toBe(1002);
    expect(component.getTabInjector(1001)).toBe(inj1);

    const orgStateBefore = gbl.getTabState(1001);
    gbl.updateActiveFilter('viewMode', 'dashboard');
    gbl.updateTabFilter(1002, 'rowCount', 12);

    expect(gbl.getTabState(1002).viewMode).toBe('dashboard');
    expect(gbl.getTabState(1002).rowCount).toBe(12);
    expect(gbl.getTabState(1001)).toBe(orgStateBefore);
    expect(gbl.getTabState(1001).viewMode).toBe('list');
  });
});
