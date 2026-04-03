import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Deserialize, Serialize } from 'cerialize';
import { debounceTime, distinctUntilChanged, Subject } from 'rxjs';
import { TicketMaster } from 'src/app/models/TicketMaster';
import { activeInactiveStatus, TICKET_MASTER } from 'src/app/shared/constants/constant';
import { UtilsService } from 'src/app/shared/services/utils.service';
import { saveAs } from 'file-saver';
declare var window: any;

@Component({
  selector: 'app-ticket-subject',
  templateUrl: './ticket-subject.component.html',
  styleUrls: ['./ticket-subject.component.scss']
})
export class TicketSubjectComponent implements OnInit {

  activeInactiveStatus = activeInactiveStatus
  ticketMasterModal: any;
  deleteTicketMasterModal: any;

  ticketTH: any[] = []
  selectedIds: any[] = []
  ticketList: TicketMaster[] = [];
  ticketObj = new TicketMaster();
  activeFlag: boolean = true;
  ticketGroup: FormGroup;
  flagForSelectAll: boolean = false;

  pageNo: number = 1;
  pageSize: string = '100';
  sortOrder: string;
  sortColumn: string;
  totalData: number;
  statusForModal: string;

  enumForSortOrder = this.utilsService.enumForSortOrder;
  searchSubject: Subject<string> = new Subject<string>();
  searchText: string;
  pagination: any;

  constructor(public utilsService: UtilsService, private fb: FormBuilder) {
    this.ticketTH = TICKET_MASTER
  }

  ngOnInit() {

    this.searchSubject.pipe(debounceTime(300), distinctUntilChanged()).subscribe((res: string) => {
      this.pageNo = 1;
      // this.pageSize = '100';
      this.searchText = null;
      this.searchText = res;
      this.getTicketList();
    });

    this.getTicketList();
    this.ticketFormGroup();

    this.ticketMasterModal = new window.bootstrap.Modal(
      document.getElementById('ticketMasterModal')
    );

    this.deleteTicketMasterModal = new window.bootstrap.Modal(
      document.getElementById('deleteTicketMasterModal')
    );

    document.getElementById('ticketMasterModal').addEventListener('shown.bs.modal', () => {
      document.getElementById('f').focus();
    });
  }

  getTicketList() {

    this.flagForSelectAll = false;
    this.totalData = 0;
    this.selectedIds = []

    const param = {
      pageNo: this.pageNo,
      pageSize: this.pageSize,
      sortOrder: this.sortOrder,
      sortColumn: this.sortColumn,
      searchText: this.searchText,
      isActive: this.activeFlag,
    }

    this.utilsService.postMethodAPI(false, this.utilsService.serverVariableService.TICKET_LISTING, param, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.ticketList = Deserialize(response.content, TicketMaster);
        this.totalData = response.totalElements;
        this.pagination = response;
      } else {
        this.ticketList = [];
      }
    })

  }

  ticketFormGroup() {
    this.ticketGroup = this.fb.group({
      name: ['', Validators.compose([Validators.required, Validators.pattern(this.utilsService.validationService.PATTERN_FOR_ALPHANUMERIC_WITH_SPECIAL_CHAR)])],
      status: [true, Validators.compose([Validators.required])]
    })
  }

  openAddEditModal(obj: TicketMaster, status: string) {
    this.ticketObj = new TicketMaster();
    this.ticketGroup.reset();
    this.statusForModal = status;

    if (this.statusForModal === 'Add') {
      setTimeout(() => {
        this.ticketObj.isActive = true;
      }, 100);
    }

    if (obj) {
      setTimeout(() => {
        this.ticketObj = Serialize(obj);
      }, 100);
    }
    this.ticketMasterModal.show();
  }

  addPageSizeData(event) {
    this.pageNo = 1;
    this.pageSize = event;
    this.getTicketList();
  }

  pageNumber(event) {
    this.pageNo = event
    this.getTicketList();
  }

  trackBy(index: number, item: TicketMaster): number {
    return item.id;
  }

  onSaveTicket() {

    if (this.ticketGroup.invalid) {
      this.ticketGroup.markAllAsTouched();
      return;
    }

    let param = this.utilsService.trimObjectValues(Serialize(this.ticketObj));
    this.utilsService.postMethodAPI(true, this.utilsService.serverVariableService.TICKET_SAVE_EDIT_DELETE, param, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.ticketMasterModal.hide();
        this.getTicketList();
      }
    })

  }

  openDeleteTicketModal(obj: TicketMaster) {
    this.ticketObj = Serialize(obj)
    this.deleteTicketMasterModal.show();
  }

  deleteTicket() {

    this.utilsService.deleteMethodAPI(true, this.utilsService.serverVariableService.TICKET_SAVE_EDIT_DELETE + `?id=${this.ticketObj.id}`, {}, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.deleteTicketMasterModal.hide();
        if(!this.pagination?.first && this.pagination?.last && this.pagination?.numberOfElements === 1) {
          this.pageNo = this.pageNo - 1
        }
        this.getTicketList();
      }
    })
  }

  // Select Deselect 

  selectAll() {
    if (this.flagForSelectAll === true) {
      this.selectedIds = new Array<string>();
    }
    const obj = this.ticketList.filter((val, index) => {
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
    this.ticketList.filter((val, index) => {
      if (val['isSelected'] === false) {
        flag = false;
        return;
      }
    });
    return flag;
  }

  // sorting 

  onSortTH(key) {

    if (this.utilsService.isEmptyObjectOrNullUndefined(this.ticketList)) {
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
    this.getTicketList();
  }

  // status 

  onChangeStatus(item: TicketMaster, value, index) {

    this.utilsService.putMethodAPI(true, this.utilsService.serverVariableService.TICKET_STATUS_CHANGE + `${item.id}/${value}`, {}, '', (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response.data)) {
        this.ticketList[index].isActive = value
      } else {
        this.ticketList[index].isActive = !value
      }
      if(!this.pagination?.first && this.pagination?.last && this.pagination?.numberOfElements === 1 && this.activeFlag) {
        this.pageNo = this.pageNo - 1
      }
      this.getTicketList()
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
    this.getTicketList();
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

    this.utilsService.exportReport(param, this.utilsService.serverVariableService.TICKET_EXPORT).subscribe((data: any) => {
      saveAs(new Blob([data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), 'Ticket Sheet');
    });
  }
}
