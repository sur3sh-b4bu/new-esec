import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHighcharts } from 'highcharts-angular';
import * as Highcharts from 'highcharts';
import { of } from 'rxjs';
import { ApiService } from '@app/core/service/api.service';
import { Gblfunction } from '@app/core/service/gblfunction.service';
import { DefaultLayout } from './default-layout';

describe('DefaultLayout', () => {
  let component: DefaultLayout;
  let fixture: ComponentFixture<DefaultLayout>;
  let gbl: Gblfunction;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DefaultLayout],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideHighcharts({
          instance: () => Promise.resolve(Highcharts),
        }),
        {
          provide: ApiService,
          useValue: {
            httpPost: () => of({ status: 'success', message: [] }),
          },
        },
      ],
    }).compileComponents();

    gbl = TestBed.inject(Gblfunction);
    fixture = TestBed.createComponent(DefaultLayout);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('renders .status-bar as a flex sibling inside .content-bottom and toggles with showStatusBar', () => {
    const contentBottom: HTMLElement | null = fixture.nativeElement.querySelector('.content-bottom');
    expect(contentBottom).toBeTruthy();
    expect(contentBottom?.querySelector(':scope > app-a-load-components')).toBeTruthy();
    expect(contentBottom?.querySelector(':scope > .status-bar')).toBeTruthy();

    gbl.showStatusBar.set(false);
    fixture.detectChanges();
    expect(contentBottom?.querySelector(':scope > .status-bar')).toBeNull();

    gbl.showStatusBar.set(true);
    fixture.detectChanges();
    expect(contentBottom?.querySelector(':scope > .status-bar')).toBeTruthy();
  });
});
