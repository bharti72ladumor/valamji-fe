import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { Item } from '@modal/Item';

@Component({
  selector: 'app-item-stock',
  templateUrl: './item-stock.component.html',
  styleUrls: ['./item-stock.component.scss']
})
export class ItemStockComponent implements OnInit, OnChanges {

  @Input({ alias: 'itemObj', required: true }) itemObj: Item;

  constructor() { }

  ngOnInit(): void {
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['itemObj'] && changes['itemObj'].currentValue) {
      if (this.itemObj.itemStock.length > 0) {
        this.itemObj.itemStock[0].isExpand = true;
      }
    }
  }

  onCollapse(index: number) {
    this.itemObj.itemStock[index].isExpand = !this.itemObj.itemStock[index].isExpand;
  }

}
