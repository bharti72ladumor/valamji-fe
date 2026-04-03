import { Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Deserialize, Serialize } from 'cerialize';
import { debounceTime, distinctUntilChanged, Subject } from 'rxjs';
import { Season } from 'src/app/models/Season';
import { activeInactiveStatus, SEASON_MASTER } from 'src/app/shared/constants/constant';
import { UtilsService } from 'src/app/shared/services/utils.service';
import { saveAs } from 'file-saver';
import moment, { Moment } from 'moment';
import { DatePipe, formatDate } from '@angular/common';
import dayjs, { Dayjs } from 'dayjs';
import { DaterangepickerDirective } from 'ngx-daterangepicker-material';
import { NgbDateParserFormatter } from '@ng-bootstrap/ng-bootstrap';
import { NgbDateCustomParserFormatter } from 'src/app/shared/services/ngbdate';
declare var window: any;

@Component({
  selector: 'app-season',
  templateUrl: './season.component.html',
  styleUrls: ['./season.component.scss'],
  providers: [{ provide: NgbDateParserFormatter, useClass: NgbDateCustomParserFormatter }]
})
export class SeasonComponent implements OnInit {

  @ViewChild(DaterangepickerDirective, { static: false }) pickerDirective: DaterangepickerDirective;

  activeInactiveStatus = activeInactiveStatus
  seasonMasterModal: any;
  deleteSeasonMasterModal: any;

  seasonTH: any[] = []
  selectedIds: any[] = []
  seasonList: Season[] = [];
  seasonObj = new Season();
  activeFlag: boolean = true;
  seasonGroup: FormGroup;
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

  maxDate: any = formatDate(new Date(2050, 11, 31), 'yyyy-MM-dd', 'en');
  minDate: any = formatDate(new Date(), 'yyyy-MM-dd', 'en');

  maxDateNGB: any;
  minDateNGB: any;

  constructor(public utilsService: UtilsService, private fb: FormBuilder) {
    this.seasonTH = SEASON_MASTER

    //
    // this.maxDate = dayjs().year(2050);
    // this.minDate = dayjs()
    //
    this.maxDateNGB = { year: dayjs().year(2050).get('year'), month: 1, day: 1 };
    this.minDateNGB = { year: dayjs().get('year'), month: 1, day: 1 };
  }

  ngOnInit() {

    this.searchSubject.pipe(debounceTime(300), distinctUntilChanged()).subscribe((res: string) => {
      this.pageNo = 1;
      // this.pageSize = '100';
      this.searchText = null;
      this.searchText = res;
      this.getSeasonList();
    }); 

    this.getSeasonList();
    this.seasonFormGroup();

    this.seasonMasterModal = new window.bootstrap.Modal(
      document.getElementById('seasonMasterModal')
    );

    this.deleteSeasonMasterModal = new window.bootstrap.Modal(
      document.getElementById('deleteSeasonMasterModal')
    );

    document.getElementById('seasonMasterModal').addEventListener('shown.bs.modal', () => {
      document.getElementById('f').focus();
    });

  }

