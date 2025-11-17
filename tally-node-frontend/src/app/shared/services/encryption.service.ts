import * as CryptoJS from 'crypto-js';
import { environment } from '../../../environments/environment';

export class EncryptionService {
  // Define the encryption key that will be used for both encryption and decryption.
  // It's essential to keep this key secure in production, perhaps loading it from a safe source.
  static key: string = environment.reCAPTCHA?.siteKey; // Key in used Set from environment file

  constructor() {}

  /**
   * Encrypts the given data string using AES encryption algorithm.
   *
   * @param data The string that you want to encrypt.
   * @returns The encrypted string.
   */
  static encryptData(data: string): string {
    try {
      // Using AES encryption from CryptoJS library with the provided key.
      return CryptoJS.AES.encrypt(data, this.key).toString();
    } catch (e) {
      // If encryption fails, log the error and return an empty string
      console.error('Encryption failed:', e);
      return '';
    }
  }

  /**
   * Decrypts the given encrypted data string back into its original format.
   *
   * @param data The encrypted string that you want to decrypt.
   * @returns The decrypted string (original data) if successful, or an empty string if failed.
   */
  static decryptData(data: string): string {
    try {
      // Using AES decryption from CryptoJS library with the provided key.
      const bytes = CryptoJS.AES.decrypt(data, this.key);

      // Convert the decrypted bytes back to a readable UTF-8 string
      return bytes.toString(CryptoJS.enc.Utf8);
    } catch (e) {
      // If decryption fails, log the error and return an empty string
      console.error('Decryption failed:', e);
      return '';
    }
  }
}
