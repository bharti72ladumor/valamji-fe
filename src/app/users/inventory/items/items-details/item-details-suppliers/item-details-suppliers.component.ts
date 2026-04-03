import { Component, OnInit, AfterViewInit, OnDestroy, Input, Output, EventEmitter } from '@angular/core';
import { Item } from 'src/app/models/Item';
import { Registration } from 'src/app/models/Registration';
import { UtilsService } from 'src/app/shared/services/utils.service';

@Component({
  selector: 'app-item-details-suppliers',
  templateUrl: './item-details-suppliers.component.html',
  styleUrls: ['./item-details-suppliers.component.scss']
})
export class ItemDetailsSuppliersComponent implements OnInit, AfterViewInit, OnDestroy {

  @Input({alias: 'itemObjDetail', required: true}) itemObjDetail: Item;
  @Input({alias: 'searchDetailSupplier', required: true}) searchDetailSupplier: string; 
  @Input({alias: 'supplierFilterFlag', required: true}) supplierFilterFlag: boolean;
  @Input({alias: 'activeInactiveStatus', required: true}) activeInactiveStatus: any;

  @Input({alias: 'itemId', required: true}) itemId: number;
  @Input({alias: 'selectedItemIndex', required: true}) selectedItemIndex: number;

  @Output() onSearchSupplier: EventEmitter<any> = new EventEmitter<any>();
  @Output() getItemDetails: EventEmitter<any> = new EventEmitter<any>();
  @Output() onChangeSupplierActive: EventEmitter<any> = new EventEmitter<any>();

  constructor(public utilsService: UtilsService) { }

  ngOnInit(): void {
  }


  ngAfterViewInit(): void {
    const dropdownButton = document.getElementById('tbl-attachments-dropdown');
    if (dropdownButton) {
      const dropdown = dropdownButton.closest('.dropdown');
      const closeButtons = dropdown?.querySelectorAll('.column-filter-dropdown-close');

      closeButtons?.forEach(button => {
        const listener = () => {
          dropdownButton.setAttribute('aria-expanded', 'false');
          dropdown?.querySelector('.dropdown-menu')?.classList.remove('show');
        };

        button.addEventListener('click', listener);

        // Store listener for cleanup
        // this.closeDropdownListeners.push(() => button.removeEventListener('click', listener));
      });
    }
  }

  ngOnDestroy(): void {
    // Cleanup event listeners
    // this.closeDropdownListeners.forEach(removeListener => removeListener());
  }

  //
  onSearch(event) {
    this.onSearchSupplier.emit(event);
  }
  
  onChangeActive($event) {
    this.onChangeSupplierActive.emit($event)
  }

  trackBy(index: number, name: Registration): number {
    return name.id;
  }
}
