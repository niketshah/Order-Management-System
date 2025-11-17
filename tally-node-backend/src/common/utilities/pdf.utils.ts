import { InternalServerErrorException } from '@nestjs/common';
import { spawn } from 'child_process';
import * as fs from 'fs';
import { responseMessage } from './responseMessages.utils';
export class PdfUtils {
  /**
   * Function which will decrypt password protected pdf
   * make sure you installed qpdf lib before using this function https://github.com/qpdf/qpdf/releases
   * Install qpdf in ubuntu using [sudo apt install qpdf]
   * @param filePath
   * @param destination
   * @param password
   * @returns
   */
  static async decrypt(filePath: string, destination: string, password: string = '') {
    return new Promise<void>((resolve, reject) => {
      try {
        const process = spawn('qpdf', ['--decrypt', `--password=${password}`, filePath, destination]);

        let stderr = '';

        process.stderr.on('data', data => {
          stderr += data.toString();
        });

        process.on('close', code => {
          if (code === 0 || code === 3) {
            // Check if output file exists
            if (fs.existsSync(destination) && fs.statSync(destination).size > 0) {
              if (stderr) {
                console.warn(`qpdf warnings:\n${stderr}`);
              }
              resolve();
            } else {
              console.log('ERROR :: Decryption failed: Output file not created or empty.');
              reject(new InternalServerErrorException(responseMessage.errorOccurred('decrypting pdf')));
            }
          } else {
            console.log(`ERROR :: qpdf failed with exit code ${code}: ${stderr}`);
            reject(new InternalServerErrorException(responseMessage.errorOccurred('decrypting pdf')));
          }
        });

        process.on('error', err => {
          reject(err);
        });
      } catch (error) {
        console.log('ERROR ::', error);
        reject(new InternalServerErrorException(responseMessage.errorOccurred('decrypting pdf')));
      }
    });
  }
}
