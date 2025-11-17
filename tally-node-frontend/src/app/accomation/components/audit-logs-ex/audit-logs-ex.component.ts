import { Component, inject, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MessageService } from 'primeng/api';
import { DialogModule } from 'primeng/dialog';
import { FileUpload, UploadEvent } from 'primeng/fileupload';
import { FloatLabelModule } from 'primeng/floatlabel';
import { InputTextModule } from 'primeng/inputtext';
import { PanelModule } from 'primeng/panel';
import { ProgressBarModule } from 'primeng/progressbar';
import { SelectModule } from 'primeng/select';
import { TableModule } from 'primeng/table';
import { ToggleSwitchModule } from 'primeng/toggleswitch';
import { ToolbarModule } from 'primeng/toolbar';
import { ButtonComponent } from '../../../shared/components/button/button.component';
import { EButtonType } from '../../../shared/models/button.model';

@Component({
  selector: 'app-audit-logs-ex',
  imports: [
    PanelModule,
    ProgressBarModule,
    ToolbarModule,
    DialogModule,
    FloatLabelModule,
    ToggleSwitchModule,
    InputTextModule,
    FileUpload,
    SelectModule,
    TableModule,
    ReactiveFormsModule,
    ButtonComponent
  ],
  templateUrl: './audit-logs-ex.component.html',
  styleUrl: './audit-logs-ex.component.scss'
})
export class AuditLogsExComponent implements OnInit {
  formGroup: FormGroup | undefined;
  userFormGroup!: FormGroup;
  editInfoForm!: FormGroup;
  checked: boolean = false;
  isCollapse: boolean = true;
  value: number = 0; // Start the progress bar at 0
  completedQuestions: number = 0; // Track how many questions have been answered
  openEditInfoDialog: boolean = false;
  buttonType = EButtonType;
  questionListForm: any[] = [
    { question: 'Purchased inventory worth $5,000 in cash', userComment: null, file: null, userOption: null },
    { question: 'Paid salaries of $2,000 in cash', userComment: null, file: null, userOption: null },
    { question: 'Paid $500 for utility expenses in cash', userComment: null, file: null, userOption: null },
    { question: 'Paid $500 for utility expenses in cash', userComment: null, file: null, userOption: null },
    { question: 'Paid $500 for utility expenses in cash', userComment: null, file: null, userOption: null }
  ];
  optionData: any[] = [
    { name: 'Yes', value: 'yes' },
    { name: 'No', value: 'no' },
    { name: 'Not Applicable', value: 'notApplicable' }
  ];

  assignToList: any[] = [
    { name: 'Hiren', value: 'hiren' },
    { name: 'Meet', value: 'meet' },
    { name: 'Dakshesh', value: 'dakshesh' }
  ];

  companyData: any[] = [{ name: 'Kirlosker' }, { name: 'Click It' }, { name: 'Tankhwa Patra' }, { name: 'Expai' }];
  messageService = inject(MessageService);
  fb = inject(FormBuilder);

  ngOnInit(): void {
    this.initForm();
    this.initUserFrom();
    this.initEditInfoForm();
    this.patchFormValue(this.questionListForm);
  }

  private initForm() {
    this.formGroup = new FormGroup({
      checked: new FormControl<boolean>(false),
      company: new FormControl<string>('')
    });
  }

  private initUserFrom() {
    this.userFormGroup = this.fb.group({
      userForm: this.fb.array([])
    });
  }

  private initEditInfoForm() {
    this.editInfoForm = new FormGroup({
      comment: new FormControl<string>(''),
      assignTo: new FormControl<string>('null')
    });
  }

  get userForm(): FormArray {
    return this.userFormGroup.get('userForm') as FormArray;
  }

  addUserForm() {
    const itemGroup = this.fb.group({
      question: [null],
      file: [null],
      userComment: [null],
      userOption: [null]
    });

    this.userForm.push(itemGroup);
  }

  patchFormValue(value: any) {
    this.userForm.patchValue(value);

    value.forEach((item: any, index: number) => {
      this.addUserForm();
      this.userForm.at(index).patchValue(item);
    });
  }

  onChangeChecked(event: any) {
    console.log(event.checked);
    this.isCollapse = !event.checked;
  }

  onBasicUploadAuto(event: UploadEvent) {
    this.messageService.add({ severity: 'info', summary: 'Success', detail: 'File Uploaded with Auto Mode' });
  }

  // Handle change in the user comment and update progress
  onUserCommentChange(i: number, question: any) {
    if (question.get('userComment').value !== '') {
      this.completedQuestions++;
    } else {
      this.completedQuestions--;
    }

    this.updateProgressBar();
  }

  editInfo(i: number, question: any) {
    this.openEditInfoDialog = true;
  }

  private updateProgressBar() {
    this.value = Math.round((this.completedQuestions / this.questionListForm.length) * 100);
  }

  onSubmit() {
    console.log(this.userFormGroup.value);
    console.log(this.editInfoForm.value);
  }
}
