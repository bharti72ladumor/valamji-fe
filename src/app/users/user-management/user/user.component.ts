import { Component, OnInit } from '@angular/core';
import { UserPagination } from '@modal/request/UserPagination';
import { User } from '@modal/User';
import { UtilsService } from '@service/utils.service';
import { Serialize, Deserialize } from 'cerialize';
import { saveAs } from 'file-saver';
import { debounceTime, distinctUntilChanged } from 'rxjs';
import { activeInactiveStatus, USERS } from 'src/app/shared/constants/constant';
declare var window: any;

@Component({
  selector: 'app-user',
  templateUrl: './user.component.html',
  styleUrls: ['./user.component.scss']
})
export class UserComponent implements OnInit {

  activeInactiveStatus = activeInactiveStatus
  userActiveModal: any;
  userDeleteModal: any;

  dropdown: any;
  enumForSortOrder = this.utilsService.enumForSortOrder;
  usersTH: any[] = []
  selectedIds: any[] = [];
  paginationRequest = new UserPagination();
  usersList: User[] = [];
  usersObj = new User();
  selectedUser = {
    value: null,
    index: null
  }

  constructor(public utilsService: UtilsService) {
    this.usersTH = USERS
  }

  ngOnInit(): void {

    this.paginationRequest.searchSubject.pipe(debounceTime(300), distinctUntilChanged()).subscribe((res: string) => {
      this.paginationRequest.pageNo = 1;
      // this.paginationRequest.pageSize = '100';
      this.paginationRequest.name = null;
      this.paginationRequest.name = res;
      this.getAllUsers();
    }); 

    this.getAllUsers();
    this.getRequiredData();

    this.userActiveModal = new window.bootstrap.Modal(
      document.getElementById('userActiveModal')
    );

    this.userDeleteModal = new window.bootstrap.Modal(
      document.getElementById('userDeleteModal')
    );
  }

