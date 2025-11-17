import { Component, inject, OnDestroy } from '@angular/core';
import { Subscription } from 'rxjs';
import { LoaderService } from '../../services/loader.service';

@Component({
  selector: 'app-loader',
  imports: [],
  templateUrl: './loader.component.html',
  styleUrl: './loader.component.scss'
})
export class LoaderComponent implements OnDestroy {
  loading: boolean = false;
  subscription: Subscription = new Subscription();

  private readonly loaderService = inject(LoaderService);

  ngOnInit(): void {
    this.subscription.add(
      this.loaderService.isLoading.subscribe((value: boolean) => {
        this.loading = value;
      })
    );
  }

  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }
}
