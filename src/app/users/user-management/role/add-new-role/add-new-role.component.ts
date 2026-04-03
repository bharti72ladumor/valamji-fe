import { Component, OnInit } from "@angular/core";
import { FormGroup, FormBuilder, Validators } from "@angular/forms";
import { ActivatedRoute } from "@angular/router";
import { Role } from "@modal/Role";
import { Screens, ScreenPrivileges, ScreenOperation } from "@modal/Screens";
import { UtilsService } from "@service/utils.service";
import { Deserialize, Serialize } from "cerialize";

@Component({
  selector: 'app-add-new-role',
  templateUrl: './add-new-role.component.html',
  styleUrls: ['./add-new-role.component.scss']
})
export class AddNewRoleComponent implements OnInit {

  Option = [
    { id: 1, name: 'Select' },
    { id: 2, name: 'Select 2' },
    { id: 3, name: 'Select 3' },
  ];

  selectedOption: number = 1;

  roleId: number;
  allScreenData: Screens[];
  oldAllRoleData: Screens[];
  flagForSelectAll: boolean = false;
  dropdown: any;
  roleForm: FormGroup;
  roleObj = new Role();

  selectedData: ScreenPrivileges[] = [];
  allPrivileges: ScreenPrivileges[] = [];

  constructor(public utilsService: UtilsService, private fb: FormBuilder, private route: ActivatedRoute) { }

  ngOnInit(): void {

    this.roleObj.isActive = true;
    this.roleId = Number(this.route.snapshot.paramMap.get('id'));
    this.getRequiredData();
    this.roleGroup();
  }

  roleGroup() {
    this.roleForm = this.fb.group({
      name: [null, Validators.compose([Validators.required, Validators.pattern(this.utilsService.validationService.PATTERN_FOR_ALPHANUMERIC_WITH_SPECIAL_CHAR)])],
      dept: [null, Validators.required],
      description: [null, Validators.compose([Validators.pattern(this.utilsService.validationService.ONLY_SPACE_NOT_ALLOW)])],
      status: [false, Validators.required]
    })
  }

