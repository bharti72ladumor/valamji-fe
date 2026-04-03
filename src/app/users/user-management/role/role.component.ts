import { Component, computed, OnInit } from '@angular/core';
import { createArraySignal, initObj } from '@libs';
import { RolePagination } from '@modal/request/RolePagination';
import { Role } from '@modal/Role';
import { UtilsService } from '@service/utils.service';
import { Serialize, Deserialize } from 'cerialize';
import { saveAs } from 'file-saver';
import { debounceTime, distinctUntilChanged } from 'rxjs';
import { activeInactiveStatus, ROLES } from 'src/app/shared/constants/constant';
declare var window: any;

@Component({
  selector: 'app-role',
  templateUrl: './role.component.html',
  styleUrls: ['./role.component.scss']
})
export class RoleComponent implements OnInit {

  activeInactiveStatus = activeInactiveStatus
  deleteRoleMasterModal: any;
  roleDuplicateModal: any;

  enumForSortOrder = this.utilsService.enumForSortOrder;
  rolesTH: any[] = []
  paginationRequest = new RolePagination();
  rolesList = createArraySignal<Role>([]);
  filteredList = computed(() => this.rolesList.get().filter(item => item.isSelected).map(item => item.id))
  checkIfAllSelected = computed(() => this.rolesList.get().every(item => item.isSelected));
  rolesListEmpty = computed(() => this.rolesList.get().length === 0);
  rolesObj = new Role();

  constructor(public utilsService: UtilsService) {
    this.rolesTH = ROLES
  }

  ngOnInit(): void {

    this.paginationRequest.searchSubject.pipe(debounceTime(300), distinctUntilChanged()).subscribe((res: string) => {
      this.paginationRequest.pageNo = 1;
      // this.paginationRequest.pageSize = '100';
      this.paginationRequest.searchText = null;
      this.paginationRequest.searchText = res;
      this.getAllRoles();
    });

    this.getAllRoles();


    this.deleteRoleMasterModal = new window.bootstrap.Modal(
      document.getElementById('deleteRoleMasterModal')
    );

    this.roleDuplicateModal = new window.bootstrap.Modal(
      document.getElementById('roleDuplicateModal')
    );
  }

  getAllRoles() {

    let ls_param = null
    ls_param = JSON.parse(localStorage.getItem('param'))

    if (!this.utilsService.isNullUndefinedOrBlank(ls_param)) {
      if (ls_param.pageName === 'role') {
          this.paginationRequest.pageNo = ls_param.pageNo,
          this.paginationRequest.pageSize = ls_param.pageSize,
          this.paginationRequest.sortOrder = ls_param.sortOrder
          this.paginationRequest.sortColumn = ls_param.sortColumn,
          this.paginationRequest.searchText = ls_param.searchText,
          this.paginationRequest.isActive = ls_param.isActive
      }
    }

    this.paginationRequest.flagForSelectAll = false;
    this.utilsService.postMethodAPI(false, this.utilsService.serverVariableService.ROLES_LISTING, Serialize(this.paginationRequest), (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.rolesList.set(Deserialize(response.content, Role));
        this.paginationRequest.totalData = response.totalElements;
        this.paginationRequest.pagination = response;
        localStorage.removeItem('param')
      } else {
        this.rolesList.set([]);
      }
    })
  }

  addPageSizeData(event) {
    this.paginationRequest.pageNo = 1;
    this.paginationRequest.pageSize = event;
    this.getAllRoles();
  }

  pageNumber(event) {
    this.paginationRequest.pageNo = event
    this.getAllRoles();
  }

  trackBy(index: number, item: Role): number {
    return item.id;
  }

  // Select Deselect 
  selectAll($event: any) {
    for (const item of this.rolesList.get()) {
      const index = this.rolesList.get().indexOf(item);
      this.selectUnselect(index, $event);
    }
  }

  selectUnselect(index: number, $event: any) {
    this.rolesList.updateAt(index, item => initObj(Role, { ...item, isSelected: $event }));
    this.paginationRequest.flagForSelectAll = this.checkIfAllSelected();
  }


  // sorting 
  onSortTH(key) {

    if (this.utilsService.isEmptyObjectOrNullUndefined(this.rolesList.get())) {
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
    this.getAllRoles();
  }

  // status 
  onChangeStatus(item: Role, value: boolean, index: number) {

    this.utilsService.putMethodAPI(true, this.utilsService.serverVariableService.ROLES_STATUS_CHANGE + `${item.id}`, {}, '', (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response.data)) {
        this.rolesList.updateAt(index, item => initObj(Role, { ...item, isActive: value }));
      } else {
        this.rolesList.updateAt(index, item => initObj(Role, { ...item, isActive: !value }));
      }
      if(!this.paginationRequest.pagination?.first && this.paginationRequest.pagination?.last && this.paginationRequest.pagination?.numberOfElements === 1 && this.paginationRequest.isActive) {
        this.paginationRequest.pageNo = this.paginationRequest.pageNo - 1
      }
      this.getAllRoles()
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
    this.getAllRoles();
  }

  // export 
  exportReport() {

    const param = {
      ids: this.filteredList(),
      isActive: this.paginationRequest.isActive,
      searchText: this.paginationRequest.searchText,
      sortOrder: this.paginationRequest.sortOrder,
      sortColumn: this.paginationRequest.sortColumn,
    }

    this.utilsService.exportReport(param, this.utilsService.serverVariableService.ROLES_EXPORT).subscribe((data: any) => {
      saveAs(new Blob([data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), 'Roles Sheet');
    });
  }

  //delete 
  openDeleteRoleModal(obj: Role) {
    this.rolesObj = Serialize(obj)
    this.deleteRoleMasterModal.show();
  }

  deleteRole() {

    this.utilsService.deleteMethodAPI(true, this.utilsService.serverVariableService.ROLES_SAVE_EDIT_DELETE + `?id=${this.rolesObj.id}`, {}, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.deleteRoleMasterModal.hide();
        if (!this.paginationRequest.pagination?.first && this.paginationRequest.pagination?.last && this.paginationRequest.pagination?.numberOfElements === 1) {
          this.paginationRequest.pageNo = this.paginationRequest.pageNo - 1
        }
        this.getAllRoles();
      }
    })
  }

  //clone
  openCloneRole(obj: Role) {
    this.rolesObj = Serialize(obj)
    this.roleDuplicateModal.show();
  }

  cloneRole() {

    this.utilsService.putMethodAPI(true, this.utilsService.serverVariableService.ROLES_CLONE + `${this.rolesObj.id}`, null, null, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.roleDuplicateModal.hide();
        this.getAllRoles();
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
      pageName: 'role'
    }
    localStorage.setItem('param', JSON.stringify(param))
  }

}