  getSeasonList() {

    this.selectedIds = []
    this.flagForSelectAll = false;
    this.totalData = 0;

    const param = {
      pageNo: this.pageNo,
      pageSize: this.pageSize,
      sortOrder: this.sortOrder,
      sortColumn: this.sortColumn,
      searchText: this.searchText,
      isActive: this.activeFlag
    }

    this.utilsService.postMethodAPI(false, this.utilsService.serverVariableService.SEASON_LISTING, param, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.seasonList = Deserialize(response.content, Season);
        this.totalData = response.totalElements;
        this.pagination = response;
      } else {
        this.seasonList = [];
      }
    })

  }

  seasonFormGroup() {
    this.seasonGroup = this.fb.group({
      name: ['', Validators.compose([Validators.required, Validators.pattern(this.utilsService.validationService.PATTERN_FOR_ALPHANUMERIC_WITH_SPECIAL_CHAR)])],
      date: [''],
      adv_date: [true, Validators.compose([Validators.required])],
      status: [true, Validators.compose([Validators.required])],
      fromDate: [null, Validators.compose([Validators.required])],
      toDate: [null, Validators.compose([Validators.required])]
    })
  }

  openAddEditModal(obj: Season, status: string) {
    this.seasonObj = new Season();
    this.seasonGroup.reset();
    this.statusForModal = status;

    if (this.statusForModal === 'Add') {
      setTimeout(() => {
        this.seasonObj.isActive = true;
      }, 100);
    }

    if (obj) {
      setTimeout(() => {
        this.seasonObj = Serialize(obj);
        // date
        this.seasonObj.date = this.seasonObj.date ?? {};
        this.seasonObj.date.start = moment(this.seasonObj.fromDate).toDate();
        this.seasonObj.date.end = moment(this.seasonObj.toDate).toDate();
        // let date = new Date(this.seasonObj.advanceDate)
        // this.seasonObj.tempAdvDate = {
        //   year: date.getFullYear(),
        //   month: date.getMonth() + 1,
        //   day: date.getDate()
        // }
        this.seasonObj.tempAdvDate = moment(this.seasonObj.advanceDate)
        this.seasonObj.tempStartDate = moment(this.seasonObj.fromDate)
        this.seasonObj.tempEndDate = moment(this.seasonObj.toDate)
      }, 100);
    }
    this.seasonMasterModal.show();
  }

  addPageSizeData(event) {
    this.pageNo = 1;
    this.pageSize = event;
    this.getSeasonList();
  }

  pageNumber(event) {
    this.pageNo = event
    this.getSeasonList();
  }

  trackBy(index: number, item: Season): number {
    return item.id;
  }

  onSaveSeason() {

    if (this.seasonGroup.invalid) {
      this.seasonGroup.markAllAsTouched();
      return;
    }
    
    this.seasonObj.fromDate = (this.seasonGroup.get('fromDate').value as Moment).format('2000-MM-DD 00:00:00')
    this.seasonObj.toDate = (this.seasonGroup.get('toDate').value as Moment).format('2000-MM-DD 00:00:00')

    // let date = new Date(this.seasonObj.tempAdvDate.year, this.seasonObj.tempAdvDate.month - 1, this.seasonObj.tempAdvDate.day)
    // this.seasonObj.advanceDate = new DatePipe('en-US').transform(date, 'YYYY-MM-dd 00:00:00')

    this.seasonObj.advanceDate = (this.seasonObj.tempAdvDate as Moment).format('2000-MM-DD 00:00:00');

    let param = this.utilsService.trimObjectValues(Serialize(this.seasonObj));

    this.utilsService.postMethodAPI(true, this.utilsService.serverVariableService.SEASON_SAVE_EDIT_DELETE, param, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.seasonMasterModal.hide();
        this.getSeasonList();
      }
    })

  }

  openDeleteSeasonModal(obj: Season) {
    this.seasonObj = Serialize(obj)
    this.deleteSeasonMasterModal.show();
  }

  deleteSeason() {

    this.utilsService.deleteMethodAPI(true, this.utilsService.serverVariableService.SEASON_SAVE_EDIT_DELETE + `?id=${this.seasonObj.id}`, {}, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.deleteSeasonMasterModal.hide();
        if(!this.pagination?.first && this.pagination?.last && this.pagination?.numberOfElements === 1) {
          this.pageNo = this.pageNo - 1
        }
        this.getSeasonList();
      }
    })
  }

  // Select Deselect 

  selectAll() {
    if (this.flagForSelectAll === true) {
      this.selectedIds = new Array<string>();
    }
    const obj = this.seasonList.filter((val, index) => {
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
    this.seasonList.filter((val, index) => {
      if (val['isSelected'] === false) {
        flag = false;
        return;
      }
    });
    return flag;
  }

  // sorting 

  onSortTH(key) {

    if (this.utilsService.isEmptyObjectOrNullUndefined(this.seasonList)) {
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
    this.getSeasonList();
  }

  // status 

  onChangeStatus(item: Season, value, index) {

    this.utilsService.putMethodAPI(true, this.utilsService.serverVariableService.SEASON_STATUS_CHANGE + `${item.id}/${value}`, {}, '', (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response.data)) {
        this.seasonList[index].isActive = value
      } else {
        this.seasonList[index].isActive = !value
      }
      if(!this.pagination?.first && this.pagination?.last && this.pagination?.numberOfElements === 1 && this.activeFlag) {
        this.pageNo = this.pageNo - 1
      }
      this.getSeasonList()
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
    this.getSeasonList();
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

    this.utilsService.exportReport(param, this.utilsService.serverVariableService.SEASON_EXPORT).subscribe((data: any) => {
      saveAs(new Blob([data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), 'Season Sheet');
    });
  }

  changeDate(): void {
    const dateControl = this.seasonGroup.get('date');
    if (this.seasonObj.date && this.seasonObj.date.length > 0) {
      dateControl?.setValidators([Validators.required]);
    } else {
      dateControl?.setValidators([]);
    }
    dateControl?.updateValueAndValidity();
  }

  openDatepicker() {
    if(!this.pickerDirective.picker.isShown) {
      this.pickerDirective.open();
    } else this.pickerDirective.hide()
  }
}
