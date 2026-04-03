import { Component, OnInit, ViewChild, ElementRef } from "@angular/core";
import { FormGroup, FormBuilder, Validators } from "@angular/forms";
import { ActivatedRoute } from "@angular/router";
import { Category } from "@modal/Category";
import { HsnCode } from "@modal/HsnCode";
import { ItemGroup, ItemGroupDocs } from "@modal/ItemGroup";
import { UtilsService } from "@service/utils.service";
import { Deserialize, Serialize } from "cerialize";
declare var window: any;

@Component({
  selector: 'app-new-item-group',
  templateUrl: './new-item-group.component.html',
  styleUrls: ['./new-item-group.component.css']
})
export class NewItemGroupComponent implements OnInit {

  @ViewChild('doc') doc: ElementRef;

  itemGroupId: number;
  itemGroupForm: FormGroup;
  itemGroupObj = new ItemGroup();

  dropdown: any;

  //HSN
  showHsnModal: boolean = false
  hsnGroup: FormGroup;
  hsnObj = new HsnCode();
  gstSlabDropdown: any[] = [];
  itemHsnMasterModal: any;

  //category add
  @ViewChild('flag') flag: ElementRef;
  selectedFlag: File;
  showCategoryModal: boolean = false
  categoryObj = new Category();
  categoryGroup: FormGroup;
  categoryMasterModal: any;

  categoryList: Category[];
  isExpandedIDs: any[] = [];
  flattenedParentCategory: any[];

  constructor(public utilsService: UtilsService, private fb: FormBuilder, private route: ActivatedRoute) { }

  ngOnInit() {

    this.itemGroupObj.isActive = true;
    this.itemGroupId = Number(this.route.snapshot.paramMap.get('id'));
    this.itemGroup();
    if (this.itemGroupId) {
      this.getDataByID();
    }
    else {
      this.getRequiredData();
    }
    //hsn
    this.hsnFormGroup();
    this.itemHsnMasterModal = new window.bootstrap.Modal(
      document.getElementById('itemHsnMasterModal')
    );

    //category
    this.categoryGroup = this.fb.group({
      name: ['', Validators.compose([Validators.required])],
      note: [''],
      status: [true]
    })
    this.categoryMasterModal = new window.bootstrap.Modal(
      document.getElementById('categoryMasterModal')
    );

    document.getElementById('categoryMasterModal').addEventListener('shown.bs.modal', () => {
      document.getElementById('f1').focus();
    });

    document.getElementById('categoryMasterModal').addEventListener('hidden.bs.modal', () => {
      this.showCategoryModal = false;
    });

    //
    document.getElementById('itemHsnMasterModal').addEventListener('shown.bs.modal', () => {
      document.getElementById('f').focus();
    });

    document.getElementById('itemHsnMasterModal').addEventListener('hidden.bs.modal', () => {
      this.showHsnModal = false;
    });
  }

  itemGroup() {
    this.itemGroupForm = this.fb.group({
      name: ['', Validators.compose([Validators.required, Validators.pattern(this.utilsService.validationService.PATTERN_FOR_ALPHANUMERIC_WITH_SPECIAL_CHAR)])],
      category: [null],
      hsn: [null],
      status: [true, Validators.required],
    });
  }

