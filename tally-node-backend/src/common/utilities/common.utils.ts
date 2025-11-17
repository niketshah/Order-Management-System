import AdmZip from 'adm-zip';
import { Request, Response } from 'express';
import fs, { readFileSync, promises as fsPromise } from 'fs';
import { PDFDocument } from 'pdf-lib';
import { PdfUtils } from './pdf.utils';
import { join } from 'path';
import Handlebars from 'handlebars';
import bwipJs from 'bwip-js';
import puppeteer from 'puppeteer';
import { Company } from 'src/entities/company.entity';
import { EGstType } from './db.utils';

Handlebars.registerHelper('formatDecimal', function (value, decimals = 3) {
  const number = parseFloat(value);
  if (isNaN(number)) return value;

  return number.toLocaleString('en-IN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
});
Handlebars.registerHelper('roundOff', function (number, decimals = 2) {
  const num = parseFloat(number);
  if (isNaN(num)) return number;

  const formattedNumber = num.toLocaleString('en-IN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });

  return num > 0 ? `+${formattedNumber}` : formattedNumber;
});

Handlebars.registerHelper('splitLines', function (text, options) {
  const lines = text
    ?.split('\n')
    .filter(Boolean)
    .map(line => line.replace(/^\d+\.\s*/, '')); // Remove leading numbers like "1. "

  return lines?.map(line => `<li>${line}</li>`).join('') || '';
});

Handlebars.registerHelper('slice', function (str, start, end) {
  if (typeof str !== 'string') return '';
  return str.slice(start, end);
});

Handlebars.registerHelper('op', function (v1, operator, v2) {
  switch (operator) {
    case '==':
      return v1 == v2;
    case '===':
      return v1 === v2;
    case '<':
      return v1 < v2;
    case '<=':
      return v1 <= v2;
    case '>':
      return v1 > v2;
    case '>=':
      return v1 >= v2;
    case '&&':
      return v1 && v2;
    case '||':
      return v1 || v2;
    case '!=':
      return v1 != v2;
    case '!==':
      return v1 !== v2;
    default:
      return;
  }
});
export class CommonUtils {
  static getIpFromReq(req: Request) {
    return (req.headers['x-forwarded-for'] || req.connection.remoteAddress) as string;
  }

  static generateRandomNumber(length: number): number {
    const min = Math.pow(10, length - 1); // Minimum value for the OTP length
    const max = Math.pow(10, length) - 1; // Maximum value for the OTP length

    // Generate a random number within the specified range
    const otp = Math.floor(Math.random() * (max - min + 1)) + min;

    return otp;
  }

  static removeFile = (file: Express.Multer.File) => {
    // Handle errors and optionally remove the local file
    if (fs.existsSync(file.path)) {
      fs.unlinkSync(file.path);
    }
  };

  static removeFiles = (files: Express.Multer.File[]) => {
    if (files?.length) {
      files.forEach(file => {
        this.removeFile(file);
      });
    }
  };

  static removeFileByPath = (filePath: string) => {
    // Handle errors and optionally remove the local file
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  };

  static async splitPdfFilePages(file: Express.Multer.File, fromPage: number, toPage: number) {
    const UPLOADS_DIR = process.env.UPLOADS_DIR || 'uploads';
    await fsPromise.mkdir(UPLOADS_DIR, { recursive: true });

    // Step 1: Read pdf
    const pdfBuffer = fs.readFileSync(file.path);
    const pdfDoc = await PDFDocument.load(pdfBuffer, { ignoreEncryption: true });
    const totalPages = pdfDoc.getPageCount();

    const splittedFileNames: string[] = [];

    for (let i = 0; i < totalPages; i++) {
      if (fromPage - 1 <= i && toPage - 1 >= i) {
        const newPdf = await PDFDocument.create();
        const [page] = await newPdf.copyPages(pdfDoc, [i]);
        newPdf.addPage(page);

        const pdfBytes = await newPdf.save();
        const fileName = `${file.filename}-page-${i + 1}.pdf`;
        const newFilePath = `${UPLOADS_DIR}/${fileName}`;
        fs.writeFileSync(newFilePath, pdfBytes);
        splittedFileNames.push(fileName);
      }
    }
    return splittedFileNames;
  }

  static validateAndFormatDate(dateString: string): string {
    try {
      if (!dateString) return '';

      const months: Record<string, number> = {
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
        Dec: 11,
      };

      const fullMonthNames: Record<string, number> = {
        January: 0,
        February: 1,
        March: 2,
        April: 3,
        May: 4,
        June: 5,
        July: 6,
        August: 7,
        September: 8,
        October: 9,
        November: 10,
        December: 11,
      };

      let year: number, month: number, day: number;

      // Handle "~" separator
      if (dateString.includes('~')) {
        return new Date(dateString.split('~')[1].trim()).toISOString().slice(0, 10);
      }

      // Handle "Month DD, YYYY" format (e.g., "January 25, 2016")
      const monthDayYearMatch = dateString.match(/^([A-Za-z]+) (\d{1,2}), (\d{4})$/);
      if (monthDayYearMatch) {
        month = fullMonthNames[monthDayYearMatch[1]];
        if (month === undefined) return '';
        day = parseInt(monthDayYearMatch[2]);
        year = parseInt(monthDayYearMatch[3]);
        return new Date(year, month, day).toISOString().slice(0, 10);
      }

      const separator = dateString.includes('-') ? '-' : dateString.includes('/') ? '/' : dateString.includes('.') ? '.' : null;

      if (separator) {
        const parts = dateString.split(separator);
        if (parts.length !== 3) return '';

        // Handle YYYY-MM-DD format
        if (parts[0].length === 4) {
          return new Date(dateString).toISOString().slice(0, 10);
        }

        // Handle DD-MMM-YYYY or DD-MM-YY
        if (isNaN(parseInt(parts[1]))) {
          month = months[parts[1]];
          if (month === undefined) return '';
          year = parseInt(parts[2].length === 2 ? '20' + parts[2] : parts[2].length > 4 ? parts[2].slice(0, 4) : parts[2]);
          day = parseInt(parts[0]);
        } else {
          // Handle DD-MM-YYYY, DD/MM/YYYY, or DD.MM.YYYY
          day = parseInt(parts[0]);
          month = parseInt(parts[1]) - 1;
          year = parseInt(parts[2].length === 2 ? '20' + parts[2] : parts[2].length > 4 ? parts[2].slice(0, 4) : parts[2]);
        }

        return new Date(year, month, day).toISOString().slice(0, 10);
      }

      return '';
    } catch (e) {
      console.error(e);
      return '';
    }
  }

  static extractNumericValues(value: string, precision: number = 2) {
    if (typeof value === 'number') {
      return value ? +parseFloat(value).toFixed(precision) : 0;
    }
    const regex = /\d+(\.\d+)?/g;
    const matches = value?.match(regex);
    const val = matches?.length ? matches.join('') : '';
    return val ? +parseFloat(val).toFixed(precision) : 0;
  }

  static sanitizeXmlText(text: string): string {
    return text
      .replaceAll(/&(?!#\d+;)/g, '&amp;') // Replace & only if it's not followed by # and a number
      .replaceAll(/'/g, '&apos;'); // Escape single quotes
  }

  static toFixedNumber = (number: number) => {
    if (!number) {
      number = 0;
    }
    return Number(parseFloat(number.toFixed(2)));
  };

  static readFileDataFromZipBase64(base64String: string, fileName: string) {
    // Step 1: Decode Base64 to Buffer
    const zipBuffer = Buffer.from(base64String, 'base64');

    // Step 2: Load ZIP from Buffer
    const zip = new AdmZip(zipBuffer);

    // Step 3: Read a specific file inside the ZIP
    const zipEntry = zip.getEntry(fileName);

    if (zipEntry) {
      const fileContent = zipEntry.getData().toString('utf-8'); // Convert to string (assuming it's text-based)
      return fileContent;
    } else {
      return null;
    }
  }

  static async trimPdfFilePages(file: Express.Multer.File, fromPage: number, toPage: number, headerPage: number, password: string | undefined) {
    const UPLOADS_DIR = process.env.UPLOADS_DIR || 'uploads';
    await fsPromise.mkdir(UPLOADS_DIR, { recursive: true });

    // Step 1: Read pdf
    let filePath = file.path;
    const destination = `${filePath}-decrypted.pdf`;
    filePath = destination;
    await PdfUtils.decrypt(file.path, destination, password);
    const pdfBuffer = fs.readFileSync(filePath);
    const pdfDoc = await PDFDocument.load(pdfBuffer, { ignoreEncryption: true });

    const totalPages = pdfDoc.getPageCount();

    if (fromPage < 1 || headerPage < 1 || toPage > totalPages || headerPage > totalPages || fromPage > toPage) {
      throw new Error('Invalid page range');
    }

    const newPdf = await PDFDocument.create();
    if (headerPage > toPage || headerPage < fromPage) {
      const [page] = await newPdf.copyPages(pdfDoc, [headerPage - 1]);
      newPdf.addPage(page);
    }
    for (let i = fromPage - 1; i <= toPage - 1; i++) {
      const [page] = await newPdf.copyPages(pdfDoc, [i]);
      newPdf.addPage(page);
    }

    const pdfBytes = await newPdf.save();

    const fileName = `${file.filename}-trimmed.pdf`;
    const newFilePath = `${UPLOADS_DIR}/${fileName}`;
    fs.writeFileSync(newFilePath, pdfBytes);

    const trimmedFile: Express.Multer.File = {
      ...file,
      buffer: Buffer.from(pdfBytes),
      size: pdfBytes.length,
      path: newFilePath,
      mimetype: 'application/pdf',
      originalname: fileName,
    };
    CommonUtils.removeFileByPath(filePath);
    return trimmedFile;
  }

  static stripToLowerText(text: string): string {
    return text ? text.toLowerCase().replaceAll(/[^A-Za-z0-9]+/g, '') : null;
  }

  static handlebarCompileFile = (templateName: string, data: any) => {
    const templatePath = join('./templates', `${templateName}.hbs`);
    const templateContent = readFileSync(templatePath, 'utf-8');
    const template = Handlebars.compile(templateContent);
    return template(data);
  };

  static convertObjectIntoArray<T>(object: T | Array<T>): Array<T> {
    if (Array.isArray(object)) {
      return object;
    } else if (object) {
      return [object];
    } else {
      return [];
    }
  }

  static toBoolean(str: string): boolean {
    return 'true' === str;
  }

  static paginateArray<T>(array: T[], page: number = 1, limit: number = 20) {
    const totalItems = array.length;
    const totalPages = Math.ceil(totalItems / limit);
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;

    const paginatedItems = array.slice(startIndex, endIndex);

    return {
      pagination: {
        page,
        limit,
        totalItems,
        totalPages,
      },
      data: paginatedItems,
    };
  }

  static sortArray<T>(array: T[], field: string, order: 'asc' | 'desc' = 'asc'): T[] {
    return array.sort((a, b) => {
      const valA = a[field];
      const valB = b[field];

      if (typeof valA === 'string') {
        return order === 'asc' ? valA.localeCompare(valB) : valB.localeCompare(valA);
      }

      return order === 'asc' ? valA - valB : valB - valA;
    });
  }

  static generateCode(name: string): string {
    const namePart = name.toUpperCase().slice(0, 4);
    const digitCount = 8 - namePart.length;
    const randomDigits = Array.from({ length: digitCount }, () => Math.floor(Math.random() * 10)).join('');
    return namePart + randomDigits;
  }

  static flatHeaders(headers: string[]): string {
    return headers
      .map(str =>
        str
          .replace(/[^a-zA-Z0-9 ]+/g, '')
          .replace(/\s+/g, ' ')
          .trim()
          .toLowerCase()
          .toLowerCase(),
      )
      .sort((a, b) => a.localeCompare(b))
      .join(',');
  }

  static async generateQRCode(url: string): Promise<string> {
    if (!url) return;
    try {
      const qrCodeDataUrl = await bwipJs.toBuffer({
        bcid: 'qrcode', // Barcode type
        text: url, // Text to encode
        scale: 1,
        includetext: true, // Show human-readable text
        textxalign: 'center', // Always good to set this
      });
      return 'data:image/png;base64,' + qrCodeDataUrl.toString('base64');
    } catch (error) {
      throw error;
    }
  }

  static async generateBarCode(number: string): Promise<string> {
    if (!number) return;
    try {
      const qrCodeDataUrl = await bwipJs.toBuffer({
        bcid: 'code128', // Barcode type
        text: number, // Text to encode
        height: 8, // Height of the barcode in millimeters
        includetext: true, // Show human-readable text
        textxalign: 'center', // Always good to set this
      });
      return 'data:image/png;base64,' + qrCodeDataUrl.toString('base64');
    } catch (error) {
      throw error;
    }
  }

  static formateAddress(add1: string, add2: string, place: string, state: string, pin: string) {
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

    if (place) {
      formattedAddress += place;
    }

    if (formattedAddress.length) {
      formattedAddress += ',';
    }

    if (state) {
      formattedAddress += state;
    }

    if (formattedAddress.length) {
      formattedAddress += '. ';
    }

    if (pin) {
      formattedAddress += pin;

      if (formattedAddress.length) {
        formattedAddress += '.';
      }
    }

    return formattedAddress;
  }

  static async generatePdfFromTemplate(templateName: string, data: any, isLandscape: boolean = false): Promise<Uint8Array> {
    const html = this.handlebarCompileFile(templateName, data);
    const browser = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox'],
    });
    const page = await browser.newPage();
    await page.setContent(html);

    // Generate PDF from the page content
    const pdfBuffer = await page.pdf({
      format: 'A4', // You can customize the page size
      printBackground: true, // Print background images if any
      landscape: isLandscape,
    });

    await browser.close();

    return pdfBuffer;
  }

  static async sendPdfResponse(res: Response, fileName: string, pdfBuffer: Uint8Array) {
    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${fileName}.pdf"`,
    });

    // Send the generated PDF as a response
    res.end(pdfBuffer);

    return;
  }

  static convertNumberToWords(num: number): string {
    const words = Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(num);
    const parts = words.split(',').reverse();
    const units = ['rupees', 'thousand', 'lakh', 'crore'];
    const toWord = (n: string) => require('number-to-words').toWords(Number(n));

    const wordStr = parts
      .map((p, i) => (+p ? toWord(p) + ' ' + units[i] : ''))
      .reverse()
      .join(' ')
      .trim();
    return wordStr.charAt(0).toUpperCase() + wordStr.slice(1) + ' only';
  }

  static getGstTypeForOcrResponse(data: {
    company: Company;
    partyGSTINFromMapper: string;
    partyGSTINFromOCR: string;
    companyGstRegistrationType: string;
    partyState: string;
    gstRegistrationState: string;
    gstRegistrationNumber: string;
  }): EGstType | null {
    const { company, partyGSTINFromMapper, partyGSTINFromOCR, companyGstRegistrationType, partyState, gstRegistrationState, gstRegistrationNumber } = data;
    if (companyGstRegistrationType === 'Regular - SEZ') {
      return EGstType.IGST;
    }
    const partyGSTIN = partyGSTINFromMapper || partyGSTINFromOCR;
    const companyState = company?.cityId?.state;
    let gstType: EGstType.IGST | EGstType.S_CGST | null = null;
    if ((partyGSTIN || partyState) && (gstRegistrationState || gstRegistrationNumber)) {
      if (partyState && gstRegistrationState && partyState.trim().toLowerCase() == gstRegistrationState.trim().toLowerCase()) {
        gstType = EGstType.S_CGST;
      } else if (partyState && gstRegistrationState && partyState.trim().toLowerCase() != gstRegistrationState.trim().toLowerCase()) {
        gstType = EGstType.IGST;
      } else if (gstRegistrationNumber && partyGSTIN) {
        const partyStateCode = partyGSTIN.slice(0, 2);
        const gstStateCode = gstRegistrationNumber.slice(0, 2);
        if (partyStateCode && partyStateCode.length === 2 && gstStateCode && gstStateCode.length === 2) {
          if (partyStateCode.toUpperCase() === gstStateCode.toUpperCase()) {
            gstType = EGstType.S_CGST;
          } else {
            gstType = EGstType.IGST;
          }
        }
      } else {
        gstType = null;
      }
    }

    if (companyState && (partyState || partyGSTIN) && !gstType) {
      if (partyGSTIN) {
        const partyStateCode = partyGSTIN.slice(0, 2);
        if (partyStateCode && partyStateCode.length === 2 && companyState.stateCode) {
          if (partyStateCode.toUpperCase() === companyState.stateCode.toUpperCase()) {
            gstType = EGstType.S_CGST;
          } else if (!partyState) {
            gstType = EGstType.IGST;
          } else {
            gstType = EGstType.IGST;
          }
        }
      }

      if (partyState && companyState.name) {
        if (partyState.trim().toLowerCase() === companyState.name.trim().toLowerCase()) {
          gstType = EGstType.S_CGST;
        } else {
          gstType = EGstType.IGST;
        }
      }
    }
    return gstType;
  }
  static getCurrentTimeString(): string {
    const now = new Date();

    // Example of custom string format: "YYYY-MM-DD_HH-mm-ss"
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0'); // Months are 0-based
    const day = String(now.getDate()).padStart(2, '0');
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');

    return `${year}-${month}-${day}_${hours}-${minutes}-${seconds}`;
  }

  /**
   * @description The user description string to be split and converted into XML.
   * @isUdf A boolean flag indicating whether to use UDF-style XML tags
   */
  static buildUserDescriptionXML(description: string, isUdf: boolean): string {
    if (!description || !description.length) return '';
    const splitIntoBatches = (value: string, batchSize: number = 51): string[] => {
      const result: string[] = [];
      for (let i = 0; i < value.length; i += batchSize) {
        result.push(value.slice(i, i + batchSize));
      }
      return result;
    };
    const batches = splitIntoBatches(description);

    let itemDescription: string = '';

    if (isUdf) itemDescription = batches.map(batch => `<UDF:USERDESCRIPTION DESC="User Description">${batch}</UDF:USERDESCRIPTION>`).join('\n');
    else {
      itemDescription = batches.map(batch => `<BASICUSERDESCRIPTION>${batch}</BASICUSERDESCRIPTION>`).join('\n');
    }

    return itemDescription;
  }
}
