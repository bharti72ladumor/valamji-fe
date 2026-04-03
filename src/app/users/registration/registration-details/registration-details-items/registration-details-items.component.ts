import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { Registration } from 'src/app/models/Registration';
import { RegistrationAI } from 'src/app/models/RegistrationAssociateItem';
import { activeInactiveStatus } from 'src/app/shared/constants/constant';
import { UtilsService } from 'src/app/shared/services/utils.service';

@Component({
  selector: 'app-registration-details-items',
  templateUrl: './registration-details-items.component.html',
  styleUrls: ['./registration-details-items.component.css']
})
export class RegistrationDetailsItemsComponent implements OnInit {

  @Input({alias: 'regObjDetail', required: true}) regObjDetail: Registration;
  @Input({ alias: 'searchItem', required: true }) searchItem: string;
  @Input({ alias: 'selectedItemStatus', required: true }) selectedItemStatus: boolean;
  @Input({ alias: 'activeInactiveStatus', required: true }) activeInactiveStatus: any;

  @Output() onSearchItem: EventEmitter<string> = new EventEmitter<string>();
  @Output() onChangeItemStatus: EventEmitter<any> = new EventEmitter<any>();

  constructor(public utilsService: UtilsService) { }

  ngOnInit() {
  }

  onSearch($event: any) {
    this.onSearchItem.emit($event);
  }

  onChangeStatus($event) {
    this.onChangeItemStatus.emit($event)
  }

  onChangeStatusIndividualItem(item: RegistrationAI, value, index) {
    this.utilsService.putMethodAPI(true, this.utilsService.serverVariableService.REG_ITEM_STATUS_CHANGE + `/${item.id}/${value} `, {}, '', (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response.data)) {
        this.regObjDetail.associatedItems[index].isActive = value
      } else {
        this.regObjDetail.associatedItems[index].isActive = !value
      }
      this.onChangeItemStatus.emit();
    }, true);
  }

  getLevels(i: number): string[] {
    return this.regObjDetail.associatedItems[i]?.breachAlert?.map(v => `${v?.levelName} : ${v?.breachQty !== undefined && v?.breachQty !== null ? v?.breachQty : '-'}`);
  }

  trackBy(index: number, name: RegistrationAI): number {
    return name.id;
  }
}
