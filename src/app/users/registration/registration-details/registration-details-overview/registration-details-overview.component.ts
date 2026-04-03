import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { Registration } from 'src/app/models/Registration';
import { UtilsService } from 'src/app/shared/services/utils.service';

@Component({
  selector: 'app-registration-details-overview',
  templateUrl: './registration-details-overview.component.html',
  styleUrls: ['./registration-details-overview.component.css']
})
export class RegistrationDetailsOverviewComponent implements OnInit {

  @Input({alias: 'regObjDetail', required: true}) regObjDetail: Registration;
  @Output() changeActiveInactive: EventEmitter<any> = new EventEmitter<any>();

  constructor(public utilsService: UtilsService) { }

  ngOnInit() {
  }

  changeMainStatus(type: string) {
    this.changeActiveInactive.emit({type: type, index: null})
  }

  changeSAStatus(type: string, index: number) {
    this.changeActiveInactive.emit({type: type, index: index})
  }

  changeGSTStatus(type: string, index: number, childIndex: number) {
    this.changeActiveInactive.emit({type: type, index: index, childIndex: childIndex})
  }

}
