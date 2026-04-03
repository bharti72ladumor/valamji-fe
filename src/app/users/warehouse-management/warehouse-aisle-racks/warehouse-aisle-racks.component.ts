import { CdkDragDrop, moveItemInArray } from '@angular/cdk/drag-drop';
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { Aisle } from 'src/app/models/Aisle';
import { Racks } from 'src/app/models/Racks';
import { activeInactiveStatus } from 'src/app/shared/constants/constant';
import { UtilsService } from 'src/app/shared/services/utils.service';

@Component({
  selector: 'app-warehouse-aisle-racks',
  templateUrl: './warehouse-aisle-racks.component.html',
  styleUrls: ['./warehouse-aisle-racks.component.css']
})
export class WarehouseAisleRacksComponent implements OnInit {

  @Input({ alias: 'aiscleList', required: true }) aiscleList: Aisle[];
  @Input({ alias: 'isExpandedIDs', required: true }) isExpandedIDs: any[];
  @Input({ alias: 'itemDropdown', required: true }) itemDropdown: any[];
  @Input({ alias: 'selectedItem', required: true }) selectedItem: number[];
  @Input({ alias: 'aisleStatus', required: true }) aisleStatus: boolean;
  @Input({ alias: 'warehouseId', required: true }) warehouseId: number;
  @Input({ alias: 'aisleRackName', required: true }) aisleRackName: string;
  @Input({ alias: 'flagForExpandAllRacks', required: true }) flagForExpandAllRacks: boolean;

  @Output() getAllWarehouseDetails: EventEmitter<any> = new EventEmitter<any>();
  @Output() onSearchAR: EventEmitter<string> = new EventEmitter<string>();

  @Output() openDeleteRackModal: EventEmitter<any> = new EventEmitter<any>();
  @Output() openDeleteAisleModal: EventEmitter<any> = new EventEmitter<any>();
  @Output() redirectFromDetails: EventEmitter<any> = new EventEmitter<any>();

  @Output() getAisleQR: EventEmitter<any> = new EventEmitter<any>();
  @Output() getRackQR: EventEmitter<any> = new EventEmitter<any>();

  activeInactiveStatus = activeInactiveStatus;

  constructor(public utilsService: UtilsService) { }

  ngOnInit() {
  }

  // Expand collapse
  onCollapse(index: number) {
    this.aiscleList[index].isExpand = !this.aiscleList[index].isExpand;

    if (this.checkIfAllExpand() === true) {
      this.flagForExpandAllRacks = true;
    } else {
      this.flagForExpandAllRacks = false;
    }

    //collapse
    this.aiscleList.forEach(p => {
      if (p.isExpand) {
        if (!this.isExpandedIDs.includes(p.id)) {
          this.isExpandedIDs.push(p.id);
        }
      } else {
        const index = this.isExpandedIDs?.indexOf(p.id);
        if (index !== -1) {
          this.isExpandedIDs.splice(index, 1);
        }
      }
    });
  }

  checkIfAllExpand() {
    let flag = true;
    this.aiscleList.filter((val, index) => {
      if (val['isExpand'] === false) {
        flag = false;
        return;
      }
    });
    return flag;
  }

  onExpandAll() {
    if (this.flagForExpandAllRacks) {
      this.flagForExpandAllRacks = false;
      this.aiscleList.filter((val) => { val['isExpand'] = false; })
    } else {
      this.flagForExpandAllRacks = true;
      this.aiscleList.filter((val) => { val['isExpand'] = true; })
    }

    //collapse
    this.aiscleList.forEach(p => {
      if (p.isExpand) {
        if (!this.isExpandedIDs.includes(p.id)) {
          this.isExpandedIDs.push(p.id);
        }
      } else {
        const index = this.isExpandedIDs.indexOf(p.id);
        if (index !== -1) {
          this.isExpandedIDs.splice(index, 1);
        }
      }
    });

  }

  //drag drop
  drop(event: CdkDragDrop<any>) {

    this.aiscleList[event.previousContainer.data.index] = event.container.data.item;
    this.aiscleList[event.container.data.index] = event.previousContainer.data.item;
    moveItemInArray(this.aiscleList, event.previousIndex, event.currentIndex);

    let seqArr = this.aiscleList.map((v, i) => ({
      id: v.id,
      sortOrder: i + 1
    }));
    const param = {
      aisles: seqArr
    }

    this.utilsService.postMethodAPI(false, this.utilsService.serverVariableService.AISLE_SORT_ORDER, param, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.getAllWarehouseDetails.emit();
      }
    })
  }
  
  dropRack(event: CdkDragDrop<any>, index: number) {

    this.aiscleList[index].racks[event.previousContainer.data.index] = event.container.data.item;
    this.aiscleList[index].racks[event.container.data.index] = event.previousContainer.data.item;
    moveItemInArray(this.aiscleList[index].racks, event.previousIndex, event.currentIndex);

    let seqArr = this.aiscleList[index].racks.map((v, i) => ({
      id: v.id,
      sortOrder: i + 1
    }));
    const param = {
      racks: seqArr
    }

    this.utilsService.postMethodAPI(false, this.utilsService.serverVariableService.RACKS_SORT_ORDER, param, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.getAllWarehouseDetails.emit();
      }
    })
  }

  onChangeActive() {
    this.getAllWarehouseDetails.emit();
  }

  //Search
  onSearch(event) {
    this.onSearchAR.emit(event)
  }

  openAisleDelete(item: Aisle) {
    this.openDeleteAisleModal.emit(item)
  }

  openRackDelete(item: Racks) {
    this.openDeleteRackModal.emit(item)
  }
  
  //item filter
  onChangeItem() {
    this.getAllWarehouseDetails.emit();
  }

  //Print QR

  onPrintAisle(obj: Aisle) {
    this.getAisleQR.emit(obj);
  }

  onPrintRack(obj: Racks) {
    this.getRackQR.emit(obj);
  }
}
