import { Component, inject, Input } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { NgxImageZoomModule } from 'ngx-image-zoom';
import { SharedService } from '../../../../shared/services/shared.service';
import { resizeImage } from '../../../../shared/utilities/general';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { EButtonType } from '../../../../shared/models/button.model';

@Component({
  selector: 'app-file-render',
  imports: [NgxImageZoomModule, ButtonComponent],
  templateUrl: './file-render.component.html',
  styleUrl: './file-render.component.scss'
})
export class FileRenderComponent {
  thumbnailFileSrc = '';
  src: SafeResourceUrl = '';
  imageState: string = '0';
  sanitizer = inject(DomSanitizer);
  _sharedService = inject(SharedService);
  @Input({ required: true }) fileExtension!: string;
  @Input({ required: true }) file!: string;
  buttonType = EButtonType;
  ngOnInit() {
    this.loadPDFFile(this.file, this.fileExtension, this.sanitizer);
  }

  imageRotate() {
    const currentAngle = parseInt(this.imageState, 10);
    const nextAngle = (currentAngle + 90) % 360;
    this.imageState = nextAngle.toString();
  }

  loadPDFFile(path: string, fileExtension: string, sanitizer: DomSanitizer) {
    return new Promise((resolve, reject) => {
      this.fileExtension = fileExtension.substring(1);
      this.src = sanitizer.bypassSecurityTrustResourceUrl(path);
      if ('pdf' !== this.fileExtension.toLowerCase()) {
        // Fetch the file data and resize if needed
        this._sharedService.getFileBySignedUrl(path).subscribe({
          next: (data: any) => {
            resizeImage(data, 650, 650, (resizedImageBlob: Blob) => {
              const resizedFile = new File([resizedImageBlob], data.name, {
                type: data.type
              });
              const fileUrl = this.generateFileSrc(resizedFile);
              resolve(fileUrl);
            });
          },
          error: (error) => reject(error)
        });
      }
    });
  }

  generateFileSrc(fileData: Blob): string {
    if (fileData) {
      // Create a URL for the file and store it in thumbnailFileSrc
      this.thumbnailFileSrc = URL.createObjectURL(fileData);
      return this.thumbnailFileSrc;
    }
    return '';
  }
}
