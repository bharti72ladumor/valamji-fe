import { Component, OnDestroy, OnInit } from '@angular/core';
import { ItemsService } from '../items.service';
import { debounceTime, distinctUntilChanged, Subscription } from 'rxjs';
import { Item } from 'src/app/models/Item';
import dayjs from 'dayjs';
declare var window: any;

@Component({
  selector: 'app-items-details',
  templateUrl: './items-details.component.html',
  styleUrls: ['./items-details.component.scss']
})
export class ItemsDetailsComponent extends ItemsService implements OnInit, OnDestroy {

  ngOnInit(): void {

    this.dateSub = new Subscription();

    this.deleteItemModalDetails = new window.bootstrap.Modal(
      document.getElementById('deleteItemModalDetails')
    );

    this.markaDetailsStock = new window.bootstrap.Modal(
      document.getElementById('markaDetailsStock')
    );

    //
    this.itemId = Number(this.route.snapshot.paramMap.get('id'));

    if (this.itemId) {
      this.getListFlag = false;
      this.getItemDetails(null, this.itemId);
    }

    this.searchDSubject.pipe(debounceTime(200), distinctUntilChanged()).subscribe((res: string) => {
      this.searchDetail = null;
      this.searchDetail = res;
      this.getListFlag = false;
      this.getItemDetails(this.selectedItemIndex, this.itemId);
    });

    this.searchSSubject.pipe(debounceTime(200), distinctUntilChanged()).subscribe((res: string) => {
      this.searchDetailSupplier = null;
      this.searchDetailSupplier = res;
      this.getItemDetails(this.selectedItemIndex, this.itemId);
    });

    this.supplierFilterSubject.subscribe((res: boolean) => {
      this.supplierFilter = null;
      this.supplierFilter = res;
      this.getItemDetails(this.selectedItemIndex, this.itemId);
    });

    this.dateSub = this.searchReqPurchaseHistory.dateRangeControl.valueChanges.subscribe(a => {
      switch (this.selectedTab) {
        case this.enumForTab.PURCHASE_HISTORY:
          if (a['start'] && a['end']) {
            this.searchReqPurchaseHistory.fromDate = dayjs(a['start']).format('YYYY-MM-DD');
            this.searchReqPurchaseHistory.toDate = dayjs(a['end']).format('YYYY-MM-DD');
            this.getItemDetails(this.selectedItemIndex, this.itemId);
          }
          break;
        default:
          break;
      }
    })
  }

  ngOnDestroy(): void {
    this.dateSub.unsubscribe();
  }

  trackByItemList(index: number, item: Item): number {
    return item.id;
  }
}
