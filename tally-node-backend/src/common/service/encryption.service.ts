import { BadRequestException, Injectable } from '@nestjs/common';
import { createCipheriv, createDecipheriv } from 'crypto';
import { responseMessage } from '../utilities/responseMessages.utils';

@Injectable()
export class EncryptionService {
  private readonly algorithm = 'aes-256-cbc';
  private readonly key = Buffer.from(process.env.ENCRYPTION_SECRET_KEY, 'utf-8');
  private readonly iv = Buffer.from(process.env.ENCRYPTION_IV, 'utf-8');

  // Encrypt
  encrypt(toEncrypt: any): string {
    try {
      const text = JSON.stringify(toEncrypt);
      const cipher = createCipheriv(this.algorithm, this.key, this.iv);
      let encrypted = cipher.update(text, 'utf8', 'hex');
      encrypted += cipher.final('hex');
      return encrypted;
    } catch (error) {
      console.error(error);
      throw new BadRequestException(responseMessage.errorOccurred('Encrypt Text'));
    }
  }

  // Decrypt
  decrypt(encryptedText: string): any {
    try {
      const decipher = createDecipheriv(this.algorithm, this.key, this.iv);
      let decrypted = decipher.update(encryptedText, 'hex', 'utf8');
      decrypted += decipher.final('utf8');
      const text = JSON.parse(decrypted);
      return text;
    } catch (error) {
      console.error(error);
      throw new BadRequestException(responseMessage.errorOccurred('Decrypt Text'));
    }
  }
}
