import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AgentLinux } from './agent-linux';

describe('AgentLinux', () => {
  let component: AgentLinux;
  let fixture: ComponentFixture<AgentLinux>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AgentLinux],
    }).compileComponents();

    fixture = TestBed.createComponent(AgentLinux);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
