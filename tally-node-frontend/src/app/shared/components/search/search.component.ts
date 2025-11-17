import { Component, ElementRef, EventEmitter, Input, Output, ViewChild } from '@angular/core';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { InputTextModule } from 'primeng/inputtext';
import { CommonConstant } from '../../constant/common.constant';
import { debounceTime, distinctUntilChanged, filter, fromEvent, map } from 'rxjs';

@Component({
  selector: 'app-search',
  imports: [IconFieldModule, InputIconModule, InputTextModule],
  templateUrl: './search.component.html',
  styleUrl: './search.component.scss'
})
export class SearchComponent {
  @ViewChild('inputSearch') inputSearch!: ElementRef;

  @Input() placeHolder: string = 'Search Here';
  @Output() onSearch: EventEmitter<string> = new EventEmitter<string>();
  ngAfterViewInit() {
    fromEvent(this.inputSearch.nativeElement, 'input')
      .pipe(
        debounceTime(CommonConstant.MIN_SEARCH_TERM_DEBOUNCE),
        map((event: any) => event.target.value?.trim()?.toLowerCase() || ''),
        filter((value) => !value.length || value.length > CommonConstant.MIN_SEARCH_TERM_CHAR),
        distinctUntilChanged()
      )
      .subscribe((value: string) => {
        this.onSearch.emit(value);
      });
  }
}
