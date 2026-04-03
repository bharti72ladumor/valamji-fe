import { Component, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Deserialize, Serialize } from 'cerialize';
import { debounceTime, distinctUntilChanged, Subject } from 'rxjs';
import { Checklist, ChecklistChild, QcChecklist } from 'src/app/models/QcChecklist';
import { activeInactiveStatus, QC_MASTER } from 'src/app/shared/constants/constant';
import { UtilsService } from 'src/app/shared/services/utils.service';
import { saveAs } from 'file-saver';
import { CdkDragDrop, moveItemInArray } from '@angular/cdk/drag-drop';
import { EnumForQCTab } from 'src/app/shared/enums/EnumForQCTab';
import { EnumForFieldType } from 'src/app/shared/enums/EnumForFieldType';
import { qcChecklistItemPagination } from 'src/app/models/request/qcChecklistItemPagination';
import { AssociateItem } from 'src/app/models/AssociateItem';
declare var window: any;

@Component({
  selector: 'app-qc-checklist',
  templateUrl: './qc-checklist.component.html',
  styleUrls: ['./qc-checklist.component.scss']
})
export class QcChecklistComponent implements OnInit {

  activeInactiveStatus = activeInactiveStatus
  qcMasterModal: any;
  deleteQcMasterModal: any;
  AssociatedeleteModal: any;
  warningMsgModel : any;
  qcTH: any[] = []
  selectedIds: any[] = []
  qcList: QcChecklist[] = [];
  qcObj = new QcChecklist();
  activeFlag: boolean = true;
  qcGroup: FormGroup;
  flagForSelectAll: boolean = false;
  fieldDropdown: any[] = [];
  qcStatusModal: boolean = false;

  pageNo: number = 1;
  pageSize: string = '100';
  sortOrder: string;
  sortColumn: string;
  totalData: number;
  statusForModal: string;

  enumForSortOrder = this.utilsService.enumForSortOrder;
  searchSubject: Subject<string> = new Subject<string>();
  searchText: string;

  selectedTab: string;
  enumForTab = EnumForQCTab
  enumForFieldType = EnumForFieldType
  pagination: any;

  //qc associated item
  associatedItemGroup: FormGroup;
  paginationRequest = new qcChecklistItemPagination();
  associatedItems: AssociateItem[] = []
  itemDropdown: AssociateItem[] = [];
  selectedIndex: number;

  deletedArrayIds: any[] = [];
  errorMsg : String;
  constructor(public utilsService: UtilsService, private fb: FormBuilder) {
    this.qcTH = QC_MASTER
  }

  ngOnInit() {

    this.searchSubject.pipe(debounceTime(300), distinctUntilChanged()).subscribe((res: string) => {
      this.pageNo = 1;
      // this.pageSize = '100';
      this.searchText = null;
      this.searchText = res;
      this.getQCList();
    }); 

    this.getQCList();
    this.qcFormGroup();

    this.associatedItemGroup = this.fb.group({
      items: this.fb.array([])
    })

    this.qcMasterModal = new window.bootstrap.Modal(
      document.getElementById('qcMasterModal')
    );

    this.deleteQcMasterModal = new window.bootstrap.Modal(
      document.getElementById('deleteQcMasterModal')
    );

    this.AssociatedeleteModal = new window.bootstrap.Modal(
      document.getElementById('AssociatedeleteModal')
    );

    this.warningMsgModel = new window.bootstrap.Modal(
      document.getElementById('warningMsgModel')
    );

    document.getElementById('qcMasterModal').addEventListener('shown.bs.modal', () => {
      document.getElementById('f').focus();
    });

    document.getElementById('qcMasterModal').addEventListener('hidden.bs.modal', () => {
      this.qcStatusModal = false;
    });
  }