  getRequiredData() {

    let API = this.roleId ? this.utilsService.serverVariableService.ROLES_DATA_BY_ID + `?id=${this.roleId}` : this.utilsService.serverVariableService.ROLES_DATA_BY_ID

    this.utilsService.getMethodAPI(false, API, null, (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        if (this.roleId) {
          this.roleObj = Deserialize(response?.userRole, Role)
          this.roleObj.roleName = Serialize(response?.userRole?.name)
        }
        this.allScreenData = Deserialize(response?.screens, Screens);
        this.allPrivileges = this.allScreenData.flatMap(screen => screen.screenOperations).flatMap(scpriv => (scpriv?.privileges || []))
        this.allScreenData = this.allScreenData.map(v => {
          v.screenOperations = (v.screenOperations || []).map(a => Deserialize(a, ScreenOperation));
          return v;
        });
        this.allScreenData = this.allScreenData.map(v => {
          v.screenOperations = (v.screenOperations || []).map(a => {
            a.privileges = (a.privileges || []).map(p => Deserialize(p, ScreenPrivileges));
            return a;
          });
          return v;
        });

        //
		this.selectedData  = (this.allScreenData || []).flatMap(a => a?.screenOperations).flatMap(b => b?.privileges).filter(c => c?.userPrivilegeID != null)
        this.allScreenData.forEach(screen => {
          screen.totalPrivs = screen.screenOperations?.flatMap(a => a.privileges).length;
          (screen.screenOperations || []).forEach(op => {
            (op.privileges || []).forEach(priv => {
              priv.isSelected = false;
              if (priv.userPrivilegeID != null) {
                priv.isSelected = true;
				        this.disabledLinkedPriv(priv);
              }
            })
            setTimeout(() => {
              op.isSelected = op.privileges.every(v => v.isSelected)
              op.isDisable = op.privileges.some(v => v.isDisable)
            });
          })
          setTimeout(() => {
            screen.isSelected = screen.screenOperations.every(v => v.isSelected)
          });
        })
        this.flagForSelectAll = this.allScreenData.every(a => a.isSelected)

        //
        this.oldAllRoleData = Serialize(this.allScreenData)

        this.dropdown = response;
        this.dropdown.departments = this.dropdown?.departments ? this.utilsService.transformDropdownItems(this.dropdown?.departments) : [];
        this.dropdown.departments = this.utilsService.filterIsActive(this.dropdown?.departments, this.roleObj.idOfDepartment ? this.roleObj.idOfDepartment : null)
      }
    })
  }

	disabledLinkedPriv(priv : ScreenPrivileges) {
		if (priv.linkedPrivId && priv.linkedPrivId.length > 0) {
			(priv.linkedPrivId || []).forEach(id => {
				let findPriv = this.selectedData.find(f => f.screenPrivID == id);
				if (findPriv) {
					findPriv.isDisable = true;
				}
			})
		}
	}

  //save
  onSaveRole() {

    if (this.roleForm.invalid) {
      this.roleForm.markAllAsTouched();
      return;
    }

    this.roleObj.privToBeInsert = (this.allScreenData || []).flatMap(a => a?.screenOperations).flatMap(b => b?.privileges).filter(c => c?.isSelected && !c.userPrivilegeID).map(p => p.screenPrivID)
    this.roleObj.privToBeDelete = (this.allScreenData || []).flatMap(a => a?.screenOperations || []).flatMap(b => b?.privileges || []).filter(c => c?.isSelected !== true).map(p => p?.userPrivilegeID).filter(Boolean);

    this.utilsService.postMethodAPI(true, this.utilsService.serverVariableService.ROLES_SAVE_EDIT_DELETE, Serialize(this.roleObj), (response) => {
      if (!this.utilsService.isEmptyObjectOrNullUndefined(response)) {
        this.utilsService.redirectTo('/users/user-management/roles')
      }
    })
  }

  	// roles select deselect

	screenSelect(module: Screens): void {
		module.screenOperations.forEach((operation: ScreenOperation) => {
			operation.isSelected = module.isSelected;
			operation.privileges.forEach((privilege: ScreenPrivileges) => {
				privilege.isSelected = module.isSelected;
				this.managePrivileges(privilege, module);
			});
		});
    	this.updateScreenRights(module);
	}

	screenOperationSelect(module: Screens, operation: ScreenOperation): void {
		operation.privileges.forEach((privilege: ScreenPrivileges) => {
			privilege.isSelected = operation.isSelected;
			this.managePrivileges(privilege, module);
		});
		this.updateScreenRights(module);
	}

 	managePrivileges(priv : ScreenPrivileges, screen?: Screens) {
		let screens  = this.allScreenData.flatMap(screen => screen.screenOperations).flatMap(scpriv => scpriv.privileges);
		let dependentRights : ScreenPrivileges[] = [];
		if (priv.linkedPrivId &&  priv.linkedPrivId.length > 0) {
			dependentRights = screens.filter(apriv => priv.linkedPrivId.includes(apriv.screenPrivID));
		}
		const findPriv = (this.selectedData || []).find(d => d.screenPrivID == priv.screenPrivID);
        if (priv.isSelected) {
            if (!findPriv) {
                (dependentRights || []).forEach(right => {
                    right.isDisable = true;
                    right.isSelected = true
                    right.isDelete = false;
                    let isAlreadyAdded  = (this.selectedData || []).map(s => s.screenPrivID).includes(right.screenPrivID);
                    if (!isAlreadyAdded) {
                        this.selectedData.push(right);
                    }
                })
                this.selectedData.push(priv);
            } else {
                findPriv.isDelete = false;
                (dependentRights || []).forEach(rights => {
                    rights.isDisable = true;
                    rights.isSelected = true
                    rights.isDelete = false;
                })
            }
        } else if (findPriv) {
            if (findPriv.userPrivilegeID) {
                findPriv.isDelete = true;
                findPriv.isDisable = false;
            } else {
                this.selectedData = (this.selectedData || []).filter(p => p.screenPrivID != priv.screenPrivID);
            }
            this.manageDependentRights(findPriv);
        }
  	}

	manageDependentRights(priv : ScreenPrivileges) {
    if (priv.linkedPrivId && priv.linkedPrivId.length > 0) {
          let linkedPriv = priv.linkedPrivId.sort((a, b) => b - a);
            (linkedPriv || []).forEach(id => {
                let findPriv = this.selectedData.find(f => f.screenPrivID == id);
                const hasLinked = this.selectedData.filter(a => !a.isDelete).flatMap(s => s.linkedPrivId).includes(id);
                if (!hasLinked && findPriv) {
                    findPriv.isSelected = false;
                    findPriv.isDisable = false;
                    if (!findPriv.isDelete) {
                        if (findPriv.userPrivilegeID) {
                            findPriv.isDelete = !priv.isSelected;
                        } else {
                            this.selectedData = (this.selectedData || []).filter(p => p.screenPrivID != findPriv.screenPrivID);
                        }
                    }
                }
            })
        }
    }

	screenPrivilegeSelect(module: Screens, operation: ScreenOperation, priv: ScreenPrivileges): void {
		operation.isSelected = operation.privileges.every((privilege: ScreenPrivileges) => privilege.isSelected);
		this.managePrivileges(priv, module)
		this.updateScreenRights(module)
	}

	toggleSelectAll(): void {
		this.allScreenData.forEach((module: Screens) => {
			module.isSelected = this.flagForSelectAll;
			this.screenSelect(module);
			// module.screenOperations.forEach(operation => {
			// 	operation.isSelected = this.flagForSelectAll;
			// 	operation.privileges.forEach(privilege => privilege.isSelected = this.flagForSelectAll);
			// });
		});
	}

	updateScreenRights(screen : Screens) {
		if (screen) {
			screen.screenOperations.forEach(operation => {
				operation.isSelected = operation.privileges.every((privilege: ScreenPrivileges) => privilege.isSelected);
        		operation.isDisable = operation.privileges.some((privilege: ScreenPrivileges) => privilege.isDisable);
			})
			screen.isSelected = screen.screenOperations.every((operation: ScreenOperation) => operation.isSelected);
		}
	}

}