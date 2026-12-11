
//   private async loadUserDetail(user: string) {
//     const safeUser = this.esc(user);
//     const isAdmin = user.toUpperCase() === 'ADMIN';
//     const now = new Date();
//     const curDate = now.toLocaleDateString('en-CA');
//     const curTime = now.toTimeString().slice(0, 8);

//     this.post('post_insert_update', {
//       sql: `INSERT INTO esms.cltx_user (USER_ID, USER_APP_DATE, USER_APP_TIME) VALUES ('${safeUser}', '${curDate}', '${curTime}') ON DUPLICATE KEY UPDATE USER_APP_DATE = '${curDate}', USER_APP_TIME = '${curTime}';`,
//     }).catch((err) => console.error('punchLoginTime:', err));

//     const metaSql =
//       `SELECT 'ESEC' as _TABLE, ESEC_DESC as _DESC, ESEC_VALUE as _VALUE FROM esms.cltx_esec ` +
//       `union select 'USER' as _TABLE, 'USER_ID' as _DESC, USER_ID as _VALUE from esms.cltx_user where USER_ID = '${safeUser}' ` +
//       `union select 'USER' as _TABLE, 'USER_STATUS' as _DESC, USER_STATUS as _VALUE from esms.cltx_user where USER_ID = '${safeUser}' ` +
//       `union select 'USER' as _TABLE, 'USER_DEPT' as _DESC, USER_DEPT as _VALUE from esms.cltx_user where USER_ID = '${safeUser}' ` +
//       `union select 'USER' as _TABLE, 'USER_NAME' as _DESC, USER_NAME as _VALUE from esms.cltx_user where USER_ID = '${safeUser}' ` +
//       `union select 'USER' as _TABLE, 'gdpr_flag' as _DESC, gdpr_flag as _VALUE from esms.cltx_user where USER_ID = '${safeUser}';`;

//     const [detailsRes, hoursRes, metaRes] = await Promise.all([
//       this.post('post_view_call', { sql: `call esms_m.r_login_details('${safeUser}')` }).catch(() => null),
//       this.post('post_view_query', {
//         sql: "select round(time_to_sec(TIMEDIFF(a.end_time, a.start_time)) / 3600, 2) as hours from (select (select ESEC_VALUE from esms.cltx_esec where ESEC_DESC = 'HOUR_END_USAGE') as end_time, (select ESEC_VALUE from esms.cltx_esec where ESEC_DESC = 'HOUR_START_USAGE') as start_time)a;",
//       }).catch(() => null),
//       this.post('post_view_query', { sql: metaSql }),
//     ]);

//     this.userDetails.set({
//       emailId: detailsRes?.message?.[0]?.email_id || '',
//       userId: detailsRes?.message?.[0]?.user_id || '',
//     });

//     const hrs = Number(hoursRes?.message?.[0]?.hours);
//     if (!Number.isNaN(hrs) && hrs > 0) {
//       this.workingHours.set(hrs.toFixed(2));
//     }

//     if (metaRes?.status !== 'PASS') {
//       alert(metaRes?.message || 'Failed to load user details');
//       return;
//     }

//     const metaMap: any = {};
//     for (const r of metaRes.message || []) {
//       if (r?._DESC) metaMap[r._DESC] = r._VALUE;
//     }

//     this.currency.set(metaMap['FLP_CURRENCY'] || '');
//     this.financialYearStart.set(metaMap['YTD_DATE'] || '');
//     if (metaMap['HOUR_START_UTILIZATION']) {
//       this.gbl.statusStartTime.set(String(metaMap['HOUR_START_UTILIZATION']).slice(0, 5));
//     }
//     if (metaMap['HOUR_END_UTILIZATION']) {
//       this.gbl.statusEndTime.set(String(metaMap['HOUR_END_UTILIZATION']).slice(0, 5));
//     }
//     if (this.financialYearStart()) {
//       this.gbl.statusStartDate.set(this.financialYearStart());
//     }

//     if (!isAdmin) {
//       await Promise.all([this.loadmenu(user), this.loadFeatureGroups(safeUser), this.loadPreference(safeUser)]);
//     }

//     this.gbl.Email_ID.set(user);
//     this.gbl.isUserValid.set(true);
//     this.gbl.isAccessValid.set(true);
//   }

// updateDbData() {
//     var myArgs = {
//       sql:
//         "call esms.R_A_CLTX_USER_RT_A_INSERT('" +
//         this.gblFunctions.getLoggedInUser() +
//         "', '" +
//         this.compareMenu.join(",") +
//         "');",
//     };

//     this.api
//       .ESEC_LICENSE_POST("post_insert_update", myArgs)
//       .subscribe((result) => {
//         var dbstatus = result["status"];
//         var message = result["message"];

//         if (dbstatus != "PASS") {
//           var DIALOG_MSG = message;
//           var DIALOG_COLOR = "re";
//           this.gblFunctions.show_alertdialog(DIALOG_MSG, DIALOG_COLOR);
//           return;
//         }
//       });
//   }

// }