  getQCList() {

    this.flagForSelectAll = false;
    this.totalData = 0;
    this.selectedIds = []

    const param = {
      pageNo: this.pageNo,
      pageSize: this.pageSize,
      sortOrder: this.sortOrder,
      sortColumn: this.sortColumn,
      searchText: this.searchText,
      isActive: this.activeFlag
    }

    this.utilsService.postMethodAPI(false, this.utilsService.serverVariableService.QC_LISTING, param, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.qcList = Deserialize(response.content, QcChecklist);
        this.totalData = response.totalElements;
        this.pagination = response;
      } else {
        this.qcList = [];
      }
    })

  }

  qcFormGroup() {
    this.qcGroup = this.fb.group({
      qc_name: ['', Validators.compose([Validators.required, Validators.pattern(this.utilsService.validationService.PATTERN_FOR_ALPHANUMERIC_WITH_SPECIAL_CHAR)])],
      status: [true, Validators.compose([Validators.required])]
    })
  }

  getRequiredData() {

    this.fieldDropdown = []

    this.utilsService.getMethodAPI(false, this.utilsService.serverVariableService.QC_DROPDOWN, null, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.fieldDropdown = response.CheckList_type;
      }
    })
  }

  openAddEditModal(obj: QcChecklist, status: string) {
    this.qcStatusModal = true;
    this.selectedTab = this.enumForTab.CHECKLIST
    this.qcObj = new QcChecklist();
    this.qcGroup.reset();
    this.items.clear();
    this.associatedItemGroup.reset();
    this.statusForModal = status;
    this.getRequiredData();
    this.deletedArrayIds = [];
    ///
    this.paginationRequest.pageNo = 1;
    this.paginationRequest.sortColumn = null;
    this.paginationRequest.sortOrder = null;
    this.getDropdownItem(obj);
    ///
    if (this.statusForModal === 'Add') {
      setTimeout(() => {
        this.qcObj.isActive = true;
      }, 100);
    }

    if (obj) {
      setTimeout(() => {
        this.getQCByID(obj);
      }, 100);
    }
    this.qcMasterModal.show();
  }

  getQCByID(obj: QcChecklist) {
    this.utilsService.getMethodAPI(false, this.utilsService.serverVariableService.QC_DATA_BY_ID + `?checkListId=${obj.id}`, null, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.qcObj = Deserialize(response, QcChecklist);
        this.qcObj.checklists.forEach(v => {
          const icon = this.fieldDropdown.filter(a => a.value === v.type)[0]?.other
          v.selectedField = v.type;
          v.icon = icon;
          v.isBodyVisible = true
        })
      }
    })
  }

  openDeleteQCModal(obj: QcChecklist) {
    this.qcObj = Serialize(obj)
    this.deleteQcMasterModal.show();
  }

  deleteQC() {

    this.utilsService.deleteMethodAPI(true, this.utilsService.serverVariableService.QC_SAVE_EDIT_DELETE + `?id=${this.qcObj.id}`, {}, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.deleteQcMasterModal.hide();
        if(!this.pagination?.first && this.pagination?.last && this.pagination?.numberOfElements === 1) {
          this.pageNo = this.pageNo - 1
        }
        this.getQCList();
      }
    })
  }

  trackBy(index: number, item: QcChecklist): number {
    return item.id;
  }

  addPageSizeData(event) {
    this.pageNo = 1;
    this.pageSize = event;
    this.getQCList();
  }

  pageNumber(event) {
    this.pageNo = event
    this.getQCList();
  }

  // Select Deselect 

  selectAll() {
    if (this.flagForSelectAll === true) {
      this.selectedIds = new Array<string>();
    }
    const obj = this.qcList.filter((val, index) => {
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
    this.qcList.filter((val, index) => {
      if (val['isSelected'] === false) {
        flag = false;
        return;
      }
    });
    return flag;
  }

  // sorting 

  onSortTH(key) {

    if (this.utilsService.isEmptyObjectOrNullUndefined(this.qcList)) {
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
    this.getQCList();
  }

  // status 

  onChangeStatus(item: QcChecklist, value, index) {

    this.utilsService.putMethodAPI(true, this.utilsService.serverVariableService.QC_STATUS_CHANGE + `${item.id}/${value}`, {}, '', (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response.data)) {
        this.qcList[index].isActive = value
      } else {
        this.qcList[index].isActive = !value
      }
      if(!this.pagination?.first && this.pagination?.last && this.pagination?.numberOfElements === 1 && this.activeFlag) {
        this.pageNo = this.pageNo - 1
      }
      this.getQCList()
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
    this.getQCList();
  }

  // export 

  exportReport() {

    const param = {
      ids: this.selectedIds ? this.selectedIds : [],
      searchText: this.searchText,
      isActive: this.activeFlag,
      sortOrder: this.sortOrder,
      sortColumn: this.sortColumn,
    }

    this.utilsService.exportReport(param, this.utilsService.serverVariableService.QC_EXPORT).subscribe((data: any) => {
      saveAs(new Blob([data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), 'QC Checklist Sheet');
    });
  }

  // checklist functions

  onFieldChange(value, parentIndex: number, icon: string) {
    this.qcObj.checklists[parentIndex].selectedField = value;
    this.qcObj.checklists[parentIndex].icon = icon;
    this.qcObj.checklists[parentIndex].isBodyVisible = true;
  }

  addChecklist() {
    const obj = new Checklist()
    this.qcObj.checklists.push(obj);
  }

  removeChecklist(index: number) {
    this.qcObj.checklists.splice(index, 1);
  }

  duplicateChecklist(index: number) {
    const duplicatedChecklist = Serialize(this.qcObj.checklists[index]);
    duplicatedChecklist.id = null;
    this.qcObj.checklists.push(duplicatedChecklist);
  }

  moveUp(index: number) {
    if (index > 0) {
      const temp = this.qcObj.checklists[index];
      this.qcObj.checklists[index] = this.qcObj.checklists[index - 1];
      this.qcObj.checklists[index - 1] = temp;
    }
  }

  moveDown(index: number) {
    if (index < this.qcObj.checklists.length - 1) {
      const temp = this.qcObj.checklists[index];
      this.qcObj.checklists[index] = this.qcObj.checklists[index + 1];
      this.qcObj.checklists[index + 1] = temp;
    }
  }

  // options functions

  addOption(index: number) {
    const obj = new ChecklistChild()
    this.qcObj.checklists[index].checkListChildList.push(obj);
  }

  removeOption(index: number, childIndex: number) {
    this.qcObj.checklists[index].checkListChildList.splice(childIndex, 1);
  }

  // dragdrop options

  drop(event: CdkDragDrop<any[]>, index: number) {
    moveItemInArray(this.qcObj.checklists[index].checkListChildList, event.previousIndex, event.currentIndex);
  }

  // On save
  onSaveQC(forceUpdate?) {

    if (this.qcGroup.invalid) {
      this.qcGroup.markAllAsTouched();
      return;
    }

    if (this.associatedItemGroup.invalid) {
      this.associatedItemGroup.markAllAsTouched();
      return;
    }

    this.errorMsg = "";
    let obj = this.utilsService.trimObjectValues(Serialize(this.qcObj)) as QcChecklist
    if (forceUpdate) {
      obj['forceUpdate'] = forceUpdate;
    }
    obj.checklists.forEach((item, checklistIndex) => {
      item.index = checklistIndex + 1;
      item.key = item.selectedField;
      item.type = item.selectedField;
      if(item.checkListChildList) {
        item.checkListChildList.forEach((child, childIndex) => {
          child.index = childIndex + 1;
        });
      }
    });

    if (obj.checklists.length === 0) {
      this.utilsService.toasterService.error('Atleast 1 Checklist is required!', '', {
        positionClass: 'toast-top-right',
        closeButton: true,
        timeOut: 10000
      });
      return;
    }

    if (obj.checklists.some(v => !v.isBodyVisible)) {
      this.utilsService.toasterService.error('Checklist field should not be empty', '', {
        positionClass: 'toast-top-right',
        closeButton: true,
        timeOut: 10000
      });
      return;
    }

    const labelMissing = obj.checklists.some(v => this.utilsService.isEmptyObjectOrNullUndefined(v.label));
    if (labelMissing) {
      this.utilsService.toasterService.error('Label field is required', '', {
        positionClass: 'toast-top-right',
        closeButton: true,
        timeOut: 10000
      });
      return;
    }

    const itemEmpty = this.associatedItems.some(v => v.isAdd && !v.id)
    if (itemEmpty) {
      this.utilsService.toasterService.error('Some associated items are missing, verify and check.', '', {
        positionClass: 'toast-top-right',
        closeButton: true,
        timeOut: 10000
      });
      return;
    }

    if (!this.utilsService.isEverythingUnique(this.associatedItems, 'id')) {
      this.utilsService.toasterService.error('Associated Items should be unique.', '', {
        positionClass: 'toast-top-right',
        closeButton: true,
        timeOut: 10000
      });
      return;
    }

    obj.itemId = this.associatedItems.filter(v => v.isAdd).map(v => v.id)
    if(this.deletedArrayIds) {
      obj.itemDeleteId = [...this.deletedArrayIds];
    }
    this.utilsService.postMethodAPI(false, this.utilsService.serverVariableService.QC_SAVE_EDIT_DELETE, obj, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        if (response.error) {
          this.errorMsg = response.errorMsg;
          this.warningMsgModel.show();
        } else {
          this.utilsService.showSuccessMsg("QC Checklist details updated successfully");
          this.qcMasterModal.hide();
          this.warningMsgModel.hide();
          this.getQCList();
          this.deletedArrayIds = [];
        }
      }
    })

  }

  onTabChange(value: string) {

    if (this.selectedTab === value) {
      return;
    }

    this.selectedTab = value
    switch (this.selectedTab) {
      case this.enumForTab.A_ITEMS:

        break;
      case this.enumForTab.CHECKLIST:

        break;
      default:
        break;
    }

  }

  // Associate Item 

  addPageSizeDataModal(event) {
    this.pageNo = 1;
    this.pageSize = event;
    // this.getAssociateItem();
  }

  pageNumberModal(event) {
    this.pageNo = event
    // this.getAssociateItem();
  }

  // getAssociateItem() {

  //   this.associatedItems = []
  //   this.paginationRequest.ids = [this.qcObj.id]
  //   this.utilsService.postMethodAPI(false, this.utilsService.serverVariableService.QC_ASSOCIATE_ITEM, Serialize(this.paginationRequest), (response) => {
  //     if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
  //       this.associatedItems = Deserialize(response.content, AssociateItem);
  //       const fa = (this.associatedItemGroup.get('items') as FormArray);
  //       this.associatedItems.map(v => {
  //         fa.push(this.fb.group({
  //           itemId: [v.id, Validators.compose([Validators.required])],
  //         }));
  //         v.itemDropdown = Serialize(this.utilsService.filterIsActive((this.itemDropdown || []), v.id ? v.id : null))
  //       })
  //     }
  //   })
  // }

  getDropdownItem(obj) {

    this.itemDropdown = [];
    this.associatedItems = []
    let url = this.utilsService.serverVariableService.QC_ITEM_DROPDOWN;
    if (obj?.id) {
      url += `?id=${obj.id}`
    }
    this.utilsService.getMethodAPI(false, url,null, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.itemDropdown = Deserialize(response['items'], AssociateItem);
        this.associatedItems = Deserialize(response['associate_items'], AssociateItem);
        const fa = (this.associatedItemGroup.get('items') as FormArray);
        (this.associatedItems || []).map(v => {
          fa.push(this.fb.group({
            itemId: [v.id, Validators.compose([Validators.required])],
          }));
          v.itemDropdown = Serialize(this.utilsService.filterIsActive((this.itemDropdown || []), v.id ? v.id : null))
        })
      }
    })
  }

  customSearchFn(term: string, item: AssociateItem) {
    term = term.toLocaleLowerCase();
    return item.skuId?.toLocaleLowerCase().indexOf(term) > -1 ||
      item.displayName.toLocaleLowerCase().indexOf(term) > -1 ||
      (item.skuId + " - " + item.displayName).toLocaleLowerCase().indexOf(term) > -1;
  }

  // Associate items
  get items() {
    return (this.associatedItemGroup.get('items') as FormArray);
  }

  addRow() {
    const group = this.fb.group({
      itemId: [null, Validators.compose([Validators.required])],
    });
    this.items.push(group);
    const obj = new AssociateItem()
    obj.itemDropdown = this.utilsService.filterIsActive(this.itemDropdown, null);
    obj.isAdd = true;
    this.associatedItems.push(obj)
  }

  setValueToAssociateItem(item: AssociateItem, index: number) {
    const obj = this.itemDropdown.find(v => v.id === item.id);
    this.associatedItems[index].hsnCode = obj ? obj.hsnCode : null;
    this.associatedItems[index].skuId = obj ? obj.skuId : null;
  }

  // Remove

  openRemoveAssoItemModal(index: number) {
    this.selectedIndex = index;
    this.AssociatedeleteModal.show();
  }

  removeAssociateItem() {
    if(!this.associatedItems[this.selectedIndex].isAdd) {
      this.deletedArrayIds.push(this.associatedItems[this.selectedIndex].id)
    }
    this.items.removeAt(this.selectedIndex);
    this.associatedItems.splice(this.selectedIndex, 1);
    this.AssociatedeleteModal.hide();
  }
}
