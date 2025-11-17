import { FormGroup } from '@angular/forms';
import { ILedgerGroupDataModel } from '../models/tallyMasterData.model';

export const saveExcelFile = (buffer: any, fileName: string): void => {
  const data: Blob = new Blob([buffer], { type: 'application/octet-stream' });
  const url: string = window.URL.createObjectURL(data);
  const a: HTMLAnchorElement = document.createElement('a');
  a.href = url;
  a.download = `${fileName}.xlsx`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.URL.revokeObjectURL(url);
};

export const ConvertDateIntoString = (date: Date): string | null => {
  if (typeof date === 'object') {
    try {
      var year = date.getFullYear();
      var month = (date.getMonth() + 1).toString().padStart(2, '0'); // Months are zero-based
      var day = date.getDate().toString().padStart(2, '0');

      return `${year}-${month}-${day}`;
    } catch (error) {
      return null;
    }
  } else {
    return null;
  }
};

export const parseToNumericValue = (value: any) => {
  if (value === '' || value === null || value === undefined) {
    return 0.0;
  } else {
    value = value.toString().replace(',', '');
    if (!isNaN(value)) {
      return parseFloat(value);
    }
    return 0.0;
  }
};

export const extractNumericValues = (value: string | number, precision: number = 2): number => {
  if (typeof value === 'number') {
    return value ? +parseFloat(value.toString()).toFixed(precision) : 0;
  }
  const regex = /\d+(\.\d+)?/g;
  const matches = value.match(regex);
  const val = matches ? matches.join('') : '';
  return parseFloat(val);
};

export const getFileExtension = (fileName: string): string => {
  return fileName.split('.').pop()?.toLowerCase() || '';
};

export const resizeImage = (file: File, maxWidth: number, maxHeight: number, callback: (resizedImageBlob: Blob) => void): void => {
  const reader = new FileReader();
  reader.onload = (event: any) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d')!;
      let width = img.width;
      let height = img.height;

      if (width > height) {
        if (width > maxWidth) {
          height = Math.round((height *= maxWidth / width));
          width = maxWidth;
        }
      } else {
        if (height > maxHeight) {
          width = Math.round((width *= maxHeight / height));
          height = maxHeight;
        }
      }
      canvas.width = width;
      canvas.height = height;
      ctx.drawImage(img, 0, 0, width, height);

      canvas.toBlob((blob) => {
        callback(blob!);
      }, file.type);
    };
    img.src = event.target.result;
  };
  reader.readAsDataURL(file);
};

export const parseDate = (dateString: string) => {
  const months = {
    Jan: 0,
    Feb: 1,
    Mar: 2,
    Apr: 3,
    May: 4,
    Jun: 5,
    Jul: 6,
    Aug: 7,
    Sep: 8,
    Oct: 9,
    Nov: 10,
    Dec: 11
  };
  let year: number;
  let day: number;
  if (dateString?.includes('-')) {
    const parts = dateString.split('-');
    if (parts[0].length === 4) {
      return new Date(dateString);
    }
    const monthStr = parts[1];
    let month: number;
    if (isNaN(parseInt(monthStr))) {
      month = months[monthStr as keyof typeof months];
      year = parseInt(parts[2].length === 2 ? '20' + parts[2].toString() : parts[2].toString());
      day = parseInt(parts[0]);
    } else {
      year = parseInt(parts[2].length === 2 ? '20' + parts[2].toString() : parts[2].toString());
      dateString = year + '/' + dateString.split('/')[1] + '/' + dateString.split('/')[0];
      return new Date(dateString);
    }

    return new Date(year, month, day);
  }

  if (dateString?.includes('~')) {
    dateString = dateString.split('~')[1].trim();
    return dateString;
  }

  if (dateString?.includes('/')) {
    const yyyy = dateString.split('/')[2].length === 2 ? '20' + dateString.split('/')[2] : dateString.split('/')[2];
    dateString = yyyy + '/' + dateString.split('/')[1] + '/' + dateString.split('/')[0];
    const returnDate = new Date(dateString);
    return returnDate;
  }

  if (dateString?.includes('.')) {
    const yyyy = dateString.split('.')[2].length === 2 ? '20' + dateString.split('.')[2] : dateString.split('.')[2];
    dateString = yyyy + '/' + dateString.split('.')[1] + '/' + dateString.split('.')[0];
    const returnDate = new Date(dateString);
    return returnDate;
  }
  return dateString;
};

export function markFormGroupTouched(formGroup: FormGroup) {
  formGroup.markAsDirty();
  formGroup.markAllAsTouched();
  Object.values(formGroup.controls).forEach((control) => {
    control.markAsDirty();
    control.markAsTouched();
    control.updateValueAndValidity();
    if (control instanceof FormGroup) {
      markFormGroupTouched(control);
    }
  });
}

export function checkForNull(value: any) {
  if (value === undefined || value === null || value === '') {
    return '';
  }
  return value;
}
export const toFixedNumber = (num: any) => {
  const parsed = typeof num === 'number' ? num : parseFloat(num);
  if (isNaN(parsed)) return 0;
  return Number(parsed.toFixed(2));
};

