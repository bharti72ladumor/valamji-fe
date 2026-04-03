import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { BreachQty, Item } from 'src/app/models/Item';
import { Level } from 'src/app/models/Level';
import { ItemDropdown } from 'src/app/shared/constants/interface';
import { UtilsService } from 'src/app/shared/services/utils.service';

@Component({
  selector: 'app-item-breach-qty',
  templateUrl: './item-breach-qty.component.html',
  styleUrls: ['./item-breach-qty.component.scss']
})
export class ItemBreachQtyComponent implements OnInit {

  @Input({ alias: 'itemForm', required: true }) itemForm: FormGroup;
  @Input({ alias: 'itemObj', required: true }) itemObj: Item;
  @Input({ alias: 'dropdown', required: true }) dropdown: ItemDropdown;
  @Input({ alias: 'breachQty', required: true }) breachQty: BreachQty;
  @Input({ alias: 'levelList', required: true }) levelList: Level[];

  constructor(public utilsService: UtilsService) { }

  ngOnInit(): void {
  }

}
