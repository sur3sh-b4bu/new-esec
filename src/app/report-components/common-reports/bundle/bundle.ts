import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-bundle',
  imports: [],
  templateUrl: './bundle.html',
  styleUrl: './bundle.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Bundle {}
