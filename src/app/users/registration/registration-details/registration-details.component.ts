import { Component, OnInit } from '@angular/core';
import { RegistrationService } from '../registration.service';
import { debounceTime, distinctUntilChanged } from 'rxjs';
import { Registration } from 'src/app/models/Registration';
declare var window: any;

@Component({
  selector: 'app-registration-details',
  templateUrl: './registration-details.component.html',
  styleUrls: ['./registration-details.component.css']
})
export class RegistrationDetailsComponent extends RegistrationService implements OnInit {

  Option = [
    { id: 1, name: 'Active' },
    { id: 2, name: 'Active 2' },
    { id: 3, name: 'Active 3' },
  ];

  selectedOption: number = 1;

  ngOnInit() {

    this.deleteRegModalDetails = new window.bootstrap.Modal(
      document.getElementById('deleteRegModalDetails')
    );

    this.regId = Number(this.route.snapshot.paramMap.get('id'));
    this.activeFlagDetail = this.route.snapshot.paramMap.get('isActive') == 'true' ? true : false;
    if (this.regId) {
      this.getRegDetails(null, this.regId);
    }

    this.searchSubject.pipe(debounceTime(200), distinctUntilChanged()).subscribe((res: string) => {
      this.searchItem = null;
      this.searchItem = res;
      this.getRegDetails(this.selectedRegIndex, this.regId);
    }); 

    this.itemFilterSubject.subscribe((res: boolean) => {
      this.selectedItemStatus = null;
      this.selectedItemStatus = res;
      this.getRegDetails(this.selectedRegIndex, this.regId);
    });

  }

  trackByRegList(index: number, name: Registration): number {
    return name.id;
  }

}