  getAllUsers() {

    let ls_param = null
    ls_param = JSON.parse(localStorage.getItem('param'))

    if (!this.utilsService.isNullUndefinedOrBlank(ls_param)) {
      if (ls_param.pageName === 'user') {
          this.paginationRequest.pageNo = ls_param.pageNo,
          this.paginationRequest.pageSize = ls_param.pageSize,
          this.paginationRequest.sortOrder = ls_param.sortOrder
          this.paginationRequest.sortColumn = ls_param.sortColumn,
          this.paginationRequest.searchText = ls_param.searchText,
          this.paginationRequest.isActive = ls_param.isActive,
          this.paginationRequest.idOfRole = ls_param.idOfRole,
          this.paginationRequest.idOfDepartment = ls_param.idOfDepartment
          this.paginationRequest.idOfBranch = ls_param.idOfBranch
          this.paginationRequest.idOfWareHouse = ls_param.idOfWarehouse
      }
    }

    this.paginationRequest.flagForSelectAll = false;
    this.selectedIds = []
    this.utilsService.postMethodAPI(false, this.utilsService.serverVariableService.USER_LISTING, Serialize(this.paginationRequest), (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.usersList = Deserialize(response.content, User);
        this.paginationRequest.totalData = response.totalElements;
        this.paginationRequest.pagination = response;
        localStorage.removeItem('param')

        for(const item in this.usersList) {
          this.usersList[item].branchNames = this.usersList[item].branchNames ? this.usersList[item].branchNames.split(',') : [];
        }
        
      } else {
        this.usersList = [];
      }
    })
  }

  getRequiredData() {
    this.dropdown = null;
    this.utilsService.postMethodAPI(false, this.utilsService.serverVariableService.USER_DATA_BY_ID, null, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.dropdown = response;
        // this.dropdown.roles = this.dropdown?.roles ? this.utilsService.transformDropdownItems(this.dropdown?.roles) : [];
        // this.dropdown.departments = this.dropdown?.departments ? this.utilsService.transformDropdownItems(this.dropdown?.departments) : [];
        // this.dropdown.branches = this.dropdown?.branches ? this.utilsService.transformDropdownItems(this.dropdown?.branches) : [];
        // //
        // this.dropdown.departments = this.utilsService.filterIsActive(this.dropdown?.departments, null);
        // this.dropdown.roles = this.utilsService.filterIsActive(this.dropdown?.roles, null);
      }
    })
  }

  addPageSizeData(event) {
    this.paginationRequest.pageNo = 1;
    this.paginationRequest.pageSize = event;
    this.getAllUsers();
  }

  pageNumber(event) {
    this.paginationRequest.pageNo = event
    this.getAllUsers();
  }

  trackBy(index: number, item: User): number {
    return item.id;
  }

  //mark as absent
  openMarkAsAbsentModal(item: User, value, index) {
    this.usersObj = (item);
    this.selectedUser.value = value;
    this.selectedUser.index = index;
    this.userActiveModal.show();
  }

  markAsAbsent() {
    this.utilsService.putMethodAPI(true, this.utilsService.serverVariableService.USER_MARK_AS_ABSENT + `${this.usersObj.id}`, {}, '', (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response.data)) {
        this.usersList[this.selectedUser.index].isAbsent = this.selectedUser.value
      } else {
        this.usersList[this.selectedUser.index].isAbsent = !this.selectedUser.value
      }
      this.userActiveModal.hide();
      this.getAllUsers()
    }, true);
  }

  // Select Deselect 
  selectAll() {
    if (this.paginationRequest.flagForSelectAll === true) {
      this.selectedIds = new Array<string>();
    }
    const obj = this.usersList.filter((val, index) => {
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
    this.usersList.filter((val, index) => {
      if (val['isSelected'] === false) {
        flag = false;
        return;
      }
    });
    return flag;
  }

  // sorting 
  onSortTH(key) {

    if (this.utilsService.isEmptyObjectOrNullUndefined(this.usersList)) {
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
    this.getAllUsers();
  }

  // status 
  onChangeStatus(item: User, value, index) {

    this.utilsService.putMethodAPI(true, this.utilsService.serverVariableService.USER_STATUS_CHANGE + `${item.id}`, {}, '', (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response.data)) {
        this.usersList[index].isActive = value
      } else {
        this.usersList[index].isActive = !value
      }
      if(!this.paginationRequest.pagination?.first && this.paginationRequest.pagination?.last && this.paginationRequest.pagination?.numberOfElements === 1 && this.paginationRequest.isActive) {
        this.paginationRequest.pageNo = this.paginationRequest.pageNo - 1
      }
      this.getAllUsers()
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
    this.getAllUsers();
  }

  // export 
  exportReport() {

    const param = {
      ids: this.selectedIds ? this.selectedIds : [],
      isActive: this.paginationRequest.isActive,
      searchText: this.paginationRequest.name,
      idOfDepartment: this.paginationRequest.idOfDepartment,
      idOfRole: this.paginationRequest.idOfRole,
      sortOrder: this.paginationRequest.sortOrder,
      sortColumn: this.paginationRequest.sortColumn,
      idOfBranch: this.paginationRequest.idOfBranch,
      idOfWarehouse: this.paginationRequest.idOfWareHouse,
    }

    this.utilsService.exportReport(param, this.utilsService.serverVariableService.USER_EXPORT).subscribe((data: any) => {
      saveAs(new Blob([data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), 'Users Sheet');
    });
  }

  //clear filters
  onClearFilters() {
    this.paginationRequest.name = null;
    this.paginationRequest.idOfBranch = null
    this.paginationRequest.idOfWareHouse = null
    this.paginationRequest.idOfDepartment = null;
    this.paginationRequest.idOfRole = null;
    this.paginationRequest.isActive = null;
    this.getAllUsers();
  }

  // delete
  openDeleteUser(item: User) {
    this.usersObj = Serialize(item)
    this.userDeleteModal.show()
  }

  deleteUser() {
    this.utilsService.deleteMethodAPI(true, this.utilsService.serverVariableService.USER_SAVE_EDIT_DELETE + `?id=${this.usersObj.id}`, {}, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.userDeleteModal.hide();
        if(!this.paginationRequest.pagination?.first && this.paginationRequest.pagination?.last && this.paginationRequest.pagination?.numberOfElements === 1) {
          this.paginationRequest.pageNo = this.paginationRequest.pageNo - 1
        }
        this.getAllUsers();
      }
    })
  }

  redirectToDetails() {
    let param = null;
    param = {
      pageNo: this.paginationRequest.pageNo,
      pageSize: this.paginationRequest.pageSize,
      sortOrder: this.paginationRequest.sortOrder,
      sortColumn: this.paginationRequest.sortColumn,
      searchText: this.paginationRequest.searchText,
      isActive: this.paginationRequest.isActive,
      idOfRole: this.paginationRequest.idOfRole,
      idOfDepartment: this.paginationRequest.idOfDepartment,
      idOfBranch: this.paginationRequest.idOfBranch,
      idOfWarehouse: this.paginationRequest.idOfWareHouse,
      pageName: 'user'
    }
    localStorage.setItem('param', JSON.stringify(param))
  }
}
