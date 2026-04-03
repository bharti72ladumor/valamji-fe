import { Component, OnInit } from '@angular/core';
import { AbstractControl, FormArray, FormBuilder, FormGroup, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { Deserialize } from 'cerialize';
import { GRNStart } from 'src/app/models/GRNStart';
import { POImportItem } from 'src/app/models/POImportItem';
import { EnumForGRNOptions } from 'src/app/shared/enums/EnumForGRNOptions.enum';
import { UtilsService } from 'src/app/shared/services/utils.service';
declare var window: any;

@Component({
  selector: 'app-po-import-grn-start',
  templateUrl: './po-import-grn-start.component.html',
  styleUrls: ['./po-import-grn-start.component.scss']
})
export class PoImportGrnStartComponent implements OnInit {

  tempoId: number;
  enumForOption = EnumForGRNOptions;
  selectedOption: string;

  searchText: string;
  headerGRN = new GRNStart();
  manualEntryListDropdown: POImportItem[] = []
  associatedItems: POImportItem[] = []
  branchHeaderList: any[] = [];

  manualEntryForm: FormGroup;

  manualGRNEntry: any;

  constructor(public utilsService: UtilsService, private fb: FormBuilder, private route: ActivatedRoute) {
    this.tempoId = Number(this.route.snapshot.paramMap.get('id'));
  }

  ngOnInit(): void {
    this.startGRN(false).then(() => {
      this.startGRN(true)
    });

    this.manualGRNEntry = new window.bootstrap.Modal(
      document.getElementById('manualGRNEntry')
    );

    this.manualEntryGroup();
  }

  onChangeOption = (value: string) => {
    if (this.selectedOption == value) return;

    this.selectedOption = value;
  }

  startGRN = (isGRN: boolean) => {
    return new Promise<void>((resolve, reject) => {
      try {
        let param = null

        if (!isGRN) {
          param = { tempoId: this.tempoId }
        } else {
          param = { 
            grnId: this.headerGRN.grnId,
            searchText: this.searchText ? this.searchText : null,
          }
        }

        this.utilsService.postMethodAPI(false, this.utilsService.serverVariableService.PO_START_GRN, param, (response) => {
          if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
            this.headerGRN = Deserialize(response, GRNStart);
            this.branchHeaderList = this.headerGRN.allBranches;
            if(response?.grnItems) {
              this.headerGRN.grnItems.forEach(a => Deserialize(a, POImportItem))
            }

            if (this.headerGRN?.grnItems) {
              this.branchHeaderList.forEach(v => {
                this.headerGRN.grnItems.forEach(a => {
                  if (a.branchCartonMapping) {
                    const branch = a.branchCartonMapping.find(item => item.branchID === v.id);
                    if (branch) {
                      v.transferQty = branch.transferQty;
                    }
                  }
                });
              });
            }
            resolve()
          }
        })
      } catch (error) {
        reject(error)
      }
    })
  }

  onSearch = () => {
    this.startGRN(true)
  }

  getRequiredData = () => {

    this.items.clear();
    this.manualEntryForm.reset();
    this.manualEntryListDropdown = []
    this.associatedItems = []

    this.utilsService.getMethodAPI(false, this.utilsService.serverVariableService.PO_GRN_REQ_DATA, null, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.manualEntryListDropdown = Deserialize(response.releasedItem, POImportItem);
        this.manualEntryListDropdown = this.manualEntryListDropdown.map(a => {
          a.pendingField = a.loadedQty
          return a;
        })
      }
    })

  }

  trackBy(index: number, name: POImportItem): number {
    return name.id;
  }

  openAddManualGRN = () => {
    this.getRequiredData();
    this.manualGRNEntry.show()
  }

  // FORM

  customSearchFn(term: string, item: POImportItem) {
    term = term.toLocaleLowerCase();
    return item.marka.toLocaleLowerCase().indexOf(term) > -1 ||
      item.displayName.toLocaleLowerCase().indexOf(term) > -1 ||
      (item.marka + " - " + item.displayName).toLocaleLowerCase().indexOf(term) > -1;
  }

  manualEntryGroup = () => {
    this.manualEntryForm = this.fb.group({
      item: this.fb.array([])
    });
  }

  get items() {
    return (this.manualEntryForm.get('item') as FormArray);
  }

  addItem = () => {
    const itemGroup = this.fb.group({
      itemId: [null, Validators.compose([Validators.required])],
      grnReceivedQty: [null, Validators.compose([Validators.required, Validators.pattern(this.utilsService.validationService.ONLY_GREATER_THAN_ZERO)])]
    });

    this.items.push(itemGroup);
    const obj = new POImportItem()
    this.associatedItems.push(obj)
  }

  removeAssociatedItem = (index: number) => {
    this.items.removeAt(index);
    this.associatedItems.splice(index, 1);
  }

  // Select Item
  onChangeItem = (index: number) => {
    const obj = this.manualEntryListDropdown.find(a => a.itemId == this.associatedItems[index].itemId);
    if (obj) {
      this.associatedItems[index].loadedQty = obj.loadedQty;
      this.associatedItems[index].pendingField = obj.pendingField;
      this.associatedItems[index].id = obj.id;
      this.associatedItems[index].marka = obj.marka;
      this.associatedItems[index].itemId = obj.itemId;
    } else {
      this.associatedItems[index].loadedQty = null
      this.associatedItems[index].pendingField = null
      this.associatedItems[index].marka = null
      this.associatedItems[index].id = null
      this.associatedItems[index].grnReceivedQty = null
    }
  }

  onSaveManualEntry = () => {

    if (this.manualEntryForm.invalid) {
      this.manualEntryForm.markAllAsTouched();
      return;
    }

    if (this.associatedItems.some(a => Number(a.grnReceivedQty) > Number(a.loadedQty))) {
      return; 
    }

    if (!this.utilsService.isEverythingUnique(this.associatedItems, 'id')) {
      this.utilsService.toasterService.error('Items should be unique.', '', {
        positionClass: 'toast-top-right',
        closeButton: true,
        timeOut: 10000
      });
      return;
    }
    
    const param = {
      grnId: this.headerGRN.grnId,
      poImportItemList: this.associatedItems.map(a => {
        const item = {
          id: a.id,
          marka: a.marka,
          loadedQty: a.loadedQty,
          grnReceivedQty: a.grnReceivedQty
        }
        return item
      })
    }

    this.utilsService.postMethodAPI(true, this.utilsService.serverVariableService.PO_GRN_MANUAL_SAVE, param, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.manualGRNEntry.hide();
        this.startGRN(true)
      }
    })

  }

  onChangePending = (i: number) => {
    let value = this.items.at(i).get('grnReceivedQty').value;
    this.associatedItems[i].pendingField = Math.max(0, this.associatedItems[i].loadedQty - value);
  }
}
