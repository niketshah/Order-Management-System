import { Component, inject } from '@angular/core';
import { ControlContainer, FormGroupDirective, ReactiveFormsModule } from '@angular/forms';
import { FloatLabelModule } from 'primeng/floatlabel';
import { PanelModule } from 'primeng/panel';
import { TextareaModule } from 'primeng/textarea';
import { SalesFormService } from '../../../../services/sales-form.service';
import { InputComponent } from '../../../../../shared/components/input/input.component';

@Component({
  selector: 'app-sales-narration',
  imports: [PanelModule, FloatLabelModule, TextareaModule, ReactiveFormsModule, InputComponent],
  templateUrl: './sales-narration.component.html',
  styleUrl: './sales-narration.component.scss',
  viewProviders: [{ provide: ControlContainer, useExisting: FormGroupDirective }]
})
export class SalesNarrationComponent {
  _formService = inject(SalesFormService);

  get narration() {
    return this._formService.getControls('narration');
  }
}
