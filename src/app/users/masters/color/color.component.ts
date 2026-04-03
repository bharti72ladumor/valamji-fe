import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Deserialize, Serialize } from 'cerialize';
import { debounceTime, distinctUntilChanged, Subject } from 'rxjs';
import { Color } from 'src/app/models/Color';
import { activeInactiveStatus, COLOR_MASTER } from 'src/app/shared/constants/constant';
import { UtilsService } from 'src/app/shared/services/utils.service';
import { saveAs } from 'file-saver';
declare var window: any;

@Component({
  selector: 'app-color-master',
  templateUrl: './color.component.html',
  styleUrls: ['./color.component.css']
})
export class ColorComponent implements OnInit {

  activeInactiveStatus = activeInactiveStatus
  selectedDemo2: number = 1;
  
  colorModal: any;
  deleteColorModal: any;

  colorTH: any[] = []
  selectedIds: any[] = []
  colorList: Color[] = [];
  colorObj = new Color();
  activeFlag: boolean = true;
  colorGroup: FormGroup;
  flagForSelectAll: boolean = false;

  pageNo: number = 1;
  pageSize: string = '100';
  sortOrder: string;
  sortColumn: string;
  totalData: number;
  statusForModal: string = null;

  enumForSortOrder = this.utilsService.enumForSortOrder;
  searchSubject: Subject<string> = new Subject<string>();
  searchColor: string;
  blob: Blob;

  pagination: any;

  constructor(public utilsService: UtilsService, private fb: FormBuilder) { 
    this.colorTH = COLOR_MASTER
  }

  ngOnInit() {

    this.searchSubject.pipe(debounceTime(300), distinctUntilChanged()).subscribe((res: string) => {
      this.pageNo = 1;
      // this.pageSize = '100';
      this.searchColor = null;
      this.searchColor = res;
      this.getColorList();
    }); 
    this.colorFormGroup();
    this.getColorList();

    this.colorModal = new window.bootstrap.Modal(
      document.getElementById('colorModal')
    );

    this.deleteColorModal = new window.bootstrap.Modal(
      document.getElementById('deleteColorModal')
    );

    document.getElementById('colorModal').addEventListener('shown.bs.modal', () => {
      document.getElementById('f').focus();
    });
  }

