import { Component, OnInit } from "@angular/core";
import { FormGroup, FormBuilder, Validators } from "@angular/forms";
import { EnumForSettingsTab } from "@enums/EnumForSettingsTab";
import { Settings } from "@modal/Settings";
import { UtilsService } from "@service/utils.service";
import { Deserialize, Serialize } from "cerialize";

@Component({
  selector: 'app-settings',
  templateUrl: './settings.component.html',
  styleUrls: ['./settings.component.css'],
})
export class SettingsComponent implements OnInit {

  settingsForm: FormGroup;
  settingsObj = new Settings();
  selectedTab: string;
  enumForTab = EnumForSettingsTab;
  fyDropdown: any[];

  constructor(public utilsService: UtilsService, private fb: FormBuilder) { }

  ngOnInit() {
    this.settingsGroup();
    this.onChangeTab(this.enumForTab.GENERAL)
  }

  getSettings() {

    this.settingsObj = new Settings();

    this.utilsService.getMethodAPI(false, this.utilsService.serverVariableService.SETTINGS_GET_SAVE, null, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.settingsObj = Deserialize(response, Settings);
      }
    })
  }

  getGeneralSettings() {
    this.settingsObj = new Settings();
    this.utilsService.getMethodAPI(false, this.utilsService.serverVariableService.SETTINGS_GENERAL_GET, null, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.settingsObj = Deserialize(response, Settings);
        if (this.settingsObj.inquiryIdealTimer) {
          this.settingsObj.inquiryIdealTimerTemp = this.settingsObj.inquiryIdealTimer ? new Date(this.utilsService.convertToDateFromTime(Serialize(this.settingsObj.inquiryIdealTimer))) : null;
        }
        if (this.settingsObj?.fiscalYearType) {
          this.settingsObj.fiscalYearType = response?.fiscalYearType
        }
      }
    })
  }

  getRequiredData() {
    this.utilsService.getMethodAPI(false, this.utilsService.serverVariableService.SETTINGS_REQ_DATA, null, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.fyDropdown = response.fiscalYearType;
      }
    })
  }

  settingsGroup() {
    this.settingsForm = this.fb.group({
      sendMsgSalesPerson: [null],
      sendMsgCustomer: [null],
      sendPDFTelegram: [null],
      purchasePriceVariation: [null],
      poAlertRation: [null],
      salesHoldBy: [null, Validators.compose([Validators.pattern(this.utilsService.validationService.ONLY_GREATER_THAN_ZERO), Validators.max(9999)])],
      payDueByCustomer: [null, Validators.compose([Validators.pattern(this.utilsService.validationService.MAX_365_NO_REQ)])],
      payDueBySupplier: [null, Validators.compose([Validators.pattern(this.utilsService.validationService.MAX_365_NO_REQ)])],
      repeatAfterEvery: [null, Validators.compose([Validators.pattern(this.utilsService.validationService.MAX_365_NO_REQ)])],
      importShippingDay: [null, Validators.compose([Validators.pattern(this.utilsService.validationService.MAX_365_NO_REQ)])],
      localShippingMonth: [null, Validators.compose([Validators.pattern(this.utilsService.validationService.MAX_365_NO_REQ)])],
      creditLimitCustomer: [null],
      inquiryIdealTimer: [null, Validators.compose([Validators.pattern(this.utilsService.validationService.PATTERN_FOR_DIGIT_SEMICOLON)])],
      orderedQtyCalculation: [null],
      allowToRaiseBranchTransfReq: [null],
      branchReqToMainBranchApproval: [null],
      autoEnquiryOfferPrice: [null],
      cbmPrice: [null],
      enquiryNoOfDays: [null, Validators.compose([Validators.pattern(this.utilsService.validationService.MAX_365_NO_REQ)])],
      needToQrCodeScan: [null],
      autoTicketRaiseCartonQty: [null],
      autoTicketRaiseBranch: [null],
      godownToRackTransfer: [null],
      variationPrg: [null],
      newArrivalAfterGrn: [null, Validators.compose([Validators.pattern(this.utilsService.validationService.MAX_365_NO_REQ)])],
      isFlag: [null],
      fiscalYearType: [null],
      extendTime:[null, Validators.compose([Validators.pattern(this.utilsService.validationService.ONLY_GREATER_THAN_ZERO)])],
      raiseSCAfterNoOfDays: [null, Validators.compose([Validators.pattern(this.utilsService.validationService.MAX_365_NO_REQ)])],
      showExistingLocationForCartonMapping: [null],
      chinaComment: [null],
      itemPropertyDuringQC : [null],
    })
  }

  onChangeTab(value: string) {
    this.selectedTab = value;
    this.settingsForm.reset()

    switch (this.selectedTab) {
      case this.enumForTab.GENERAL:
        this.getGeneralSettings();
        this.getRequiredData();

        this.settingsForm.get('fiscalYearType').addValidators(Validators.required);
        this.settingsForm.get('fiscalYearType').updateValueAndValidity()

        break;

      case this.enumForTab.ALERT:

        break;

      case this.enumForTab.COINS:

        break;

      case this.enumForTab.SYSTEM:
        this.getSettings();
        this.settingsForm.get('fiscalYearType').clearValidators()
        this.settingsForm.get('fiscalYearType').updateValueAndValidity()
        break;

      default:
        break;
    }
  }

  onSaveSettings() {

    if (this.settingsForm.invalid) {
      this.settingsForm.markAllAsTouched();
      return;
    }

    let param = Serialize(this.settingsObj) as Settings;
    let API = null;

    if (this.selectedTab === this.enumForTab.GENERAL) {
      API = this.utilsService.serverVariableService.SETTINGS_GENERAL_SAVE
    }

    if (this.selectedTab === this.enumForTab.SYSTEM) {
      API = this.utilsService.serverVariableService.SETTINGS_GET_SAVE
    }

    this.utilsService.postMethodAPI(true, API, param, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        switch (this.selectedTab) {
          case this.enumForTab.GENERAL:
            this.getGeneralSettings();
            break;
          case this.enumForTab.SYSTEM:
            this.getSettings();
            break;

          default:
            break;
        }
      }
    })
  }

  onRefresh() {
    switch (this.selectedTab) {
      case this.enumForTab.GENERAL:
        this.getGeneralSettings();
        break;

      case this.enumForTab.ALERT:

        break;

      case this.enumForTab.COINS:

        break;

      case this.enumForTab.SYSTEM:
        this.getSettings();
        break;

      default:
        break;
    }
  }
}
