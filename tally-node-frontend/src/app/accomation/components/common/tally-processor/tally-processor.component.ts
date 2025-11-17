import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { DialogModule } from 'primeng/dialog';
import { TableModule } from 'primeng/table';
import { ITalleProcessorDataModel } from '../../../../shared/models/tally-processor.model';

@Component({
  selector: 'app-tally-processor',
  imports: [DialogModule, TableModule],
  templateUrl: './tally-processor.component.html',
  styleUrl: './tally-processor.component.scss'
})
export class TallyProcessorComponent implements OnInit, OnChanges {
  totalCount: number = 0;
  successCount: number = 0;
  errorCount: number = 0;
  isDialogVisible: boolean = true;

  @Input('processData') processData: ITalleProcessorDataModel[] = [];

  @Output() onHide: EventEmitter<void> = new EventEmitter();

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['processData']) {
      this.calculateCount();
    }
  }

  ngOnInit(): void { }

  calculateCount() {
    if (this.processData?.length) {
      this.totalCount = this.processData.length;
      this.successCount = 0;
      this.errorCount = 0;
      this.processData.forEach((e) => {
        if (e.status === 'success') {
          this.successCount++;
        } else if (e.status === 'error') {
          this.errorCount++;
        }
      });
    }

    setTimeout(() => {
      this.isDialogVisible = false
    }, 3000)
  }
}
