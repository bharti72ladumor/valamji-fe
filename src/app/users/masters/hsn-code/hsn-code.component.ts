import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { debounceTime, distinctUntilChanged, Subject } from 'rxjs';
import { activeInactiveStatus, HSN_MASTER } from 'src/app/shared/constants/constant';
import { UtilsService } from 'src/app/shared/services/utils.service';
import { saveAs } from 'file-saver';
import { Deserialize, Serialize } from 'cerialize';
import { HsnCode } from 'src/app/models/HsnCode';
declare var window: any;

@Component({
  selector: 'app-hsn-code',
  templateUrl: './hsn-code.component.html',
  styleUrls: ['./hsn-code.component.scss']
})
export class HsnCodeComponent implements OnInit {

  activeInactiveStatus = activeInactiveStatus
  selectedDemo1: number = 1;
  selectedDemo2: number = 1;
  selectedPagination: number = 1;

  hsnMasterModal: any;
  deleteHsnMasterModal: any;

  hsnTH: any[] = []
  selectedIds: any[] = []
  hsnList: HsnCode[] = [];
  hsnObj = new HsnCode();
  activeFlag: boolean = true;
  hsnGroup: FormGroup;
  flagForSelectAll: boolean = false;
  gstSlabDropdown: any[] = [];

  pageNo: number = 1;
  pageSize: string = '100';
  sortOrder: string;
  sortColumn: string;
  totalData: number;
  statusForModal: string;

  enumForSortOrder = this.utilsService.enumForSortOrder;
  searchSubject: Subject<string> = new Subject<string>();
  searchText: string;
  blob: Blob;
  pagination: any;

  errorsList: any[] = [];
  isSuccess: boolean = false;
  hsnFileErrorModal: any;

  constructor(public utilsService: UtilsService, private fb: FormBuilder) {
    this.hsnTH = HSN_MASTER
  }

  ngOnInit() {

    this.searchSubject.pipe(debounceTime(300), distinctUntilChanged()).subscribe((res: string) => {
      this.pageNo = 1;
      // this.pageSize = '100';
      this.searchText = null;
      this.searchText = res;
      this.getHsnList();
    }); 

    this.getHsnList();
    this.hsnFormGroup();

    this.hsnMasterModal = new window.bootstrap.Modal(
      document.getElementById('hsnMasterModal')
    );

    this.deleteHsnMasterModal = new window.bootstrap.Modal(
      document.getElementById('deleteHsnMasterModal')
    );

    this.hsnFileErrorModal = new window.bootstrap.Modal(
      document.getElementById('hsnFileErrorModal')
    );

    document.getElementById('hsnMasterModal').addEventListener('shown.bs.modal', () => {
      document.getElementById('f').focus();
    });
  }

