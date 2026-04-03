import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Settings } from 'src/app/models/Settings';
import { UtilsService } from 'src/app/shared/services/utils.service';

@Component({
  selector: 'app-system',
  templateUrl: './system.component.html',
  styleUrls: ['./system.component.css']
})
export class SystemComponent implements OnInit {

  @Input({ alias: 'settingsForm', required: true }) settingsForm: FormGroup;
  @Input({ alias: 'obj', required: true }) obj: Settings;
  
  @Output() onSaveSettings: EventEmitter<any> = new EventEmitter<any>()

  constructor(public utilsService: UtilsService) { }

  ngOnInit() {
  }

}