export function flattenLedgerGroups(groups: ILedgerGroupDataModel[]): ILedgerGroupDataModel[] {
  const result: ILedgerGroupDataModel[] = [];

  const traverse = (group: ILedgerGroupDataModel) => {
    result.push({ ...group, children: [] }); // Push group without children to avoid reference issues
    group.children?.forEach(traverse); // Recursively traverse children
  };

  groups?.forEach(traverse);
  return result;
}

export function downloadFile(fileUrl: string, fileName: string) {
  const a = document.createElement('a'); //
  a.href = fileUrl;
  a.target = '_blank';
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

export function truncateText(text: string | undefined | null, limit: number = 50, trail: string = '...'): string {
  if (!text) return '';
  return text.length > limit ? text.substring(0, limit) + trail : text;
}

export function generateUUID() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8; // Version 4 UUID
    return v.toString(16);
  });
}

export function getMissingRequiredFields(formGroup: FormGroup): string[] {
  const missingFields: string[] = [];

  const collect = (group: any) => {
    Object.keys(group.controls).forEach((key) => {
      const control = group.get(key);

      // Skip internal fields like "GUID"
      if (key.toLowerCase().includes('guid')) return;

      if (control.invalid && control.errors?.['required']) {
        const label = key
          .replace(/([a-z])([A-Z])/g, '$1 $2') // camelCase to space
          .replace(/^./, (s) => s.toUpperCase()); // capitalize first letter

        if (!missingFields.includes(label)) {
          missingFields.push(label);
        }
      }

      if (control.controls) collect(control); // recursively go into nested form groups
    });
  };

  collect(formGroup);

  return missingFields;
}

export function removeWhiteSpaceAndLower(str: string | undefined | null) {
  if (!str) return '';
  return str.toLowerCase().replace(/\s+/g, '').trim() || '';
}

export function formateAddress(
  add1: string | undefined,
  add2: string | undefined,
  add3: string | undefined,
  add4: string | undefined,
  add5: string | undefined,
  state: string | undefined,
  pin: string | undefined
) {
  let formattedAddress: string = '';

  if (add1) {
    formattedAddress += add1;
  }

  if (formattedAddress.length) {
    formattedAddress += ',';
  }

  if (add2) {
    formattedAddress += add2;
  }

  if (formattedAddress.length) {
    formattedAddress += ',';
  }

  if (add3) {
    formattedAddress += add3;
  }

  if (formattedAddress.length) {
    formattedAddress += ',';
  }

  if (add4) {
    formattedAddress += add4;
  }

  if (formattedAddress.length) {
    formattedAddress += ',';
  }

  if (add5) {
    formattedAddress += add5;
  }

  if (formattedAddress.length) {
    formattedAddress += '. ';
  }

  if (state) {
    formattedAddress += state;
  }

  if (formattedAddress.length) {
    formattedAddress += '. ';
  }

  if (pin) {
    formattedAddress += pin;
  }

  if (formattedAddress.length) {
    formattedAddress += '.';
  }

  return formattedAddress;
}

export const previewBlob = (blob: Blob, mimeType = 'application/pdf') => {
  const file = new Blob([blob], { type: mimeType });
  const fileURL = URL.createObjectURL(file);
  window.open(fileURL, '_blank');
};

export function calculateEditedAmount(
  amount: number,
  CGSTRate: number | null,
  SGSTRate: number | null,
  IGSTRate: number | null,
  CGSTAmount?: number | null,
  SGSTAmount?: number | null,
  IGSTAmount?: number | null
) {
  // CGST & SGST
  if ((CGSTRate == null || CGSTRate === 0) && (SGSTRate == null || SGSTRate === 0)) {
    CGSTAmount = 0;
    SGSTAmount = 0;
  } else if ((CGSTAmount == null || CGSTAmount === 0) && (SGSTAmount == null || SGSTAmount === 0)) {
    CGSTAmount = toFixedNumber((amount * (CGSTRate ?? 0)) / 100);
    SGSTAmount = CGSTAmount;
  } else if (CGSTAmount != null && (SGSTAmount == null || SGSTAmount === 0)) {
    CGSTAmount = toFixedNumber(CGSTAmount);
    SGSTAmount = CGSTAmount;
  } else if (SGSTAmount != null && (CGSTAmount == null || CGSTAmount === 0)) {
    SGSTAmount = toFixedNumber(SGSTAmount);
    CGSTAmount = SGSTAmount;
  } else {
    CGSTAmount = toFixedNumber(CGSTAmount!);
    SGSTAmount = CGSTAmount;
  }

  // IGST
  if (IGSTRate == null || IGSTRate === 0) {
    IGSTAmount = 0;
  } else if (CGSTAmount === 0 && SGSTAmount === 0) {
    IGSTAmount = IGSTAmount == null || IGSTAmount === 0 ? toFixedNumber((amount * IGSTRate) / 100) : toFixedNumber(IGSTAmount);
  } else {
    IGSTAmount = 0;
  }

  return { CGSTAmount, SGSTAmount, IGSTAmount };
}
