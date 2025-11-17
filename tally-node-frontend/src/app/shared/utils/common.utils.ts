import { AbstractControl, ValidationErrors } from '@angular/forms';
import { ILedgerGroupDataModel } from '../models/tallyMasterData.model';
import * as fuzzball from 'fuzzball';

const NON_ALPHANUMERIC_RE = /[^a-z0-9 ]/gi;
const MULTI_SPACE_RE = /\s+/g;
const FUZZY_THRESHOLD = 90;

export function hsnSacCodeLengthValidator(control: AbstractControl): ValidationErrors | null {
  const value = control.value;
  if (value == null || value === '') {
    return null; // don't validate empty (use `Validators.required` if needed)
  }

  const validLengths = [2, 4, 6, 8];
  const isValidLength = validLengths.includes(value.toString().length);

  return isValidLength ? null : { invalidHsnLength: true };
}

export function findTopLevelReservedGroupName(groupName: string, ledgersGroups: ILedgerGroupDataModel[]): string | null {
  const group = ledgersGroups.find((e) => e.groupName === groupName);
  if (group) {
    if (group.reservedName) {
      return group.reservedName;
    } else if (group.parentGroupName) {
      return findTopLevelReservedGroupName(group.parentGroupName, ledgersGroups);
    }
    return null;
  }
  return null;
}

export function findMatching<T extends object>(dropdown: T[] | null | undefined, value: string | null | undefined, key?: Extract<keyof T, string>): T | null {
  if (!dropdown || !value) return null;

  const target = normalize(value);
  if (!target) return null;

  let bestMatch: T | null = null;
  let bestScore = -1;

  const checkCandidate = (candidate: string, item: T) => {
    const { matched, score } = isBothStringSimilar(candidate, target);
    if (matched && score > bestScore) {
      bestScore = score;
      bestMatch = item;
    }
  };

  if (key) {
    for (const item of dropdown) {
      const candidate = (item as any)[key];
      if (typeof candidate === 'string') {
        checkCandidate(candidate, item);
      }
    }
  } else {
    for (const item of dropdown) {
      const keys = Object.keys(item) as Array<Extract<keyof T, string>>;
      for (const k of keys) {
        const val = (item as any)[k];
        if (typeof val === 'string') {
          checkCandidate(val, item);
        }
      }
    }
  }

  return bestMatch;
}

export function isBothStringSimilar(str1: string | null | undefined, normalizedStr2: string): { matched: boolean; score: number } {
  if (!str1 || !normalizedStr2) return { matched: false, score: 0 };

  const norm1 = normalize(str1);
  if (!norm1) return { matched: false, score: 0 };

  const score = fuzzball.token_sort_ratio(norm1, normalizedStr2);
  return { matched: score > FUZZY_THRESHOLD, score };
}

export function normalize(text: string | null | undefined): string {
  if (!text) return '';
  return text.toLowerCase().replace(NON_ALPHANUMERIC_RE, '').replace(MULTI_SPACE_RE, ' ').trim();
}
