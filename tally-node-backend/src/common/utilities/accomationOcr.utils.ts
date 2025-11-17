import fs from 'fs';
import axios from 'axios';
import https from 'https';
import FormData from 'form-data';

export class AccomationOcrUtils {
  static isAccomationOcrTest(req: any): boolean {
    return process.env.ACCOMATION_OCR_API_TEST_USERS ? process.env.ACCOMATION_OCR_API_TEST_USERS.split(',').includes(req.userDetails.userId?.toString()) : false;
  }

  static async fetchOcrFromAccomation(filePath: string, ocrVersion: string, req: any) {
    try {
      if (AccomationOcrUtils.isAccomationOcrTest(req)) {
        await axios.get('https://jsonplaceholder.typicode.com/photos');
        return { data: { jobId: Math.floor(100000 + Math.random() * 900000) } };
      } else {
        const formData = new FormData();
        formData.append('file', fs.createReadStream(filePath));

        const response = await axios.post(process.env.ACCOMATION_OCR_INVOICE_API_PATH, formData, {
          httpsAgent: new https.Agent({ rejectUnauthorized: false }),
          headers: {
            'x-api-key': process.env.ACCOMATION_OCR_API_KEY,
            'app-name': process.env.ACCOMATION_OCR_APP_NAME,
            'ocr-version': ocrVersion,
          },
        });
        return response;
      }
    } catch (error) {
      throw error;
    }
  }

  static async fetchOcrJobStatus(jobId: number) {
    try {
      const url = `${process.env.ACCOMATION_GET_JOB_STATUS_API_PATH}?jobId=${jobId}`;
      const response = await axios.get(url, {
        httpsAgent: new https.Agent({ rejectUnauthorized: false }),
        headers: {
          'x-api-key': process.env.ACCOMATION_OCR_API_KEY,
        },
      });
      return response;
    } catch (error) {
      throw error;
    }
  }

  static async fetchBankOcrFromAccomation(filePath: string, ocrVersion: string, req: any) {
    try {
      const formData = new FormData();
      formData.append('file', fs.createReadStream(filePath));

      const response = await axios.post(process.env.ACCOMATION_OCR_BANK_API_PATH, formData, {
        httpsAgent: new https.Agent({ rejectUnauthorized: false }),
        headers: {
          ...formData.getHeaders(),
          'x-api-key': process.env.ACCOMATION_OCR_API_KEY,
          'app-name': process.env.ACCOMATION_OCR_APP_NAME,
          'ocr-version': ocrVersion,
        },
      });
      return response;
    } catch (error) {
      throw error;
    }
  }
}
