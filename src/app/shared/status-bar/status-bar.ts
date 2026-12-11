import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Gblfunction } from '@app/core/service/gblfunction.service';
import { ApiService } from '@app/core/service/api.service';

@Component({
  selector: 'app-status-bar',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './status-bar.html',
  styleUrl: './status-bar.css',
})
export class StatusBar {
  public gbl = inject(Gblfunction);
  public api = inject(ApiService);

  refresh() {
    this.api.clearCache();
    this.gbl.statusReload.set(!this.gbl.statusReload())
  }
}
