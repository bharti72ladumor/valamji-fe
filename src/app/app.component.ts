import { ChangeDetectorRef, Component } from '@angular/core';
import { UtilsService } from '@service/utils.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent {
  title = 'valamji-frontend';

  ngAfterContentChecked() { this.cd.detectChanges() }

  constructor(public utilsService: UtilsService, public cd: ChangeDetectorRef) {}

  ngOnInit(): void {
    // fix for Warning: "Blocked aria-hidden on an element because its descendant retained focus" in Angular modal
    document.addEventListener("DOMContentLoaded", function () {
      document.addEventListener('hide.bs.modal', function (event) {
          if (document?.activeElement) {
            (document?.activeElement as any).blur();
          }
      });
  });
  }
}