  getHsnList() {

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

    this.utilsService.postMethodAPI(false, this.utilsService.serverVariableService.HSN_LISTING, param, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.hsnList = Deserialize(response.content, HsnCode);
        this.totalData = response.totalElements;
        this.pagination = response;
      } else {
        this.hsnList = [];
      }
    })

  }

  hsnFormGroup() {
    this.hsnGroup = this.fb.group({
      hsn_code: ['', Validators.compose([Validators.required, Validators.pattern(this.utilsService.validationService.PATTERN_FOR_ALPHABATES_NUMBER_AND_SPACE_DOT)])],
      slab: ['', Validators.compose([Validators.required])],
      description: [''],
      status: [true, Validators.compose([Validators.required])]
    })
  }

  getRequiredData() {

    this.gstSlabDropdown = []

    this.utilsService.getMethodAPI(false, this.utilsService.serverVariableService.HSN_DROPDOWN_DATA, null, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.gstSlabDropdown = response.gst_slab;
        this.gstSlabDropdown = this.gstSlabDropdown ? this.utilsService.transformDropdownItems(this.gstSlabDropdown) : [];
        this.gstSlabDropdown = this.utilsService.filterIsActiveLV(this.gstSlabDropdown, this.hsnObj.taxId ? this.hsnObj.taxId : null);
      }
    })
  }

  // hsn by ID

  getHsnByID(obj: HsnCode) {
    this.utilsService.getMethodAPI(false, this.utilsService.serverVariableService.HSN_BY_ID + `?HsnCodeId=${obj.id}`, null, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.hsnObj = Deserialize(response, HsnCode);
        this.getRequiredData();
      }
    })
  }

  openAddEditModal(obj: HsnCode, status: string) {
    this.hsnObj = new HsnCode();
    this.hsnGroup.reset();
    this.statusForModal = status;

    if (this.statusForModal === 'Add') {
      this.getRequiredData();
      setTimeout(() => {
        this.hsnObj.isActive = true;
      }, 100);
    }

    if (obj) {
      setTimeout(() => {
        this.getHsnByID(obj);
      }, 100);
    }
    this.hsnMasterModal.show();
  }

  openDeleteHsnModal(obj: HsnCode) {
    this.hsnObj = Serialize(obj)
    this.deleteHsnMasterModal.show();
  }

  deleteHSNCode() {

    this.utilsService.deleteMethodAPI(true, this.utilsService.serverVariableService.HSN_SAVE_EDIT_DELETE + `?hsnCodeId=${this.hsnObj.id}`, {}, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.deleteHsnMasterModal.hide();
        if(!this.pagination?.first && this.pagination?.last && this.pagination?.numberOfElements === 1) {
          this.pageNo = this.pageNo - 1
        }
        this.getHsnList();
      }
    })
  }

  addPageSizeData(event) {
    this.pageNo = 1;
    this.pageSize = event;
    this.getHsnList();
  }

  pageNumber(event) {
    this.pageNo = event
    this.getHsnList();
  }

  trackBy(index: number, item: HsnCode): number {
    return item.id;
  }

  onSaveHsnCode() {

    if (this.hsnGroup.invalid) {
      this.hsnGroup.markAllAsTouched();
      return;
    }

    this.hsnObj.taxesComplianceId = Serialize(this.hsnObj.taxId)
    let param = this.utilsService.trimObjectValues(Serialize(this.hsnObj));
    this.utilsService.postMethodAPI(true, this.utilsService.serverVariableService.HSN_SAVE_EDIT_DELETE, param, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.hsnMasterModal.hide();
        this.getHsnList();
      }
    })

  }

  // Select Deselect 

  selectAll() {
    if (this.flagForSelectAll === true) {
      this.selectedIds = new Array<string>();
    }
    const obj = this.hsnList.filter((val, index) => {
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
    this.hsnList.filter((val, index) => {
      if (val['isSelected'] === false) {
        flag = false;
        return;
      }
    });
    return flag;
  }

  // sorting 

  onSortTH(key) {

    if (this.utilsService.isEmptyObjectOrNullUndefined(this.hsnList)) {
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
    this.getHsnList();
  }

  // status 

  onChangeStatus(item: HsnCode, value, index) {

    this.utilsService.putMethodAPI(true, this.utilsService.serverVariableService.HSN_STATUS_CHANGE + `${item.id}/${value}`, {}, '', (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response.data)) {
        this.hsnList[index].isActive = value
      } else {
        this.hsnList[index].isActive = !value
      }
      if(!this.pagination?.first && this.pagination?.last && this.pagination?.numberOfElements === 1 && this.activeFlag) {
        this.pageNo = this.pageNo - 1
      }
      this.getHsnList()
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
    this.getHsnList();
  }

  // export 

  exportReport() {

    const param = {
      searchText: this.searchText,
      isActive: this.activeFlag,
      ids: this.selectedIds ? this.selectedIds : [],
      sortOrder: this.sortOrder,
      sortColumn: this.sortColumn,
    }

    this.utilsService.exportReport(param, this.utilsService.serverVariableService.HSN_EXPORT).subscribe((data: any) => {
      saveAs(new Blob([data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), 'HSN Code Sheet');
    });
  }

  onSelectExcel(event: any): void {
    if (event.target.files && event.target.files[0]) {
      this.hsnObj.excel = null;
      const reader = new FileReader();
      const max_file_size = 5 * 1024 * 1024; // 5 MB
      reader.readAsDataURL(event.target.files[0]);
      const selectedFile = event.target.files[0];
      if (selectedFile) {
        const ext = selectedFile.name.substr(selectedFile.name.lastIndexOf('.') + 1);
        const ext1 = (ext).toLowerCase();
        const allowedExtensions = ['xlsx', 'xls'];
        const isExcelFile = allowedExtensions.includes(ext1);

        if (!isExcelFile) {
          this.utilsService.toasterService.error(this.utilsService.validationService.UPLOAD_VALID_FILE, '', {
            positionClass: 'toast-top-right',
            closeButton: true,
            timeOut: 10000
          });
          return;
        }

        if (selectedFile.size > max_file_size) {
          this.utilsService.toasterService.error(this.utilsService.validationService.EXCEL_MAX_FILE, '', {
            positionClass: 'toast-top-right',
            closeButton: true,
            timeOut: 10000
          });
          return;
        }

        this.hsnObj.excel = {
          fileName: selectedFile.name,
          selectedFile
        };

        this.onUpload();

      }

    }
  }

  onUpload = () => {
    const formData = new FormData();
    formData.set('file', this.hsnObj?.excel?.selectedFile);

    this.utilsService.postMethodAPI(false, this.utilsService.serverVariableService.HSN_IMPORT, formData, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response.data)) {

        //Error

        if (!response.data.isSuccess) {
          this.utilsService.toasterService.error(response.message, '', {
            positionClass: 'toast-top-right',
            closeButton: true,
            timeOut: 10000
          });
          this.errorsList = Serialize(response.data.errors)
          this.hsnFileErrorModal.show();
          return;
        }

        //Valid

        if (response.data.isSuccess) {
          this.isSuccess = true;
          this.utilsService.toasterService.success(response.message, '', {
            positionClass: 'toast-top-right',
            closeButton: true,
            timeOut: 10000
          });
          this.getHsnList()
        }
      }
    }, true)
  }
  
}
