import { Component, Input, OnChanges, OnInit, SimpleChanges, ViewChild } from '@angular/core';
import { ITalleProcessorDataModel } from '../../../../shared/models/tally-processor.model';
import { ProgressBarModule } from 'primeng/progressbar';
import { Popover, PopoverModule } from 'primeng/popover';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { EButtonType } from '../../../../shared/models/button.model';

@Component({
  selector: 'app-tally-progress-bar',
  imports: [ProgressBarModule, PopoverModule, ButtonComponent],
  templateUrl: './tally-progress-bar.component.html',
  styleUrl: './tally-progress-bar.component.scss'
})
export class TallyProgressBarComponent implements OnInit, OnChanges {
  totalCount: number = 0;
  successCount: number = 0;
  errorCount: number = 0;
  value: number = 0;
  buttonType = EButtonType;

  @Input('processData') processData: ITalleProcessorDataModel[] = [];

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['processData']) {
      this.calculateCount();
    }
  }

  ngOnInit(): void {}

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
      this.value = ((this.successCount + this.errorCount) * 100) / this.totalCount;
    }
  }
}
