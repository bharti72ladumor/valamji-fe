import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Deserialize, Serialize } from 'cerialize';
import { CodeSubCode } from 'src/app/models/CodeSubCode';
import { MasterPagination } from 'src/app/models/request/MasterPagination';
import { activeInactiveStatus, CODE_MASTER, SUB_CODE_MASTER } from 'src/app/shared/constants/constant';
import { EnumForCodeSubCode } from 'src/app/shared/enums/EnumForCodeSubCode';
import { UtilsService } from 'src/app/shared/services/utils.service';
import { saveAs } from 'file-saver';
import { debounceTime, distinctUntilChanged } from 'rxjs';
declare var window: any;

@Component({
  selector: 'app-code-sub-code',
  templateUrl: './code-sub-code.component.html',
  styleUrls: ['./code-sub-code.component.scss']
})
export class CodeSubCodeComponent implements OnInit {

  activeInactiveStatus = activeInactiveStatus

  enumForSortOrder = this.utilsService.enumForSortOrder;
  enumForTabs = EnumForCodeSubCode
  codeMasterTH: any[] = []
  selectedIds: any[] = [];
  paginationRequest = new MasterPagination();
  codeList: CodeSubCode[] = [];
  codeObj = new CodeSubCode();
  codeGroup: FormGroup
  subCodeGroup: FormGroup
  statusForModal: string;
  selectedTab: string;

  subCodeMasterModal: any;
  codeMasterModal: any;
  codeDeleteModal: any;

  subCodeDropdown: any[] = []
  dropdown: any[] = [];
  selectedParentCode: string;

  constructor(public utilsService: UtilsService, private fb: FormBuilder) {
    this.codeMasterTH = SUB_CODE_MASTER;
    this.selectedTab = this.enumForTabs.SUBCODE;
  }

  ngOnInit(): void {

    this.paginationRequest.searchSubject.pipe(debounceTime(300), distinctUntilChanged()).subscribe((res: string) => {
      this.paginationRequest.pageNo = 1;
      // this.paginationRequest.pageSize = '100';
      this.paginationRequest.name = null;
      this.paginationRequest.name = res;
      this.getAllCode();
    });

    this.getAllCode();
    this.getRequiredData();

    this.codeGroup = this.fb.group({
      name: ['', Validators.compose([Validators.required, Validators.pattern(this.utilsService.validationService.PATTERN_FOR_ALPHANUMERIC_WITH_SPECIAL_CHAR)])],
      status: [true, Validators.compose([Validators.required])]
    })

    this.subCodeGroup = this.fb.group({
      name: ['', Validators.compose([Validators.required, Validators.pattern(this.utilsService.validationService.PATTERN_FOR_ALPHANUMERIC_WITH_SPECIAL_CHAR)])],
      code: ['', Validators.compose([Validators.required])],
      status: [true, Validators.compose([Validators.required])]
    })

    this.codeMasterModal = new window.bootstrap.Modal(
      document.getElementById('codeMasterModal')
    );

    this.subCodeMasterModal = new window.bootstrap.Modal(
      document.getElementById('subCodeMasterModal')
    );

    this.codeDeleteModal = new window.bootstrap.Modal(
      document.getElementById('codeDeleteModal')
    );

    document.getElementById('codeMasterModal').addEventListener('shown.bs.modal', () => {
      document.getElementById('f').focus();
    });

    document.getElementById('subCodeMasterModal').addEventListener('shown.bs.modal', () => {
      document.getElementById('f1').focus();
    });

  }

