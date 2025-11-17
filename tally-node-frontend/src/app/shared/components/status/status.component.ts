import { Component, Input, SimpleChanges } from '@angular/core';
import { TagModule } from 'primeng/tag';
import { EExpenseApprovalProcessStatus, EInvoiceStatus, EOrderApprovalProcessStatus, EStatus } from '../../models/common.model';

@Component({
  selector: 'app-status',
  imports: [TagModule],
  templateUrl: './status.component.html',
  styleUrl: './status.component.scss'
})
export class StatusComponent {
  @Input({ required: true }) value!: string;
  @Input() type: 'invoice' = 'invoice';
  @Input() severity: 'success' | 'secondary' | 'info' | 'warn' | 'danger' | 'contrast' | undefined;
  statusConfig = {} as IStatusConfig;
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['value'] || changes['severity']) {
      this.computeStatusConfig();
    }
  }

  private computeStatusConfig(): void {
    const mapped = StatusMapper[this.value as EInvoiceStatus] ?? { severity: undefined };
    this.statusConfig = { ...mapped };
    this.statusConfig.severity = this.severity ?? this.statusConfig.severity;
  }
}

interface IStatusConfig {
  severity: 'success' | 'secondary' | 'info' | 'warn' | 'danger' | 'contrast' | undefined;
}

const StatusMapper: Record<EInvoiceStatus | EStatus | EExpenseApprovalProcessStatus | EOrderApprovalProcessStatus, IStatusConfig> = {
  [EInvoiceStatus.PROCESSING]: {
    severity: 'secondary'
  },
  [EInvoiceStatus.UPLOADED]: {
    severity: 'secondary'
  },
  [EInvoiceStatus.ERROR]: {
    severity: 'danger'
  },
  [EInvoiceStatus.SAVED]: {
    severity: 'secondary'
  },
  [EInvoiceStatus.COMPLETED]: {
    severity: 'success'
  },
  [EInvoiceStatus.UNDER_REVIEW]: {
    severity: 'info'
  },
  [EInvoiceStatus.APPROVED]: {
    severity: 'success'
  },
  [EInvoiceStatus.DUPLICATE]: {
    severity: 'warn'
  },
  [EInvoiceStatus.CONVERTED_FROM_INVOICE]: {
    severity: 'warn'
  },
  [EInvoiceStatus.ERROR_FROM_TALLY]: {
    severity: 'warn'
  },
  [EInvoiceStatus.ARCHIVED]: {
    severity: 'success'
  },
  [EStatus.ACTIVE]: {
    severity: 'success'
  },
  [EStatus.DEACTIVE]: {
    severity: 'danger'
  },
  [EExpenseApprovalProcessStatus.REJECTED]: {
    severity: 'danger'
  },
  [EOrderApprovalProcessStatus.PENDING]: {
    severity: 'secondary'
  }
};
