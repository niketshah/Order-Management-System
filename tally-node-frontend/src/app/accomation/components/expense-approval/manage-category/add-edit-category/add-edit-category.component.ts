import { Component, EventEmitter, inject, Input, Output } from '@angular/core';
import { ModalData, Nullable } from '../../../../../shared/models/common.model';
import { FormBuilder, FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { InputComponent } from '../../../../../shared/components/input/input.component';
import { ButtonComponent } from '../../../../../shared/components/button/button.component';
import { EButtonType } from '../../../../../shared/models/button.model';
import { MessageHandlerService } from '../../../../../shared/services/message-handler.service';
import { ICategory, ICategoryMappingParties, ICreateCategoryForm, ICreateCategoryPayload } from '../../../../../shared/models/category.model';
import { CategoryService } from '../../../../services/category.service';
import { Subscription } from 'rxjs';
import { TableModule } from 'primeng/table';
import { ListAccountDataModel } from '../../../../../shared/models/accountant.model';
import { ELedgerType, ILedger } from '../../../../../shared/models/ledger.model';
import { ManageUsersService } from '../../../../services/manage-users.service';
import { LedgerMapperService } from '../../../../services/ledger-mapper.service';
import { InputSelectComponent } from '../../../../../shared/components/input-select/input-select.component';
import { Divider } from 'primeng/divider';

@Component({
  selector: 'app-add-edit-category',
  imports: [ReactiveFormsModule, InputComponent, ButtonComponent, TableModule, InputSelectComponent, Divider],
  templateUrl: './add-edit-category.component.html',
  styleUrl: './add-edit-category.component.scss'
})
export class AddEditCategoryComponent {
  subscriptions: Subscription[] = [];

  @Input({ required: true }) modalData!: ModalData<ICreateCategoryPayload>;
  @Output() onClose: EventEmitter<void> = new EventEmitter();

  _fb = inject(FormBuilder);
  _ledgerMapper = inject(LedgerMapperService);
  _categoryServices = inject(CategoryService);
  _manageUserService = inject(ManageUsersService);
  _messageHandlerService = inject(MessageHandlerService);

  buttonType = EButtonType;

  partyLedgerData: ILedger[] = [];
  categoryData: ICategory[] = [];
  uploaderUserData: ListAccountDataModel[] = [];
  expenseApprovalUsers: ListAccountDataModel[] = [];
  categoryPartyLedgerMapping: ICategoryMappingParties[] = [];
  categoryUploaderUserMapping: { id: number; userName: string; userRole: string[] }[] = [];

  categoryForm = this._fb.group<ICreateCategoryForm>({
    id: this._fb.control(null),
    name: this._fb.control(null, Validators.required),
    partyLedgers: this._fb.control(null),
    uploaderUserIds: this._fb.control({ value: null, disabled: true }),
    isAllUserAccess: this._fb.control(true)
  });

  ngOnInit() {
    Promise.all([this.fetchMasterData(), this.fetchUsers()]).then(() => {
      if ((this.modalData.mode === 'edit' || this.modalData.mode === 'view') && this.modalData?.editInfo?.id) {
        this._categoryServices.getCategory(this.modalData.editInfo.id).subscribe({
          next: ({ data }) => {
            this.patchForm(data, this.modalData.mode === 'view');
          },
          error: (error) => this._messageHandlerService.handleError(error)
        });
      }
    });
  }

  fetchUsers() {
    this._manageUserService.getAllUserWithoutUserType().subscribe({
      next: ({ data }) => {
        this.uploaderUserData = data;
      },
      error: (error) => {
        this._messageHandlerService.handleError(error);
      }
    });
  }

  fetchMasterData() {
    this.subscriptions.push(
      this._ledgerMapper.getLedgers$([ELedgerType.PARTY_LEDGER]).subscribe((res) => {
        this.partyLedgerData = res[ELedgerType.PARTY_LEDGER];
      })
    );
  }

  patchForm(value: ICategory, readOnly: boolean) {
    const partyLedgers = value?.parties?.map((x) => x.partyLedgerGUID);

    const uploaders = value.expenseCategoryUsers?.map((x) => x.userId);
    const categoryFormPayload = {
      id: value?.id,
      name: value?.name,
      partyLedgers: partyLedgers,
      uploaderUserIds: uploaders,
      isAllUserAccess: value?.isAllUserAccess
    };
    this.onSelectPartyLedger(partyLedgers as string[]);

    this.categoryForm.patchValue(categoryFormPayload);
    this.onIsAllUserCheckboxChange(value?.isAllUserAccess ?? true);
    this.onSelectUploader(uploaders || []);

    if (readOnly) {
      this.categoryForm.disable();
    }
  }

  getControlName(name: keyof ICreateCategoryForm): FormControl {
    return this.categoryForm.get(name) as FormControl;
  }

  onSaveCategory() {
    if (!this.categoryForm.invalid) {
      const payload = this.categoryForm.getRawValue();

      const tPayload: Nullable<ICreateCategoryPayload> = {
        name: payload.name,
        parties: this.categoryPartyLedgerMapping,
        uploaderUserIds: payload.uploaderUserIds as number[],
        isAllUserAccess: payload.isAllUserAccess
      };
      this._categoryServices.addCategory(tPayload).subscribe({
        next: ({ message }) => {
          this._messageHandlerService.handleSuccess(message);
          this.onClose.emit();
        },
        error: (error) => {
          this._messageHandlerService.handleError(error);
        }
      });
    } else {
      this.categoryForm.markAllAsTouched();
    }
  }

  onUpdateCategory() {
    if (!this.categoryForm.invalid) {
      const payload = this.categoryForm.getRawValue();

      const tPayload: Nullable<ICreateCategoryPayload> = {
        name: payload.name,
        parties: this.categoryPartyLedgerMapping,
        uploaderUserIds: payload.uploaderUserIds as number[],
        id: payload.id,
        isAllUserAccess: payload.isAllUserAccess
      };
      this._categoryServices.updateCategory(tPayload).subscribe({
        next: ({ message }) => {
          this._messageHandlerService.handleSuccess(message);
          this.onClose.emit();
        },
        error: (error) => {
          this._messageHandlerService.handleError(error);
        }
      });
    } else {
      this.categoryForm.markAllAsTouched();
    }
  }

  onSelectPartyLedger(event: string[]) {
    if (!event) {
      this.categoryPartyLedgerMapping = [];
      return;
    }
    this.categoryPartyLedgerMapping = [];

    event.forEach((guid: string) => {
      const partyLedger = this.partyLedgerData.find((x) => x.guid === guid) as ILedger;

      const payload: ICategoryMappingParties = {
        partyGSTIN: partyLedger.gstin,
        partyLedger: partyLedger.ledger,
        partyLedgerGUID: guid
      };

      this.categoryPartyLedgerMapping.push(payload);
    });
  }

  removeMappingParties(guid: string) {
    const findIndex = this.categoryPartyLedgerMapping.findIndex((x) => x.partyLedgerGUID === guid);

    if (findIndex !== -1) {
      this.categoryPartyLedgerMapping.splice(findIndex, 1);
    }
    const updatedPartyLedgers = (this.categoryForm.controls.partyLedgers.value as string[]).filter((partyLedgerGUID: string) => partyLedgerGUID !== guid);
    this.categoryForm.controls.partyLedgers.setValue(updatedPartyLedgers);
  }

  onSelectUploader(event: number[]) {
    if (!event) {
      this.categoryUploaderUserMapping = [];
      return;
    }

    this.categoryUploaderUserMapping = [];

    event.forEach((id: number) => {
      const users = this.uploaderUserData.find((x) => x.id === id) as ListAccountDataModel;

      const userRoles = users.userRoles?.map((x) => x.roleId.name) || [];
      const payload = {
        id: users.id,
        userName: users.displayName,
        userRole: userRoles
      };

      this.categoryUploaderUserMapping.push(payload);
    });
  }

  removeMappingUploader(id: number) {
    const findIndex = this.categoryUploaderUserMapping.findIndex((x) => x.id === id);
    if (findIndex !== -1) {
      this.categoryUploaderUserMapping.splice(findIndex, 1);
    }
    const updatedUploader = (this.categoryForm.controls.uploaderUserIds.value as number[]).filter((x) => x !== id);
    this.categoryForm.controls.uploaderUserIds.setValue(updatedUploader);
  }

  onIsAllUserCheckboxChange(isChecked: boolean) {
    if (isChecked) {
      this.getControlName('uploaderUserIds').setValue([]);
      this.getControlName('uploaderUserIds').disable();
      this.onSelectUploader([]);
    } else {
      this.getControlName('uploaderUserIds').enable();
    }
  }

  ngOnDestroy() {
    this.subscriptions.forEach((sub) => sub.unsubscribe());
  }
}
