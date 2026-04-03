import { Component, inject, OnInit } from '@angular/core';
import { MismatchService } from './mismatch.service';

@Component({
  selector: 'app-mismatch',
  templateUrl: './mismatch.component.html',
  styleUrls: ['./mismatch.component.css']
})
export class MismatchComponent implements OnInit {

  mismatchService = inject(MismatchService);

  ngOnInit() {
    this.mismatchService.initTab();
  }

  ngOnDestroy(): void {
    this.mismatchService.destroy$.next();
    this.mismatchService.destroy$.complete();
  }

}
