import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormArray, FormGroup } from '@angular/forms';
import { DiscountSetting } from 'src/app/models/Item';
import { UtilsService } from 'src/app/shared/services/utils.service';

@Component({
  selector: 'app-item-discount-setting',
  templateUrl: './item-discount-setting.component.html',
  styleUrls: ['./item-discount-setting.component.scss']
})
export class ItemDiscountSettingComponent implements OnInit {

  @Input({ alias: 'discountSettingFG', required: true }) discountSettingFG: FormGroup;
  @Input({ alias: 'discountSettingList', required: true }) discountSettingList: DiscountSetting[];

  @Output() addSetting: EventEmitter<any> = new EventEmitter<any>();
  @Output() openRemoveDiscountModal: EventEmitter<any> = new EventEmitter<any>();

  constructor(public utilsService: UtilsService) { }

  ngOnInit(): void {
  }

  get setting() {
    return (this.discountSettingFG.get('setting') as FormArray);
  }

  openRemoveModal(index: number) {
    this.openRemoveDiscountModal.emit(index)
  }
}
