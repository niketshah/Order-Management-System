import { Component, EventEmitter, inject, Input, Output } from '@angular/core';
import { ConfigureService } from '../../../services/configure.service';
import { MessageHandlerService } from '../../../../shared/services/message-handler.service';
import { IConfigureListModel, ISaveConfigTable } from '../../../../shared/models/configure.model';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { TableModule } from 'primeng/table';
import { LocalStorageService } from '../../../../shared/services/localstorage.service';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { EButtonType } from '../../../../shared/models/button.model';

@Component({
  selector: 'app-configure-transaction-table',
  imports: [DialogModule, TableModule, ButtonComponent],
  templateUrl: './configure-transaction-table.component.html',
  styleUrl: './configure-transaction-table.component.scss'
})
export class ConfigureTransactionTableComponent {
  isConfigureDialogVisible: boolean = true;

  _configureService = inject(ConfigureService);
  _messageHandlerServiceService = inject(MessageHandlerService);
  _localStorageService = inject(LocalStorageService);
  buttonType = EButtonType;
  @Input('configureList') configureList: IConfigureListModel[] = [];
  @Input('selectedData') selectedData!: IConfigureListModel[];
  @Input('tableName') tableName!: string;

  @Output() onPopupHide: EventEmitter<void> = new EventEmitter<void>();
  @Output() onApplySelection: EventEmitter<IConfigureListModel[]> = new EventEmitter();

  onFilterClear() {
    this.selectedData = [];
  }

  applySelections() {
    this.isConfigureDialogVisible = false;
    this.onApplySelection.emit(this.selectedData);
    const tPayload: ISaveConfigTable = {
      configuration: this.selectedData,
      tableName: this.tableName,
      companyId: Number(this._localStorageService.getCompanyId())
    };
    this._configureService.saveTableConfig(tPayload).subscribe({
      next: (res: any) => {
        this._messageHandlerServiceService.handleSuccess(res.message);
      },
      error: (err) => this._messageHandlerServiceService.handleError(err)
    });
  }

  hidePopup() {
    this.onPopupHide.emit();
  }
}
