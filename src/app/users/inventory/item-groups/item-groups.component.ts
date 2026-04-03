import { Component, OnInit, OnDestroy } from '@angular/core';
import { Category } from '@modal/Category';
import { ItemGroup } from '@modal/ItemGroup';
import { ItemGroupPagination } from '@modal/request/ItemGroupPagination';
import { UtilsService } from '@service/utils.service';
import { Serialize, Deserialize } from 'cerialize';
import { saveAs } from 'file-saver';
import { debounceTime, distinctUntilChanged } from 'rxjs';
import { activeInactiveStatus, ITEM_GROUP } from 'src/app/shared/constants/constant';
declare var window: any;

@Component({
  selector: 'app-item-groups',
  templateUrl: './item-groups.component.html',
  styleUrls: ['./item-groups.component.css']
})
export class ItemGroupsComponent implements OnInit, OnDestroy {

  activeInactiveStatus = activeInactiveStatus
  deleteItemGroupModal: any;

  enumForSortOrder = this.utilsService.enumForSortOrder;
  itemGroupTH: any[] = []
  selectedIds: any[] = [];
  paginationRequest = new ItemGroupPagination();
  itemGroupList: ItemGroup[] = [];
  itemGroupObj = new ItemGroup();

  //category dropdown
  categoryList: Category[];
  flattenedParentCategory: any[];

  constructor(public utilsService: UtilsService) {
    this.itemGroupTH = ITEM_GROUP
  }

  ngOnInit(): void {

    this.paginationRequest.searchSubject.pipe(debounceTime(300), distinctUntilChanged()).subscribe((res: string) => {
      this.paginationRequest.pageNo = 1;
      this.paginationRequest.searchText = null;
      this.paginationRequest.searchText = res;
      this.getAllItemGroups();
    });

    this.getRequiredData();
    this.getAllItemGroups();

    this.deleteItemGroupModal = new window.bootstrap.Modal(
      document.getElementById('deleteItemGroupModal')
    );
  }

  ngOnDestroy(): void {

  }

