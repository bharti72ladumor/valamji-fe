import { Component, OnInit } from '@angular/core';
import { EnumForItemUpload } from '@enums/EnumForItemUpload.enum';
import { environment } from '@env/environment';
import { UtilsService } from '@service/utils.service';
import { Serialize } from 'cerialize';
import { saveAs } from 'file-saver';

@Component({
  selector: 'app-items-import',
  templateUrl: './items-import.component.html',
  styleUrls: ['./items-import.component.scss']
})
export class ItemsImportComponent implements OnInit {

  fileObj: any;
  enumForStep = EnumForItemUpload
  selectedStep: string = this.enumForStep.CONFIGURE

  errorsList: any[] = [];
  blob: Blob;
  isSuccess: boolean = false;

  constructor(public utilsService: UtilsService) { }

  ngOnInit(): void {
  }

  onSelectItemSheet(event): void {

    let selectedFile: File = null;
    if (event.type === 'drop') {
      event.preventDefault();
      selectedFile = event.dataTransfer?.files[0];
    }

    if (event.type === 'dragover') {
      event.preventDefault();
    }

    if (event.type === 'change') {
      selectedFile = event.target.files[0];
    }

    if (selectedFile) {
      let fileData = null;
      const reader = new FileReader();
      const max_file_size = 5242880;
      if (selectedFile) {
        const ext = selectedFile.name.substr(selectedFile.name.lastIndexOf('.') + 1);
        const ext1 = (ext).toLowerCase();

        if (ext1 === 'xlsx' || ext1 === 'xls') {
          if (max_file_size < selectedFile.size) {
            this.utilsService.toasterService.error(this.utilsService.validationService.EXCEL_MAX_FILE)
          } else {
            const fileUrl = URL.createObjectURL(selectedFile);
            fileData = {
              fileName: fileUrl,
              selectedFile,
              name: selectedFile.name
            };
            this.fileObj = fileData;
          }
        } else {
          this.utilsService.toasterService.error(this.utilsService.validationService.EXCEL_REQUIRED)
        }
      }

    }
  }

  onSaveItemFromSheet() {
    this.isSuccess = false;
    this.errorsList = [];
    const formData = new FormData();
    formData.set('file', this.fileObj?.selectedFile);

    this.utilsService.postMethodAPI(false, this.utilsService.serverVariableService.ITEM_IMPORT, formData, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response.data)) {

        //Error

        if (!response.data.isSuccess) {
          this.utilsService.toasterService.error(response.message, '', {
            positionClass: 'toast-top-right',
            closeButton: true,
            timeOut: 10000
          });
          this.errorsList = Serialize(response.data.errors)
          this.removeFile();
          return;
        }

        //Valid

        if (response.data.isSuccess) {
          this.isSuccess = true;
          this.utilsService.redirectTo('/users/inventory/items/')
          this.utilsService.toasterService.success(response.message, '', {
            positionClass: 'toast-top-right',
            closeButton: true,
            timeOut: 10000
          });
        }
      }
    }, true)
  }

  removeFile() {
    if (!this.utilsService.isNullUndefinedOrBlank(this.fileObj)) {
      if (this.fileObj?.fileName) {
        this.fileObj.fileName = null;
        this.fileObj.selectedFile = null;
        this.fileObj = null;
      }
    }
  }

  onNextStep() {
    if (this.utilsService.isEmptyObjectOrNullUndefined(this.fileObj)) {
      this.utilsService.toasterService.error('Item Sheet is required!', '', {
        positionClass: 'toast-top-right',
        closeButton: true,
        timeOut: 10000
      });
      return;
    }
    this.selectedStep = this.enumForStep.PREVIEW
    this.onSaveItemFromSheet()
  }

  onPrevStep() {
    this.removeFile()
    this.selectedStep = this.enumForStep.CONFIGURE;
  }

  // download sample file
  downloadSampleFile() {

    let data = null
    let name = null

    data = environment.FILE_PATH + environment.ITEM_SAMPLE_FILE
    name = 'item_sample_file'

    this.blob = new Blob([data], {type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
    saveAs(data, `${name}`);
  }
}
