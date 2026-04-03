import { Component, OnInit } from '@angular/core';
import { RegistrationService } from '../registration.service';
import { debounceTime, distinctUntilChanged } from 'rxjs';
declare var window: any;

@Component({
  selector: 'app-registration-list',
  templateUrl: './registration-list.component.html',
  styleUrls: ['./registration-list.component.css']
})
export class RegistrationListComponent extends RegistrationService implements OnInit {

  ngOnInit() {

    this.paginationRequest.searchSubject.pipe(debounceTime(300), distinctUntilChanged()).subscribe((res: string) => {
      this.paginationRequest.pageNo = 1;
      this.paginationRequest.name = null;
      this.paginationRequest.name = res;
      this.getAllReg();
    });

    this.getAllReg();
    this.getPaginationReqData();

    this.deleteRegModal = new window.bootstrap.Modal(
      document.getElementById('deleteRegModal')
    );

    this.deleteRegModalDocs = new window.bootstrap.Modal(
      document.getElementById('deleteRegModalDocs')
    );
  }

}
