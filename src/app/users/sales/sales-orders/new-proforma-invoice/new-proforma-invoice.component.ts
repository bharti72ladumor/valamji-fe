import { Component, OnInit, AfterViewInit, OnDestroy } from '@angular/core';

@Component({
  selector: 'app-new-proforma-invoice',
  templateUrl: './new-proforma-invoice.component.html',
  styleUrls: ['./new-proforma-invoice.component.scss']
})
export class NewProformaInvoiceComponent implements OnInit, AfterViewInit, OnDestroy {

  Option = [
    { id: 1, name: 'Active' },
    { id: 2, name: 'Active 2' },
    { id: 3, name: 'Active 3' },
  ];

  demo = [
    { id: 1, name: 'Option 1' },
    { id: 2, name: 'Option 2' },
    { id: 3, name: 'Option 3' },
  ];

  demo2 = [
    { id: 1, name: 'Export' },
    { id: 2, name: 'Another action' },
    { id: 3, name: 'Something' },
  ];


  ItemGroup = [
    { id: 1, name: 'ItemGroup' },
    { id: 2, name: 'ItemGroup 2' },
    { id: 3, name: 'ItemGroup 3' },
  ];

  Active = [
    { id: 1, name: 'Active' },
    { id: 2, name: 'Active 2' },
    { id: 3, name: 'Active 3' },
  ];

  Export = [
    { id: 1, name: 'Export' },
    { id: 2, name: 'Export 2' },
    { id: 3, name: 'Export 3' },
  ];


  pagination = [
    { id: 1, name: '1' },
    { id: 2, name: '2' },
    { id: 3, name: '3' },
    { id: 3, name: '4' },
    { id: 3, name: '5' },
  ];

  selectedOption: number = 1;
  selectedDemo1: number = 1;
  selectedDemo2: number = 1;
  selectedPagination: number = 1;

  selectedItemGroup: number = 1;
  selectedActive: number = 1;
  selectedExport: number = 1;

  isExpanded: boolean = true;

  toggleExpand(): void {
    this.isExpanded = !this.isExpanded;
  }

  constructor() { }

  ngOnInit(): void {
  }


  ngAfterViewInit(): void {
    const dropdownButtons = document.querySelectorAll('#tbl-loose-dropdown, #tbl-transport-dropdown');

    dropdownButtons.forEach(dropdownButton => {
      const dropdown = dropdownButton.closest('.dropdown');
      const closeButtons = dropdown?.querySelectorAll('.column-filter-dropdown-close');

      closeButtons?.forEach(button => {
        const listener = () => {
          dropdownButton.setAttribute('aria-expanded', 'false');
          dropdown?.querySelector('.dropdown-menu')?.classList.remove('show');
        };

        button.addEventListener('click', listener);

        // If cleanup is necessary, store the listener for later removal
        // Example: this.closeDropdownListeners.push(() => button.removeEventListener('click', listener));
      });
    });
  }

  ngOnDestroy(): void {
    // Cleanup event listeners
    // this.closeDropdownListeners.forEach(removeListener => removeListener());
  }

}
