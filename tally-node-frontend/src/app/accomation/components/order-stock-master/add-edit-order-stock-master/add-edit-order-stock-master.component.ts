import { Component, EventEmitter, inject, Input, Output } from '@angular/core';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { FormBuilder, FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { OrderStockMasterService } from '../../../services/order-stock-master.service';
import { MessageHandlerService } from '../../../../shared/services/message-handler.service';
import { EButtonType } from '../../../../shared/models/button.model';
import { ModalData, Nullable } from '../../../../shared/models/common.model';
import { IOrderStockMasterCreateForm, IOrderStockMasters } from '../../../../shared/models/order-stock-master.model';
import { InputComponent } from '../../../../shared/components/input/input.component';
import { FileSelectEvent, FileUploadModule } from 'primeng/fileupload';

@Component({
  selector: 'app-add-edit-order-stock-master',
  imports: [ReactiveFormsModule, InputComponent, ButtonComponent, FileUploadModule],
  templateUrl: './add-edit-order-stock-master.component.html',
  styleUrl: './add-edit-order-stock-master.component.scss'
})
export class AddEditOrderStockMasterComponent {
  @Input({ required: true }) modalData!: ModalData<IOrderStockMasters>;
  @Output() onClose: EventEmitter<void> = new EventEmitter();
  _fb = inject(FormBuilder);
  _messageHandler = inject(MessageHandlerService);
  _orderStockMasterService = inject(OrderStockMasterService);
  buttonType = EButtonType;

  orderStockMasterForm = this._fb.group<IOrderStockMasterCreateForm>({
    id: this._fb.control(null),
    name: this._fb.control(null, Validators.required),
    guid: this._fb.control(null),
    unit: this._fb.control(null),
    rate: this._fb.control(0),
    qty: this._fb.control(0),
    assets: this._fb.control(null)
  });

  selectedFiles: File[] = [];
  uploadedPreview: { url: string; isImage: boolean; isVideo: boolean }[] = [];

  ngOnInit() {
    if ((this.modalData.mode === 'edit' || this.modalData.mode === 'view') && this.modalData?.editInfo?.id) {
      this._orderStockMasterService.getOrderStockMaster(this.modalData.editInfo.id).subscribe({
        next: ({ data }) => {
          this.patchForm(data, this.modalData.mode == 'view');
        },
        error: (error) => this._messageHandler.handleError(error)
      });
    }
  }

  getControlName(name: string): FormControl {
    return this.orderStockMasterForm.get(name) as FormControl;
  }

  patchForm(value: IOrderStockMasters, readOnly: boolean) {
    this.orderStockMasterForm.patchValue({ name: value.name, id: value.id, guid: value.guid, assets: value.assets, qty: value.qty, rate: value.rate, unit: value.unit });
    this.uploadedPreview =
      value.assetsUrls?.map((url) => ({
        url,
        ...this.getFileType(url)
      })) || [];
    if (readOnly) {
      this.orderStockMasterForm.disable();
    }
  }

  private getFileType(url: string) {
    const cleanUrl = url.split('?')[0].toLowerCase();

    return {
      isImage: /\.(png|jpg|jpeg|gif|webp)$/.test(cleanUrl),
      isVideo: /\.(mp4|mov|avi|mkv|webm)$/.test(cleanUrl)
    };
  }

  onFileSelected(event: FileSelectEvent) {
    this.selectedFiles = event.currentFiles;
  }

  clearFiles() {
    this.selectedFiles = [];
  }

  removeExistingFile(index: number) {
    this.uploadedPreview.splice(index, 1);
    const existingAssets = this.getControlName('assets').getRawValue();
    existingAssets?.splice(index, 1);
    this.getControlName('assets').setValue(existingAssets || []);
  }

  onSubmit() {
    if (this.orderStockMasterForm.invalid) {
      this.orderStockMasterForm.markAllAsTouched();
      return;
    }

    const raw: any = this.orderStockMasterForm.getRawValue();
    const formData = new FormData();

    Object.keys(raw).forEach((key) => {
      if (raw[key] !== null && raw[key] !== undefined) {
        if (Array.isArray(raw[key])) {
          raw[key].forEach((e) => {
            formData.append(`${key}[]`, e);
          });
        } else {
          formData.append(key, raw[key]);
        }
      }
    });

    // Append selected files
    [...this.selectedFiles].forEach((file) => {
      formData.append('files', file);
    });

    const request$ = raw.id ? this._orderStockMasterService.updateOrderStockMaster(raw.id, formData) : this._orderStockMasterService.createOrderStockMaster(formData);

    request$.subscribe({
      next: ({ message }) => {
        this._messageHandler.handleSuccess(message);
        this.onClose.emit();
      },
      error: (err) => this._messageHandler.handleError(err)
    });
  }
}
