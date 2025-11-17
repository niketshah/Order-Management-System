import { inject, Injectable, OnDestroy } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { combineLatest, debounceTime, distinctUntilChanged, map, Observable, shareReplay, Subject, takeUntil } from 'rxjs';
import { IOrderApproval, IOrderApprovalForm, IOrderApprovalItemDetails, IOrderApprovalItemDetailsForm } from '../models/order-approval.model';
import { toFixedNumber } from '../../shared/utilities/general';
import { MessageService } from 'primeng/api';
import { IOrderApprovalStaticValues } from '../../shared/models/common.model';

@Injectable({
  providedIn: 'root'
})
export class OrderApprovalFormService implements OnDestroy {
  fb = inject(FormBuilder);
  private readonly destroy$ = new Subject<void>();
  isManuallyAdd: boolean = false;
  isReadonly: boolean = false;

  orderApprovalForm: FormGroup<IOrderApprovalForm> = this.fb.group<IOrderApprovalForm>(
    {
      id: this.fb.control(null),
      partyLedger: this.fb.control(null, Validators.required),
      partyLedgerGUID: this.fb.control(null, Validators.required),
      baseTotal: this.fb.control(0, Validators.required),
      grandTotal: this.fb.control(0, Validators.required),
      roundOfAmount: this.fb.control(0, Validators.required),
      isRoundOfCleared: this.fb.control(false),
      itemBaseTotal: this.fb.control(0, Validators.required),
      orderApprovalItemDetails: this.fb.array<FormGroup<IOrderApprovalItemDetailsForm>>([])
    },
    { updateOn: 'blur' }
  );

  constructor() {
    this.setupFormListeners();
  }

  private setupFormListeners(): void {
    this.orderApprovalItemDetailsForm.valueChanges.pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$)).subscribe(() => {
      this.calculateItemValue();
      this.calculateTotal();
    });
  }

  calculateItemValue(): void {
    const itemTotals = {
      itemBaseTotal: 0,
      itemCGST: 0,
      itemSGST: 0,
      itemIGST: 0,
      itemSubTotal: 0
    };
    this.orderApprovalItemDetailsForm.controls.forEach((form) => {
      const item = form.getRawValue();
      let amount = item.amount ?? 0;

      if (item.quantity && item.rate) {
        amount = toFixedNumber(item.quantity * item.rate * (1 - (item.discount ?? 0) / 100));
      }
      itemTotals.itemBaseTotal += toFixedNumber(amount);

      form.patchValue({ amount }, { emitEvent: false });
    });
    this.orderApprovalForm.patchValue({ ...itemTotals, itemBaseTotal: itemTotals.itemBaseTotal, baseTotal: itemTotals.itemBaseTotal });
  }

  calculateTotal() {
    const totals = this.orderApprovalForm.getRawValue();
    const grandTotal = totals.itemBaseTotal ?? 0;

    const existingRoundOff = totals.roundOfAmount;
    let roundOfAmount = 0;
    let roundGrandTotal = 0;

    if (totals.isRoundOfCleared && existingRoundOff !== null && existingRoundOff !== undefined && !isNaN(existingRoundOff)) {
      roundGrandTotal = toFixedNumber(grandTotal + existingRoundOff);
      roundOfAmount = toFixedNumber(existingRoundOff);
      this.orderApprovalForm.patchValue({ roundOfAmount }, { emitEvent: false });
    } else if (!totals.isRoundOfCleared) {
      roundGrandTotal = toFixedNumber(Math.round(grandTotal));
      roundOfAmount = toFixedNumber(roundGrandTotal - grandTotal);
      this.orderApprovalForm.patchValue({ roundOfAmount });
    }
    this.orderApprovalForm.patchValue({ roundOfAmount, grandTotal: roundGrandTotal });
  }

  get orderApprovalItemDetailsForm() {
    return this.orderApprovalForm.controls.orderApprovalItemDetails;
  }

  addOrderApprovalItemDetails(values?: Partial<IOrderApprovalItemDetails>, emitEvent?: boolean) {
    const orderApprovalItemDetails: FormGroup<IOrderApprovalItemDetailsForm> = this.fb.group<IOrderApprovalItemDetailsForm>({
      id: this.fb.control(null),
      itemName: this.fb.control(null),
      description: this.fb.control(null),
      amount: this.fb.control(0),
      orderStockMasterId: this.fb.control(null, Validators.required),
      stockItemUnit: this.fb.control(null),
      quantity: this.fb.control(0),
      rate: this.fb.control(0),
      discount: this.fb.control(0)
    });
    if (values) {
      orderApprovalItemDetails.patchValue({ ...values });
    }
    this.orderApprovalItemDetailsForm.push(orderApprovalItemDetails, { emitEvent });
  }

  removeExpenseDetails(index: number) {
    this.orderApprovalItemDetailsForm.removeAt(index);
  }

  setNewForm() {
    this.isManuallyAdd = true;
    this.setupAddManuallyForm();
  }

  setupAddManuallyForm() {
    this.orderApprovalForm.reset({ isRoundOfCleared: false });
    this.orderApprovalForm.updateValueAndValidity();
    this.addOrderApprovalItemDetails();
  }

  buildOrderApprovalPayload() {
    const orderApprovalInfo = this.orderApprovalForm.getRawValue();
    return orderApprovalInfo;
  }

  isFormValid(_messageService: MessageService): boolean {
    return !this.orderApprovalForm.invalid;
  }

  patchFormValue(value: IOrderApproval, isDisabled: boolean = false) {
    this.orderApprovalForm.reset();
    this.orderApprovalItemDetailsForm.clear();

    value.orderApprovalItemDetails.forEach((item) => {
      this.addOrderApprovalItemDetails(item, false);
    });
    this.orderApprovalForm.patchValue({ ...value });
    if (isDisabled) {
      this.isReadonly = true;
      this.orderApprovalForm.disable();
    }
  }

  patchPartialFormValue(value: Partial<IOrderApproval>) {
    this.orderApprovalForm.patchValue({ ...value });
  }

  getControls(controlName: keyof IOrderApprovalForm): FormControl {
    return this.orderApprovalForm.get(controlName) as FormControl;
  }

  get isOrderApprovalItemDetailsInvalid(): boolean {
    return this.orderApprovalItemDetailsForm.controls.some((group) => group.invalid && group.touched);
  }

  totals$: Observable<IOrderApprovalStaticValues> = combineLatest([
    this.orderApprovalForm.controls.baseTotal.valueChanges.pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$)),
    this.orderApprovalForm.controls.itemBaseTotal.valueChanges.pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$)),
    this.orderApprovalForm.controls.roundOfAmount.valueChanges.pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$)),
    this.orderApprovalForm.controls.grandTotal.valueChanges.pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$))
  ]).pipe(
    map(([baseTotal, itemBaseTotal, roundOfAmount, grandTotal]) => ({
      baseTotal,
      itemBaseTotal,
      roundOfAmount,
      grandTotal
    })),
    shareReplay(1)
  );

  clearRoundOff() {
    this.patchPartialFormValue({
      roundOfAmount: 0,
      isRoundOfCleared: true
    });
    this.calculateTotal();
  }

  autoCalculateRoundOff() {
    this.patchPartialFormValue({
      roundOfAmount: 0,
      isRoundOfCleared: false
    });
    this.calculateTotal();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