  getColorList() {

    this.selectedIds = []
    this.flagForSelectAll = false;
    this.totalData = 0;

    const param = {
      pageNo: this.pageNo,
      pageSize: this.pageSize,
      sortOrder: this.sortOrder,
      sortColumn: this.sortColumn,
      searchText: this.searchColor,
      isActive: this.activeFlag
    }

    this.utilsService.postMethodAPI(false, this.utilsService.serverVariableService.COLOR_LISTING, param, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.colorList = Deserialize(response.content, Color);
        this.totalData = response.totalElements;
        this.pagination = response;
      } else {
        this.colorList = [];
      }
    })

  }

  colorFormGroup() {
    this.colorGroup = this.fb.group({
      name: ['', Validators.compose([Validators.required, Validators.pattern(this.utilsService.validationService.PATTERN_FOR_ALPHANUMERIC_WITH_SPECIAL_CHAR)])],
      chinese_name: ['', Validators.compose([Validators.required])],
      short_code: ['', Validators.compose([Validators.required, Validators.pattern(this.utilsService.validationService.PATTERN_NOT_ALLOW_SPACE)])],
      color: [null, Validators.compose([Validators.required])],
      status: [true, Validators.compose([Validators.required])]
    })
  }

  openAddEditModal(obj: Color, status: string) {
    this.colorObj = new Color();
    this.colorGroup.reset();
    this.statusForModal = status;

    if (this.statusForModal === 'Add') {
      setTimeout(() => {
        this.colorObj.colorCode = '#000000'
        this.colorObj.isActive = true;
      }, 100);
    }

    if (obj) {
      setTimeout(() => {
        this.colorObj = Serialize(obj);
      }, 100);
    }
    this.colorModal.show();
  }

  addPageSizeData(event) {
    this.pageNo = 1;
    this.pageSize = event;
    this.getColorList();
  }

  pageNumber(event) {
    this.pageNo = event
    this.getColorList();
  }

  trackBy(index: number, item: Color): number {
    return item.id;
  }

  onSaveColor() {

    if (this.colorGroup.invalid) {
      this.colorGroup.markAllAsTouched();
      return;
    }

    let param = this.utilsService.trimObjectValues(Serialize(this.colorObj));
    this.utilsService.postMethodAPI(true, this.utilsService.serverVariableService.SAVE_EDIT_DELETE, param, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.colorModal.hide();
        this.getColorList();
      }
    })

  }

  openDeleteColorModal(obj: Color) {
    this.colorObj = Serialize(obj)
    this.deleteColorModal.show();
  }

  deleteColor() {

    this.utilsService.deleteMethodAPI(true, this.utilsService.serverVariableService.SAVE_EDIT_DELETE + `?colorId=${this.colorObj.id}`, {}, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.deleteColorModal.hide();
        if(!this.pagination?.first && this.pagination?.last && this.pagination?.numberOfElements === 1) {
          this.pageNo = this.pageNo - 1
        }
        this.getColorList();
      }
    })
  }

  // Select Deselect 

  selectAll() {
    if (this.flagForSelectAll === true) {
      this.selectedIds = new Array<string>();
    }
    const obj = this.colorList.filter((val, index) => {
      if (this.flagForSelectAll === true) {
        val['isSelected'] = true;
        this.selectedIds.push(val.id);
      } else {
        val['isSelected'] = false;
        this.selectedIds.splice(index, 1);
      }
    });
    if (this.flagForSelectAll === false) {
      this.selectedIds = new Array<string>();
    }
  }

  selectUnselect(id: number, index, value) {

    const isSelected = this.selectedIds.includes(id);

    if (value && !isSelected) {

      this.selectedIds.push(id);

    } else if (!value && isSelected) {

      const assetIndex = this.selectedIds.indexOf(id);
      this.selectedIds.splice(assetIndex, 1);
    }
    this.flagForSelectAll = this.checkIfAllSelected();
  }

  checkIfAllSelected() {
    let flag = true;
    this.colorList.filter((val, index) => {
      if (val['isSelected'] === false) {
        flag = false;
        return;
      }
    });
    return flag;
  }

  // sorting 

  onSortTH(key) {

    if (this.utilsService.isEmptyObjectOrNullUndefined(this.colorList)) {
      return;
    }

    if (key === this.sortColumn) {
      if (this.sortOrder === this.enumForSortOrder.A) {
        this.sortOrder = this.enumForSortOrder.D;
      } else if (this.sortOrder === this.enumForSortOrder.D) {
        this.sortOrder = this.enumForSortOrder.A;
      }
    } else {
      this.sortOrder = this.enumForSortOrder.D;
    }

    this.sortColumn = key;
    this.getColorList();
  }

  // status 

  onChangeStatus(item: Color, value, index) {

    this.utilsService.putMethodAPI(true, this.utilsService.serverVariableService.COLOR_STATUS_CHANGE + `${item.id}/${value}`, {}, '', (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response.data)) {
        this.colorList[index].isActive = value
      } else {
        this.colorList[index].isActive = !value
      }
      if(!this.pagination?.first && this.pagination?.last && this.pagination?.numberOfElements === 1 && this.activeFlag) {
        this.pageNo = this.pageNo - 1
      }
      this.getColorList()
    }, true);
  }

  //Search
  onSearch(event: any) {
    this.searchSubject.next(event.target.value);
  }

  // active/inactive

  onChangeActive() {
    this.pageNo = 1;
    // this.pageSize = '100';
    this.getColorList();
  }

  // export 

  exportReport() {
    const param = {
      searchText: this.searchColor,
      isActive: this.activeFlag,
      ids: this.selectedIds ? this.selectedIds : [],
      sortOrder: this.sortOrder,
      sortColumn: this.sortColumn,
    }
    this.utilsService.exportReport(param, this.utilsService.serverVariableService.COLOR_EXPORT).subscribe((data: any) => {
      saveAs(new Blob([data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), 'Color Sheet');
    });
  }
}
