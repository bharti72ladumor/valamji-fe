import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormArray, FormGroup } from '@angular/forms';
import { PackingInfo } from 'src/app/models/Item';
import { ItemDropdown } from 'src/app/shared/constants/interface';
import { UtilsService } from 'src/app/shared/services/utils.service';

@Component({
  selector: 'app-item-packing-info',
  templateUrl: './item-packing-info.component.html',
  styleUrls: ['./item-packing-info.component.scss']
})
export class ItemPackingInfoComponent implements OnInit {

  @Input({ alias: 'packetInfoFG', required: true }) packetInfoFG: FormGroup;
  @Input({ alias: 'packingInfoList', required: true }) packingInfoList: PackingInfo[];
  @Input({ alias: 'dropdown', required: true }) dropdown: ItemDropdown;

  @Output() addPacketInfo: EventEmitter<any> = new EventEmitter<any>();
  @Output() openRemovePIModal: EventEmitter<any> = new EventEmitter<any>();

  constructor(public utilsService: UtilsService) { }

  ngOnInit(): void {
  }

  get packetInfo() {
    return (this.packetInfoFG.get('packetInfo') as FormArray);
  }

  openRemoveModal(index: number) {
    this.openRemovePIModal.emit(index)
  }

}
