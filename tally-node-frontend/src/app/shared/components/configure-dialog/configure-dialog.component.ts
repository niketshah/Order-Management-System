import { Component, EventEmitter, inject, Input, Output } from '@angular/core';
import { DialogModule } from 'primeng/dialog';
import { EConfigTableName, IConfigureListModel, IFlatPayload, ISaveConfigTable } from '../../models/configure.model';
import { TableModule } from 'primeng/table';
import { ConfigureService } from '../../../accomation/services/configure.service';
import { MessageHandlerService } from '../../services/message-handler.service';
import { LocalStorageService } from '../../services/localstorage.service';
import { ButtonComponent } from '../button/button.component';
import { EButtonType } from '../../models/button.model';
import { TreeTableModule } from 'primeng/treetable';
import { CommonModule } from '@angular/common';
import { CheckboxModule } from 'primeng/checkbox';
import { TreeTableNode } from 'primeng/api';

@Component({
  selector: 'app-configure-dialog',
  imports: [DialogModule, TableModule, ButtonComponent, TreeTableModule, CommonModule, CheckboxModule],
  templateUrl: './configure-dialog.component.html',
  styleUrl: './configure-dialog.component.scss'
})
export class ConfigureDialogComponent {
  isConfigureDialogVisible: boolean = true;
  buttonType = EButtonType;
  _configureService = inject(ConfigureService);
  _messageHandlerServiceService = inject(MessageHandlerService);
  _localStorageService = inject(LocalStorageService);
  @Input('configureList') configureList: IConfigureListModel[] = [];
  @Input('configureTree') configureTree: TreeTableNode[] = [];
  @Input('selectedData') selectedData!: IConfigureListModel[];

  @Input('tableName') tableName!: EConfigTableName;
  @Input() mode: 'tree' | undefined = undefined;

  @Input('selectedTreeData')
  set setSelectedTreeData(value: IFlatPayload | undefined) {
    this._selectedTreeData = value || {};
  }

  @Output() onPopupHide: EventEmitter<void> = new EventEmitter<void>();
  @Output() onApplySelection: EventEmitter<IConfigureListModel[]> = new EventEmitter();
  @Output() onApplyTreeSelection: EventEmitter<IFlatPayload> = new EventEmitter();

  _selectedTreeData: IFlatPayload = {};

  onFilterClear() {
    this.selectedData = [];
    this._selectedTreeData = {};
    this.configureTree = [...this.configureTree];
  }

  applySelections() {
    this.isConfigureDialogVisible = false;
    const transformedPayload = this.mode !== 'tree' ? this.selectedData : this._selectedTreeData;
    if (this.mode !== 'tree') {
      this.onApplySelection.emit(this.selectedData);
    } else {
      this.onApplyTreeSelection.emit(this._selectedTreeData);
    }
    const tPayload: ISaveConfigTable = {
      configuration: transformedPayload,
      tableName: this.tableName,
      userId: Number(this._localStorageService.getUserId())
    };
    if (this.mode === 'tree') {
      this._configureService.saveTableTreeConfig(tPayload).subscribe({
        next: (res: any) => {
          this._messageHandlerServiceService.handleSuccess(res.message);
        },
        error: (err) => this._messageHandlerServiceService.handleError(err)
      });
    } else {
      this._configureService.saveTableConfig(tPayload).subscribe({
        next: (res: any) => {
          this._messageHandlerServiceService.handleSuccess(res.message);
        },
        error: (err) => this._messageHandlerServiceService.handleError(err)
      });
    }
  }

  hidePopup() {
    this.onPopupHide.emit();
  }
  //   transformPayload(payload: IFlatPayload): INestedPayload {
  //     const result: INestedPayload = [];

  //     for (const [key, value] of Object.entries(payload)) {
  //       const parts = key.split('.');
  //       const [groupKey, childKey] = parts;

  //       if (parts.length === 1) {
  //         result.push({
  //           [groupKey]: {
  //             ...value,
  //             children: []
  //           }
  //         });
  //       } else {
  //         const group = result.find((group) => group[groupKey]);
  //         if (group) {
  //           group[groupKey].children.push({
  //             [childKey]: value
  //           });
  //         } else {
  //           result.push({
  //             [groupKey]: {
  //               checked: false,
  //               partialChecked: false,
  //               children: [
  //                 {
  //                   [childKey]: value
  //                 }
  //               ]
  //             }
  //           });
  //         }
  //       }
  //     }

  //     return result;
  //   }

  //   reverseTransformPayload(nestedPayload: INestedPayload | undefined): IFlatPayload {
  //     const flatPayload: IFlatPayload = {};
  //     if (!nestedPayload || (Array.isArray(nestedPayload) && nestedPayload.length === 0)) {
  //       return flatPayload;
  //     }
  //     for (const group of nestedPayload) {
  //       const [groupKey] = Object.keys(group);
  //       const { checked, partialChecked, children } = group[groupKey];

  //       flatPayload[groupKey] = { checked, partialChecked };

  //       for (const child of children) {
  //         const [childKey] = Object.keys(child);
  //         flatPayload[`${groupKey}.${childKey}`] = child[childKey];
  //       }
  //     }

  //     return flatPayload;
  //   }
}
