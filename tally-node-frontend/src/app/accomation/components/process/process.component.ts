import { Component, Input } from '@angular/core';
import { ProgressBarModule } from 'primeng/progressbar';

@Component({
  selector: 'app-process',
  imports: [ProgressBarModule],
  templateUrl: './process.component.html',
  styleUrl: './process.component.scss'
})
export class ProcessComponent {
  @Input() currentStep: number = 1;

  ngOnInit(): void {}

  getProgressWidth() {
    if (this.currentStep == 1) {
      return 50;
    } else if (this.currentStep >= 2) {
      return 100;
    } else {
      return (this.currentStep - 1) * 100;
    }
  }

  getSecondProgressWidth() {
    if (this.currentStep == 2) {
      return 50;
    } else if (this.currentStep >= 3) {
      return 100;
    } else if (this.currentStep == 1) {
      return 0;
    } else {
      return (this.currentStep - 2) * 100;
    }
  }

  getThirdProgressWidth() {
    if (this.currentStep == 3) {
      return 50;
    } else if (this.currentStep === 4) {
      return 100;
    } else {
      return 0;
    }
  }
}