  getAllItemGroups() {

    let ls_param = null
    ls_param = JSON.parse(localStorage.getItem('param'))

    if (!this.utilsService.isNullUndefinedOrBlank(ls_param)) {
      if (ls_param.pageName === 'ig') {
        this.paginationRequest.pageNo = ls_param.pageNo,
          this.paginationRequest.pageSize = ls_param.pageSize,
          this.paginationRequest.sortOrder = ls_param.sortOrder
          this.paginationRequest.sortColumn = ls_param.sortColumn,
          this.paginationRequest.searchText = ls_param.searchText,
          this.paginationRequest.isActive = ls_param.isActive,
          this.paginationRequest.categoryId = ls_param.categoryId
      }
    }

    this.paginationRequest.flagForSelectAll = false;
    this.selectedIds = []
    this.utilsService.postMethodAPI(false, this.utilsService.serverVariableService.IG_LISTING, Serialize(this.paginationRequest), (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.itemGroupList = Deserialize(response.content, ItemGroup);
        this.paginationRequest.totalData = response.totalElements;
        this.paginationRequest.pagination = response;
        localStorage.removeItem('param')
      } else {
        this.itemGroupList = [];
      }
    })
  }

  addPageSizeData(event) {
    this.paginationRequest.pageNo = 1;
    this.paginationRequest.pageSize = event;
    this.getAllItemGroups();
  }

  pageNumber(event) {
    this.paginationRequest.pageNo = event
    this.getAllItemGroups();
  }

  trackBy(index: number, item: ItemGroup): number {
    return item.id;
  }

  // Select Deselect 
  selectAll() {
    if (this.paginationRequest.flagForSelectAll === true) {
      this.selectedIds = new Array<string>();
    }
    const obj = this.itemGroupList.filter((val, index) => {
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
    this.itemGroupList.filter((val, index) => {
      if (val['isSelected'] === false) {
        flag = false;
        return;
      }
    });
    return flag;
  }

  // sorting 
  onSortTH(key) {

    if (this.utilsService.isEmptyObjectOrNullUndefined(this.itemGroupList)) {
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
    this.getAllItemGroups();
  }

  // status 
  onChangeStatus(item: ItemGroup, value, index) {

    this.utilsService.putMethodAPI(true, this.utilsService.serverVariableService.IG_CHANGE_STATUS + `${item.id}`, {}, '', (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response.data)) {
        this.itemGroupList[index].isActive = value
      } else {
        this.itemGroupList[index].isActive = !value
      }
      if (!this.paginationRequest.pagination?.first && this.paginationRequest.pagination?.last && this.paginationRequest.pagination?.numberOfElements === 1 && this.paginationRequest.isActive) {
        this.paginationRequest.pageNo = this.paginationRequest.pageNo - 1
      }
      this.getAllItemGroups()
    }, true);
  }

  //Search
  onSearch(event: any) {
    this.paginationRequest.searchSubject.next(event.target.value);
  }

  // active/inactive
  onChangeActive() {
    this.paginationRequest.pageNo = 1;
    this.getAllItemGroups();
  }

  // export 
  exportReport() {

    const param = {
      ids: this.selectedIds ? this.selectedIds : [],
      isActive: this.paginationRequest.isActive,
      searchText: this.paginationRequest.searchText,
      sortOrder: this.paginationRequest.sortOrder,
      sortColumn: this.paginationRequest.sortColumn,
    }

    this.utilsService.exportReport(param, this.utilsService.serverVariableService.IG_EXPORT).subscribe((data: any) => {
      saveAs(new Blob([data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), 'Item Group Sheet');
    });
  }

  //delete 
  openDeleteItemGroup(obj: ItemGroup) {
    this.itemGroupObj = Serialize(obj)
    this.deleteItemGroupModal.show();
  }

  deleteItemGroup() {

    this.utilsService.deleteMethodAPI(true, this.utilsService.serverVariableService.IG_SAVE_EDIT_DELETE + `?id=${this.itemGroupObj.id}`, {}, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.deleteItemGroupModal.hide();
        if (!this.paginationRequest.pagination?.first && this.paginationRequest.pagination?.last && this.paginationRequest.pagination?.numberOfElements === 1) {
          this.paginationRequest.pageNo = this.paginationRequest.pageNo - 1
        }
        this.getAllItemGroups();
      }
    })
  }

  // getRequiredData() {
  //   this.paginationRequest.dropdown = [];
  //   this.utilsService.getMethodAPI(false, this.utilsService.serverVariableService.CATEGORY_DROPDOWN, null, (response) => {
  //     if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
  //       this.paginationRequest.dropdown = response.category;
  //     }
  //   })
  // }

  getRequiredData() {
    this.categoryList = [];
    this.utilsService.getMethodAPI(false, this.utilsService.serverVariableService.IG_DROPDOWN, null, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.categoryList = (response?.category);
        setTimeout(() => {
          this.getParentCategory();
        }, 150);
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
      categoryId: this.paginationRequest.categoryId,
      pageName: 'ig'
    }
    localStorage.setItem('param', JSON.stringify(param))
  }

  //// category dropdown
  modifyParentResponse(category: any[]) {
    let flatList = [];
    for (let parent of (category || [])) {
      parent.className = "ng-select-option-" + (parent.index + 1);
      flatList.push(parent);
      if (parent.categoryList && parent.categoryList.length > 0) {
        let data = (parent.categoryList || []).filter(p => p.index < 4);
        for (let d of data) {
          d.className = "ng-select-option-" + (d.index + 1);
          d.isChild = true;
        }
        flatList = flatList.concat(this.modifyParentResponse(data));
      }
    }
    return flatList;
  }

  getParentCategory() {
    let data = this.assignCategoryIndex(this.categoryList)
    data = (data || []).filter(list => list.index == 0);
    this.flattenedParentCategory = this.modifyParentResponse(data);
  }

  assignCategoryIndex(categories: Category[], depth: number = 0): any[] {
    return categories.map((category) => {
      category.index = depth;
      if (category.categoryList && category.categoryList.length > 0) {
        category.categoryList = this.assignCategoryIndex(category.categoryList, depth + 1);
      }
      return category;
    });
  }
}
