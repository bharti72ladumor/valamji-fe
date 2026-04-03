import { Component, OnDestroy, OnInit } from '@angular/core';
import { AveragePriceService } from './average-price.service';
import { map, mergeMap, Observable, of, Subject, takeUntil, tap } from 'rxjs';
import { AveragePrice } from '@modal/AveragePrice';
declare var window: any;

@Component({
  selector: 'app-average-price',
  templateUrl: './average-price.component.html',
  styleUrls: ['./average-price.component.css']
})
export class AveragePriceComponent extends AveragePriceService implements OnInit, OnDestroy {

  private destroy$ = new Subject<void>();

  ngOnInit() {
    this.getContainerData();

    this.approveAvgPriceModal = new window.bootstrap.Modal(
      document.getElementById('approveAvgPriceModal')
    );

    this.rollBackAvgPriceModal = new window.bootstrap.Modal(
      document.getElementById('rollBackAvgPriceModal')
    );
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  // Container dropdown API, select default 0 index if no containerId is selected
  getContainerData = () => {
    this.averagePriceList.set([]);
    this.containerList.set([]);
    this.getContainersList().pipe(
      tap((response) => {
        if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
          this.containerList.set(response.container);
          let containerId = this.paginationRequest().containerId;
          if (containerId) {
            this.paginationRequest.update(prev => ({ ...prev, containerId }));
          } else {
            containerId = response.container?.[0]?.id ?? null;
            this.paginationRequest.update(prev => ({ ...prev, containerId }));
          }
        }
      }),
      map((c) => c.container),
      mergeMap(() => this.paginationRequest().containerId ? this.getAPListing() : of(null))
    ).subscribe();
  }

  // API calling for average price listing
  getAPListing = (): Observable<AveragePrice[]> => {
    return this.getAveragePriceListing().pipe(
      tap((response) => {
        if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
          this.averagePriceList.set(response);
        } else {
          this.averagePriceList.set([]);
        }
      }),
      takeUntil(this.destroy$)
    )
  }

  onChangeFilter = (field: 'search' | 'avgPriceFrom' | 'avgPriceTo' | 'containerId', event: any) => {
    switch (field) {
      case 'avgPriceFrom':
        const from = (event.target as HTMLInputElement).value.replace(/^\./, '');
        this.paginationRequest.update(prev => ({ ...prev, avgPriceFrom: +from > 0 ? +from : null }));
        break;
      case 'avgPriceTo':
        const to = (event.target as HTMLInputElement).value.replace(/^\./, '');
        this.paginationRequest.update(prev => ({ ...prev, avgPriceTo: +to > 0 ? +to : null })); 
        break;
      case 'containerId':
        this.paginationRequest.update(prev => ({ ...prev, containerId: +event.id })); 
        break;
      case 'search':
        this.paginationRequest.update(prev => ({ ...prev, searchByItemName: event.target.value })); 
        break;
    }
    this.onRefresh();
  }

  onRefresh = () => {
    if(!this.paginationRequest().containerId) {
      return;
    }
    this.getAPListing().subscribe();
  }

  /// Select Deselect 
  selectAll = ($event: any) => {
    this.selectedIds = [];
    this.paginationRequest.update(prev => ({ ...prev, flagForSelectAll: $event }));

    if (this.paginationRequest().flagForSelectAll) {
      this.averagePriceList.update((list: AveragePrice[]) => list.map(val => {
        val.isSelected = true;
        this.selectedIds.push(val.associatedItemId);
        return val;
      }));
    } else {
      this.averagePriceList.update((list: AveragePrice[]) => list.map(val => {
        val.isSelected = false;
        this.selectedIds.splice(this.selectedIds.indexOf(val.associatedItemId), 1);
        return val;
      }));
    }
  }

  selectUnselect = (id: number, value: any) => {
    this.averagePriceList.update((list: AveragePrice[]) => {
      return list.map(item => {
        if (item.associatedItemId === id) {
          item.isSelected = value;
        }
        return item;
      });
    });

    const isSelected = this.selectedIds.includes(id);
    if (value && !isSelected) {
      this.selectedIds.push(id);
    } else if (!value && isSelected) {
      const assetIndex = this.selectedIds.indexOf(id);
      this.selectedIds.splice(assetIndex, 1);
    }

    this.paginationRequest.update(prev => ({ ...prev, flagForSelectAll: this.checkIfAllSelected() }));
  }

  checkIfAllSelected = (): boolean => { 
    return this.averagePriceList().length > 0 && this.averagePriceList().every((val: AveragePrice) => val.isSelected);
  }

  // Approve Modal
  onApproveModalOpen = () => {
    this.approveAvgPriceModal.show();
  }
  
  // RollBack
  onOpenRollBackModal = () => {
    this.rollBackAvgPriceModal.show();
  }

  onSaveSpStaffApprove = (stage: 'save' | 'approve' | 'rollback') => {
    this.saveAveragePriceList(stage).pipe(
      tap((res) => {
        if (!this.utilsService.isEmptyObjectOrNullUndefined(res)) {
          this.onRefresh();
          if (stage === 'approve') {
            this.approveAvgPriceModal.hide();
          }
          if (stage === 'rollback') {
            this.rollBackAvgPriceModal.hide();
          }
        }
      }),
      takeUntil(this.destroy$)).subscribe();
  }
}
