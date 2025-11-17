import { AfterViewInit, Component, inject, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RadioButtonModule } from 'primeng/radiobutton';
import { ToolbarModule } from 'primeng/toolbar';
import { EMyDocumentType, IDocumentGroupingListModel, IDocumentGroupListModel, IMyDocumentFormModel } from '../../../shared/models/myDocuments.model';
import { ButtonTabsComponent } from '../../../shared/components/button-tabs/button-tabs.component';
import { IButtonTypeModel } from '../../../shared/models/common.model';
import { MyDocumentService } from '../../services/my-document.service';
import { CommonModule } from '@angular/common';
import { distinctUntilChanged, Subject, takeUntil } from 'rxjs';
import { MessageHandlerService } from '../../../shared/services/message-handler.service';
import { BadgeModule } from 'primeng/badge';
import { MyDocumentsListComponent } from './my-documents-list/my-documents-list.component';

@Component({
  selector: 'app-my-documents',
  imports: [ToolbarModule, RadioButtonModule, CommonModule, FormsModule, ReactiveFormsModule, ButtonTabsComponent, BadgeModule, MyDocumentsListComponent],
  templateUrl: './my-documents.component.html',
  styleUrl: './my-documents.component.scss'
})
export class MyDocumentsComponent implements OnInit, AfterViewInit, OnDestroy {
  private readonly destroy$ = new Subject<void>();

  _fb = inject(FormBuilder);
  _myDocumentService = inject(MyDocumentService);
  _messageHandlerService = inject(MessageHandlerService);

  groupOptions: IDocumentGroupingListModel[] = [
    { label: 'Month-wise', value: 'by-month' },
    { label: 'Party-wise', value: 'by-party' }
  ];
  tabOptions: IButtonTypeModel[] = [
    { value: EMyDocumentType.EXPENSE, label: 'Purchase/Expense' },
    { value: EMyDocumentType.SALES, label: 'Sales' },
    { value: EMyDocumentType.BANK, label: 'Bank' }
  ];

  groupList: IDocumentGroupListModel[] = [];
  selectedGroup: IDocumentGroupListModel | null = null;
  isListView: boolean = false;

  myDocumentForm = this._fb.group<IMyDocumentFormModel>({
    type: this._fb.nonNullable.control(EMyDocumentType.EXPENSE),
    groupBy: this._fb.nonNullable.control('by-month')
  });

  ngOnInit(): void {
    this.myDocumentForm.valueChanges.pipe(distinctUntilChanged(), takeUntil(this.destroy$)).subscribe(() => {
      this.isListView = false;
      this.getDocumentGroups();
    });
  }

  ngAfterViewInit(): void {
    this.getDocumentGroups();
  }

  getDocumentGroups() {
    const formValue = this.myDocumentForm.getRawValue();
    this._myDocumentService.getDocumentGroups(formValue.type, formValue.groupBy).subscribe({
      next: (res) => {
        this.groupList = res.data;
      },
      error: (error) => {
        this.groupList = [];
        this._messageHandlerService.handleError(error);
      }
    });
  }

  onDocumentGroupClick(selectedGroup: IDocumentGroupListModel) {
    this.selectedGroup = selectedGroup;
    this.isListView = true;
  }

  onBackGroupView() {
    this.isListView = false;
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
