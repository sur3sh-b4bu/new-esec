import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';

import { LongDuration } from './long-duration';
import { ApiService } from '@app/core/service/api.service';
import { Gblfunction } from '@app/core/service/gblfunction.service';

describe('LongDuration', () => {
  let component: LongDuration;
  let fixture: ComponentFixture<LongDuration>;
  let lastSql = '';
  let gbl: Gblfunction;

  beforeEach(async () => {
    lastSql = '';
    await TestBed.configureTestingModule({
      imports: [LongDuration],
      providers: [
        {
          provide: ApiService,
          useValue: {
            httpPost: (_endPoint: string, proc: any) => {
              lastSql = proc?.sql || '';
              return of({ status: 'PASS', message: [] });
            },
          },
        },
      ],
    }).compileComponents();

    gbl = TestBed.inject(Gblfunction);
    gbl.longDuration.set('12');
    fixture = TestBed.createComponent(LongDuration);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create and read global longDuration', () => {
    expect(component).toBeTruthy();
    expect(component.duration()).toBe('12');
    expect(lastSql).toContain("'12'");
  });
});