  getAllCode() {

    let API = null

    switch (this.selectedTab) {
      case this.enumForTabs.CODE:
        API = this.utilsService.serverVariableService.CODE_LISTING
        break;
      case this.enumForTabs.SUBCODE:
        API = this.utilsService.serverVariableService.CODESUB_LISTING
        break;
      default:
        break;
    }

    this.paginationRequest.flagForSelectAll = false;
    this.selectedIds = [];

    const param  = {...Serialize(this.paginationRequest), parentCodeName: this.selectedParentCode}

    if (this.utilsService.isEmptyObjectOrNullUndefined(param.sortColumn)) {
      delete param.sortColumn
    }

    if (this.utilsService.isEmptyObjectOrNullUndefined(param.sortOrder)) {
      delete param.sortOrder
    }

    this.utilsService.postMethodAPI(false, API, param, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.codeList = Deserialize(response.content, CodeSubCode);
        this.paginationRequest.totalData = response.totalElements;
        this.paginationRequest.pagination = response;
      } else {
        this.codeList = [];
      }
    })
  }

  openAddEditModal(obj: CodeSubCode, status: string) {

    switch (this.selectedTab) {
      case this.enumForTabs.CODE:
        this.codeGroup.reset();
        this.codeMasterModal.show();
        break;
      case this.enumForTabs.SUBCODE:
        this.subCodeGroup.reset();
        this.subCodeMasterModal.show();
        break;
      default:
        break;
    }

    this.codeObj = new CodeSubCode();
    this.statusForModal = status;

    if (this.statusForModal === 'Add') {
      setTimeout(() => {
        this.codeObj.isActive = true;
        this.getRequiredData();
        // this.dropdown = this.utilsService.filterIsActiveLV(this.dropdown, this.codeObj.parentCodeId ? this.codeObj.parentCodeId : null)
      }, 100);
    }

    if (obj) {
      setTimeout(() => {
        this.codeObj = Serialize(obj);
        this.codeObj.parentCodeName = obj.parentCodeName.value;
        this.getRequiredData();
        // this.dropdown = this.utilsService.filterIsActiveLV(this.dropdown, this.codeObj.parentCodeId ? this.codeObj.parentCodeId : null)
      }, 100);
    }
  }

  addPageSizeData(event) {
    this.paginationRequest.pageNo = 1;
    this.paginationRequest.pageSize = event;
    this.getAllCode();
  }

  pageNumber(event) {
    this.paginationRequest.pageNo = event
    this.getAllCode();
  }

  trackBy(index: number, item: CodeSubCode): number {
    return item.id;
  }

  // Select Deselect 
  selectAll() {
    if (this.paginationRequest.flagForSelectAll === true) {
      this.selectedIds = new Array<string>();
    }
    const obj = this.codeList.filter((val, index) => {
      if (this.paginationRequest.flagForSelectAll === true) {
        val['isSelected'] = true;
        this.selectedIds.push(val.id);
      } else {
        val['isSelected'] = false;
        this.selectedIds.splice(index, 1);
      }
    });
    if (this.paginationRequest.flagForSelectAll === false) {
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
    this.paginationRequest.flagForSelectAll = this.checkIfAllSelected();
  }

  checkIfAllSelected() {
    let flag = true;
    this.codeList.filter((val, index) => {
      if (val['isSelected'] === false) {
        flag = false;
        return;
      }
    });
    return flag;
  }

  // sorting 
  onSortTH(key) {

    if (this.utilsService.isEmptyObjectOrNullUndefined(this.codeList)) {
      return;
    }

    if (key === this.paginationRequest.sortColumn) {
      if (this.paginationRequest.sortOrder === this.enumForSortOrder.A) {
        this.paginationRequest.sortOrder = this.enumForSortOrder.D;
      } else if (this.paginationRequest.sortOrder === this.enumForSortOrder.D) {
        this.paginationRequest.sortOrder = this.enumForSortOrder.A;
      }
    } else {
      this.paginationRequest.sortOrder = this.enumForSortOrder.D;
    }

    this.paginationRequest.sortColumn = key;
    this.getAllCode();
  }

  // status 
  onChangeStatus(item: CodeSubCode, value, index) {

    let API = null

    switch (this.selectedTab) {
      case this.enumForTabs.CODE:
        API = this.utilsService.serverVariableService.CODE_STATUS_CHANGE
        break;
      case this.enumForTabs.SUBCODE:
        API = this.utilsService.serverVariableService.CODESUB_STATUS_CHANGE
        break;
      default:
        break;
    }

    this.utilsService.putMethodAPI(true, API + `${item.id}/${value}`, {}, '', (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response.data)) {
        this.codeList[index].isActive = value
      } else {
        this.codeList[index].isActive = !value
      }
      if(!this.paginationRequest.pagination?.first && this.paginationRequest.pagination?.last && this.paginationRequest.pagination?.numberOfElements === 1 && this.paginationRequest.isActive) {
        this.paginationRequest.pageNo = this.paginationRequest.pageNo - 1
      }
      this.getAllCode()
    }, true);
  }

  //Search
  onSearch(event: any) {
    this.paginationRequest.searchSubject.next(event.target.value);
  }

  // active/inactive
  onChangeActive() {
    this.paginationRequest.pageNo = 1;
    // this.paginationRequest.pageSize = '100';
    this.getAllCode();
  }

  // export 
  exportReport() {

    let API = null;
    let name = null;

    switch (this.selectedTab) {
      case this.enumForTabs.CODE:
        API = this.utilsService.serverVariableService.CODE_EXPORT;
        name = 'Code Sheet'
        break;
      case this.enumForTabs.SUBCODE:
        API = this.utilsService.serverVariableService.CODESUB_EXPORT;
        name = 'Code Sheet'
        break;
      default:
        break;
    }

    const param = {
      ids: this.selectedIds ? this.selectedIds : [],
      searchText: this.paginationRequest.name,
      isActive: this.paginationRequest.isActive,
      sortOrder: this.paginationRequest.sortOrder,
      sortColumn: this.paginationRequest.sortColumn,
      parentCodeName: this.selectedParentCode
    }

    this.utilsService.exportReport(param, API).subscribe((data: any) => {
      saveAs(new Blob([data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), name);
    });
  }

  onChangeTab(value: string) {

    if (this.selectedTab === value) {
      return;
    }

    this.selectedTab = value;
    this.selectedIds = [];
    this.paginationRequest.pageNo = 1;
    // this.paginationRequest.pageSize = "100";
    this.paginationRequest.isActive = true;
    this.paginationRequest.name = null;
    this.paginationRequest.sortColumn = null;
    this.paginationRequest.sortOrder = null;
    this.paginationRequest.flagForSelectAll = false;

    switch (this.selectedTab) {
      case this.enumForTabs.CODE:
        this.codeMasterTH = CODE_MASTER;
        this.getAllCode();
        break;
      case this.enumForTabs.SUBCODE:
        this.codeMasterTH = SUB_CODE_MASTER;
        this.getRequiredData();
        this.getAllCode();
        break;
      default:
        break;
    }
  }

  //delete 
  openDeleteCodeModal(obj: CodeSubCode) {
    this.codeObj = Serialize(obj)
    this.codeDeleteModal.show();
  }

  deleteCode() {

    let API = null;

    switch (this.selectedTab) {
      case this.enumForTabs.CODE:
        API = this.utilsService.serverVariableService.CODE_SAVE_EDIT_DELETE + `?codeId=${this.codeObj.id}`
        break;
      case this.enumForTabs.SUBCODE:
        API = this.utilsService.serverVariableService.CODESUB_SAVE_EDIT_DELETE + `?subCodeId=${this.codeObj.id}`
        break;
      default:
        break;
    }

    this.utilsService.deleteMethodAPI(true, API, {}, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.codeDeleteModal.hide();
        if (!this.paginationRequest.pagination?.first && this.paginationRequest.pagination?.last && this.paginationRequest.pagination?.numberOfElements === 1) {
          this.paginationRequest.pageNo = this.paginationRequest.pageNo - 1
        }
        this.getAllCode();
      }
    })
  }

  onSaveCode() {

    let API = null;
    let group: FormGroup = null;

    switch (this.selectedTab) {
      case this.enumForTabs.CODE:
        API = this.utilsService.serverVariableService.CODE_SAVE_EDIT_DELETE
        group = this.codeGroup;
        break;
      case this.enumForTabs.SUBCODE:
        API = this.utilsService.serverVariableService.CODESUB_SAVE_EDIT_DELETE
        group = this.subCodeGroup;
        break;
      default:
        break;
    }

    if (group.invalid) {
      group.markAllAsTouched();
      return;
    }

    let param = this.utilsService.trimObjectValues(Serialize(this.codeObj));
    this.utilsService.postMethodAPI(true, API, param, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.getAllCode();
        switch (this.selectedTab) {
          case this.enumForTabs.CODE:
            this.codeMasterModal.hide();
            break;
          case this.enumForTabs.SUBCODE:
            this.subCodeMasterModal.hide();
            break;
          default:
            break;
        }
      }
    })

  }

  //dropdown

  getRequiredData() {

    this.dropdown = [];

    this.utilsService.getMethodAPI(false, this.utilsService.serverVariableService.GET_CODE_DROPDOWN, null, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.dropdown = response.Parent_code;
        // this.dropdown = this.dropdown ? this.utilsService.transformDropdownItems(this.dropdown) : [];
        // this.dropdown = this.utilsService.filterIsActiveLV(this.dropdown, this.codeObj.parentCodeId ? this.codeObj.parentCodeId : null)
        this.subCodeDropdown = response.Parent_code;
      }
    })
  }

}