  getDataByID() {
    this.utilsService.getMethodAPI(false, this.utilsService.serverVariableService.IG_DATA_BY_ID + `?id=${this.itemGroupId}`, {}, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.itemGroupObj = Deserialize(response, ItemGroup);
        this.itemGroupObj.itemGroupDocs = Deserialize((response.itemGroupDocs || []), ItemGroupDocs)
        if (this.itemGroupObj?.hsnCodeMaster?.id) {
          this.itemGroupObj.hsnCodeId = Serialize(this.itemGroupObj.hsnCodeMaster.id)
        }
        if (this.itemGroupObj?.category?.id) {
          this.itemGroupObj.categoryId = Serialize(this.itemGroupObj.category.id)
        }
        this.getRequiredData();
      }
    })
  }

  getRequiredData() {
    this.dropdown = [];
    this.utilsService.getMethodAPI(false, this.utilsService.serverVariableService.IG_DROPDOWN, null, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.dropdown = response;
        this.dropdown.hsn_code = this.dropdown.hsn_code ? this.utilsService.transformDropdownItems(this.dropdown.hsn_code) : [];
        this.categoryList = (response?.category);
        setTimeout(() => {
          this.dropdown.hsn_code = this.utilsService.filterIsActiveMultipleLV(this.dropdown.hsn_code, this.itemGroupObj.hsnCodeId ? this.itemGroupObj.hsnCodeId : null);
          this.getParentCategory();
        }, 150);
      }
    })
  }

  flattenCategories(categories: Category[], result: Category[] = []): Category[] {
    categories.forEach(category => {
      result.push(category);
      if (category.categoryList) {
        this.flattenCategories(category.categoryList, result);
      }
    });

    return result;
  }

  // clearAll
  clearAll(isHsn: boolean) {
    if(isHsn) {
      this.itemGroupObj.hsnCodeId = []
    }
  }

  // documents

  onSelectAttachments(event): void {

    let selectedFiles: FileList | null = null;
    if (event.type === 'drop') {
      event.preventDefault();
      selectedFiles = event.dataTransfer?.files;
    }

    if (event.type === 'dragover') {
      event.preventDefault();
    }

    if (event.type === 'change') {
      selectedFiles = event.target.files;
      event.preventDefault();
    }

    if (event.type === 'paste') {
      event.preventDefault();
      const items = (event.clipboardData.items);
      const dataTransfer = new DataTransfer();

      for (const item of items) {
        if (item.type.indexOf('image') === 0) {
          const blob = item.getAsFile();
          const fileName = blob?.name;
          if (blob !== null && fileName) {
            const fileName = `${Date.now()}-image.${item.type.split('/')[1]}`;
            const fileFromBlob = new File([blob], fileName, { type: item.type });
            dataTransfer.items.add(fileFromBlob);
          }
        }
      }
      selectedFiles = dataTransfer.files;
    }

    if (!selectedFiles || selectedFiles.length === 0) {
      return;
    }

    const max_file_size = 5242880;

    Array.from(selectedFiles).forEach((file: File) => {
      const ext = file.name.substr(file.name.lastIndexOf('.') + 1).toLowerCase();

      if (['jpeg', 'png', 'jpg', 'jfif', 'm4v', 'mp4', 'webp', 'avif'].includes(ext)) {
        if (file.size > max_file_size) {
          this.utilsService.toasterService.error(this.utilsService.validationService.IMAGE_MAX_FILE_SIZE);
        } else {
          let fileUrl = URL.createObjectURL(file);
          let fileData = null;
          if (this.utilsService.isImage(file.name)) {
            fileData = {
              id: null,
              file: file,
              isMarkDefault: (this.itemGroupObj.itemGroupDocs.every(doc => doc.isMarkDefault === false)) ? true : false,
              originalName: file.name,
              formattedName: fileUrl,
            };
          }
          if (this.utilsService.isMedia(file.name)) {
            fileData = {
              id: null,
              file: file,
              isMarkDefault: false,
              originalName: file.name,
              formattedName: fileUrl,
            };
          }

          if(this.itemGroupObj?.itemGroupDocs.length >= 10) {
            this.utilsService.toasterService.error('You have exceeded the file upload limit of 10', '', {
              positionClass: 'toast-top-right',
              closeButton: true,
              timeOut: 10000
            });
            selectedFiles = null;
            return;
          }

          this.itemGroupObj?.itemGroupDocs.push(fileData);
          selectedFiles = null;
        }
      } else {
        this.utilsService.toasterService.error(this.utilsService.validationService.IMAGE_INVALID_EXTENSION);
      }
    });

  }

  removeAttachment(i: number, file) {
    if(this.doc?.nativeElement) {
      this.doc.nativeElement.value = "";
    }
    this.itemGroupObj.itemGroupDocs.splice(i, 1)
    if (file.id) {
      this.itemGroupObj.deletedDocsID.push(file.id)
    }  
  }

  onPrimaryChange(currentIndex: number) {
    const obj = this.itemGroupObj.itemGroupDocs.map((request, index) => {
      request.isMarkDefault = (index === currentIndex);
    });
  }


  //Save itemgroup
  onSave() {

    const formData = new FormData();
    if (this.itemGroupForm.invalid) {
      this.itemGroupForm.markAllAsTouched();
      return;
    }

    const noMarkAsPrimary = this.itemGroupObj.itemGroupDocs.every(v => !v.isMarkDefault)

    if (this.itemGroupObj.itemGroupDocs.length === 0) {
      this.utilsService.toasterService.error('Minimum one image is required to save item group.', '', {
        positionClass: 'toast-top-right',
        closeButton: true,
        timeOut: 10000
      });
      return;
    }

    if (noMarkAsPrimary) {
      this.utilsService.toasterService.error('Minimum one image with Marked As default is required', '', {
        positionClass: 'toast-top-right',
        closeButton: true,
        timeOut: 10000
      });
      return;
    }

    let fileRes = {}

    const obj = this.itemGroupObj.itemGroupDocs.filter(a => !a.id).map((v, i) => {
      if(v.file) {
        if(v.isMarkDefault) {
          fileRes[i] = v.file.name;
          formData.set('itemsReqs', JSON.stringify(fileRes));
        }
        formData.append('itemGroupImg', v.file);
      }
    })

    this.itemGroupObj.itemGroupDocs.map((v,i) => {
      if(!v.file) {
        if(v.isMarkDefault) {
          formData.set('itemsGroupImageId', JSON.stringify(v.id));
        }
      }
    })

    formData.set('itemGroupInfo', JSON.stringify(Serialize(this.itemGroupObj)));
    this.utilsService.postMethodAPI(true, this.utilsService.serverVariableService.IG_SAVE_EDIT_DELETE, formData, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.utilsService.redirectTo('/users/inventory/item-group/')
      }
    })

  }

  //HSN CODE 
  hsnFormGroup() {
    this.hsnGroup = this.fb.group({
      hsn_code: ['', Validators.compose([Validators.required, Validators.pattern(this.utilsService.validationService.PATTERN_FOR_ALPHABATES_NUMBER_AND_SPACE_DOT)])],
      slab: ['', Validators.compose([Validators.required])],
      description: [''],
    })
  }

  getHSNRequiredData() {

    this.gstSlabDropdown = []

    this.utilsService.getMethodAPI(false, this.utilsService.serverVariableService.HSN_DROPDOWN_DATA, null, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.gstSlabDropdown = response.gst_slab;
        this.gstSlabDropdown = this.gstSlabDropdown ? this.utilsService.transformDropdownItems(this.gstSlabDropdown) : [];
        this.gstSlabDropdown = this.utilsService.filterIsActiveLV(this.gstSlabDropdown, this.hsnObj.taxId ? this.hsnObj.taxId : null);
      }
    })
  }

  openAddEditModal() {
    this.showHsnModal = true;
    this.hsnObj = new HsnCode();
    this.hsnGroup.reset();
    this.getHSNRequiredData();
    setTimeout(() => {
      this.hsnObj.isActive = true;
    }, 100);

    this.itemHsnMasterModal.show();
  }

  onSaveHsnCode() {

    if (this.hsnGroup.invalid) {
      this.hsnGroup.markAllAsTouched();
      return;
    }

    this.hsnObj.taxesComplianceId = Serialize(this.hsnObj.taxId)
    let param = this.utilsService.trimObjectValues(Serialize(this.hsnObj));
    param['isActive'] = true
    this.utilsService.postMethodAPI(true, this.utilsService.serverVariableService.HSN_SAVE_EDIT_DELETE, param, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.itemHsnMasterModal.hide();
        this.getRequiredData();
      }
    })

  }

  //CATEGORY
  openAddEditModalC() {
    this.showCategoryModal = true;
    if (this.flag?.nativeElement) {
      this.flag.nativeElement.value = "";
    }
    this.categoryObj = new Category();
    this.categoryGroup.reset();

    setTimeout(() => {
      this.categoryObj.isActive = true;
    }, 100);
    this.categoryMasterModal.show();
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
    this.flattenedParentCategory = this.flattenedParentCategory ? this.utilsService.transformDropdownItems(this.flattenedParentCategory) : [];
    this.flattenedParentCategory = this.utilsService.filterIsActive(this.flattenedParentCategory, this.itemGroupObj.categoryId ? this.itemGroupObj.categoryId : null);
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

  //
  openLink(link, newUpload: any) {
    const filePreview = link ? `${this.utilsService.imgPath}${link}` : null

    if (!this.utilsService.isEmptyObjectOrNullUndefined(newUpload)) {
      window.open(newUpload, "_blank");
      return;
    }

    if (!this.utilsService.isEmptyObjectOrNullUndefined(filePreview)) {
      window.open(filePreview, "_blank");
      return;
    }
  }


}
