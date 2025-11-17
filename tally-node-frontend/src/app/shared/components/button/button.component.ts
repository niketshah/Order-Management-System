import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { IButtonConfig, ButtonMapper, EButtonType } from '../../models/button.model';
import { TooltipModule } from 'primeng/tooltip';

@Component({
  selector: 'app-button',
  imports: [ButtonModule, TooltipModule],
  templateUrl: './button.component.html',
  styleUrl: './button.component.scss'
})
export class ButtonComponent implements OnChanges {
  ngOnChanges(changes: SimpleChanges): void {
    Object.keys(changes).forEach((key) => {
      if (changes[key].firstChange) return;
      this.overwriteConfig();
    });
  }
  @Input({ required: true }) buttonType!: EButtonType | undefined;
  @Input() tooltipText?: string;
  @Input() tooltipPosition?: IButtonConfig['tooltipPosition'];
  @Input() label?: string;
  @Input() icon?: string;
  @Input() severity!: IButtonConfig['severity'];
  @Input() outlined?: boolean;
  @Input() rounded?: boolean;
  @Input() raised?: boolean;
  @Input() text?: boolean;
  @Input() disabled: boolean = false;
  @Input() loading: boolean = false;
  @Input() hideAutoLoading: boolean = false;
  @Input() styleClass: string = '';

  @Output() onClick = new EventEmitter<MouseEvent>();

  autoLoading: boolean = false;
  buttonConfig: IButtonConfig = {} as IButtonConfig;
  buttonTypeEnum = EButtonType;
  ngOnInit(): void {
    if (this.buttonType) {
      this.buttonConfig = { ...ButtonMapper[this.buttonType] };
    }
    this.overwriteConfig();
  }

  overwriteConfig(): void {
    this.buttonConfig.tooltipText = this.tooltipText ?? this.buttonConfig.tooltipText;
    this.buttonConfig.tooltipPosition = this.tooltipPosition ?? this.buttonConfig.tooltipPosition;
    this.buttonConfig.icon = this.icon ?? this.buttonConfig.icon;
    this.buttonConfig.text = this.text ?? this.buttonConfig.text;
    this.buttonConfig.severity = this.severity ?? this.buttonConfig.severity;
    this.buttonConfig.outlined = this.outlined ?? this.buttonConfig.outlined;
    this.buttonConfig.rounded = this.rounded ?? this.buttonConfig.rounded;
    this.buttonConfig.raised = this.raised ?? this.buttonConfig.raised;
  }

  handleClick(event: MouseEvent): void {
    if (!this.disabled) {
      this.onClick.emit(event);
    }
    if (!this.hideAutoLoading) {
      if (this.buttonType === EButtonType.SUBMIT) {
        this.handleLoading(1000);
      } else if (this.buttonType !== EButtonType.INFO && this.buttonType !== EButtonType.ERROR_INFO) {
        this.handleLoading(500);
      }
    }
  }

  handleLoading(timeOut: number) {
    this.autoLoading = true;
    setTimeout(() => {
      this.autoLoading = false;
    }, timeOut);
  }
}
