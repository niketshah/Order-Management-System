import { Component, inject } from '@angular/core';
import { FloatLabelModule } from 'primeng/floatlabel';
import { PanelModule } from 'primeng/panel';
import { TextareaModule } from 'primeng/textarea';
import { ControlContainer, FormGroupDirective, ReactiveFormsModule } from '@angular/forms';
import { ExpenseFormService } from '../../../../services/expense-form.service';
import { InputComponent } from '../../../../../shared/components/input/input.component';

@Component({
  selector: 'app-expense-narration',
  imports: [PanelModule, FloatLabelModule, TextareaModule, ReactiveFormsModule, InputComponent],
  templateUrl: './expense-narration.component.html',
  styleUrl: './expense-narration.component.scss',
  viewProviders: [{ provide: ControlContainer, useExisting: FormGroupDirective }]
})
export class ExpenseNarrationComponent {
  formService = inject(ExpenseFormService);

  get narration() {
    return this.formService.getControls('narration');
  }
}
