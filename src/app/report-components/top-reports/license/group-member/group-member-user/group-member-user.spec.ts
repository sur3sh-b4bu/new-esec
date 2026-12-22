import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GroupMemberUser } from './group-member-user';

describe('GroupMemberUser', () => {
  let component: GroupMemberUser;
  let fixture: ComponentFixture<GroupMemberUser>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GroupMemberUser],
    }).compileComponents();

    fixture = TestBed.createComponent(GroupMemberUser);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
