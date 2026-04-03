import { Component, computed, effect, inject, input, model, OnInit, output, signal } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { FormControlsOf } from '@libs';
import { SBTItemSave } from '@modal/SBTTransfer';
import { SWTItemSave, SWTMarkaData } from '@modal/StockWarehouseTransfer';
import { UtilsService } from '@service/utils.service';

interface InputData {
  index: number;
  warehouseData: { warehouseId: number, warehouseName: string, markaData: SWTMarkaData[] }[];
}

@Component({
  selector: 'app-sbt-marka-modal',
  templateUrl: './sbt-marka-modal.component.html',
  styleUrls: ['./sbt-marka-modal.component.css']
})
export class SbtMarkaModalComponent implements OnInit {

  dragPosition = {x: 0, y: 0};
  utilsService = inject(UtilsService);

  openMarkaModal = output<void>();
  onSaveMarkaQty = output<void>();

  isLoose = input.required<boolean>();
  inputData = input.required<InputData>();
  itemIndex = input.required<number>();
  selectedWarehouseIndex = model.required<number>();
  items = input<FormGroup<FormControlsOf<SWTItemSave | SBTItemSave>>>();
  isPageView = input<boolean>(false);
  isMarkaSelectionAlwaysEnabled = input<boolean>(false);
  marka = input<any[]>([]);

  data = signal<{ markaData: SWTMarkaData[] }>({ markaData: [] });
  warehouseList = input.required<any>();

  constructor() {
    // Updates data signal based on selected warehouse
    effect(() => {
      const inputDataValue = this.inputData();
      const selectedIndex = this.selectedWarehouseIndex() || 0;

      if (inputDataValue?.warehouseData && inputDataValue.warehouseData[selectedIndex]) {
        this.data.set({ markaData: inputDataValue.warehouseData[selectedIndex].markaData });
      } else {
        this.data.set({ markaData: [] });
      }
    }, { allowSignalWrites: true });
  }

  totalCartonFieldSum = computed(() => (this.data()?.markaData || []).reduce((acc, d) =>
    acc + d.locations.reduce((sum, loc) => sum + (loc.cartonField || 0), 0), 0
  )
  );

  totalLooseFieldSum = computed(() => (this.data()?.markaData || []).reduce((acc, d) =>
    acc + d.locations.reduce((sum, loc) => sum + (loc.looseField || 0), 0), 0
  )
  );

  totalQtyAll = computed(() => (this.data()?.markaData || []).reduce((acc, d) =>
    acc + (d.totalCartonQty || 0) * (d.locations[0]?.piecesPerCarton || 0), 0
  )
  );

  ngOnInit(): void {}

  onChangeCartonLoose = (event: any, markaIndex: number, locationIndex: number) => {
    const value = Number(event) || null;
    const location = this.data().markaData[markaIndex].locations[locationIndex];

    if (this.isLoose()) {
      location.looseField = value;
    } else {
      location.cartonField = value;
    }

    this.data.set({ ...this.data() });
  }

  checkIfInvalid = (value: number, markaIndex: number, locationIndex: number): boolean => {
    if (this.isLoose()) {
      const location = this.data().markaData[markaIndex].locations[locationIndex];
      return value > location.looseQty;
    } else {
      const location = this.data().markaData[markaIndex].locations[locationIndex];
      return value > location.cartonQty;
    }
  }

  disableIfInvalid = computed(() => {
    const key = this.isLoose() ? 'looseField' : 'cartonField';
    const allWarehouseData = this.inputData()?.warehouseData || [];
    const currentData = this.data();
    let foundValidData = false;

    allWarehouseData.forEach((warehouse, wIndex) => {
      const markaData = warehouse.markaData || [];

      markaData.forEach((marka, mIndex) => {
        marka.locations.forEach((loc, lIndex) => {
          const userValue = loc[key];
          const available = this.isLoose() ? loc.looseQty : loc.cartonQty;

          if (userValue !== null && userValue !== undefined && userValue > 0) {
            if (userValue <= available) {
              foundValidData = true;
            }
          }
        });
      });
    });
    return !foundValidData;
  });

  onClear = () => {
    const selectedIndex = this.selectedWarehouseIndex() || 0;
    const currentWarehouseData = this.inputData()?.warehouseData[selectedIndex];

    if (!currentWarehouseData) return;

    const existingList = (this.items().get('assoItemQtyReqList').value || []) as any[];

    const filteredList = existingList.filter(
      (item: any) => item.warehouseId !== currentWarehouseData.warehouseId
    );

    const totalQty = filteredList.reduce((acc: number, item: any) => acc + (item.qty || 0), 0);
    const allMarkas = filteredList.length > 0
      ? [...new Set(filteredList.map((item: any) => item.marka))].join(',')
      : null;
    const markaStringSingle = allMarkas ? allMarkas.split(',').length === 1 : false;
    const reqPcsPerCarton = markaStringSingle
      ? filteredList.find((item: any) => item.piecesPerCarton)?.piecesPerCarton || null
      : null;

    this.items().patchValue({
      marka: allMarkas,
      isMarkaSelected: filteredList.length > 0,
      reqQty: totalQty || null,
      reqPcsPerCarton,
      assoItemQtyReqList: filteredList,
      reqTotalPcs: totalQty || null,
    });

    this.data().markaData.forEach(v => {
      v.locations.forEach(loc => {
        loc.cartonField = null;
        loc.looseField = null;
      })
    });
    this.data.set({ ...this.data() });
  }


  checkIfAnyMarka(): boolean {
    if (this.isMarkaSelectionAlwaysEnabled()) {
      return true;
    }
    return !this.utilsService.isEmptyObjectOrNullUndefined(this.marka())
  }

  changeBranchTab(itemIndex: number, modalIndex: number, isFromMarka: boolean) {
    this.selectedWarehouseIndex.set(modalIndex);
  }
}