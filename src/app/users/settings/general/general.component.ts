import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Settings } from 'src/app/models/Settings';
import { UtilsService } from 'src/app/shared/services/utils.service';

@Component({
  selector: 'app-general',
  templateUrl: './general.component.html',
  styleUrls: ['./general.component.css']
})
export class GeneralComponent implements OnInit {

  @Input({ alias: 'settingsForm', required: true }) settingsForm: FormGroup;
  @Input({ alias: 'obj', required: true }) obj: Settings;
  @Input({ alias: 'fyDropdown', required: true }) fyDropdown: any[];

  @Output() onSaveSettings: EventEmitter<any> = new EventEmitter<any>()

  constructor(public utilsService: UtilsService) { }

  ngOnInit() {
  }

}
