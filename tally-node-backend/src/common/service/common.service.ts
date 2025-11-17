import { Injectable } from '@nestjs/common';
import { createGunzip } from 'zlib';
import { S3Service } from './s3.service';
import * as fs from 'fs-extra';
import path from 'path';
import * as zlib from 'zlib';

@Injectable()
export class CommonService {
  constructor(private readonly s3Service: S3Service) {}

  async findZipJsonFromS3(fileLocation: string, bucketName: string) {
    try {
      const url = await this.s3Service.getFilePathFromUrl(fileLocation, bucketName);

      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(`Failed to fetch file: ${response.statusText}`);
      }

      // Convert response to ArrayBuffer and then to Buffer
      const arrayBuffer = await response.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);

      // Decompress the gzipped data
      const gunzip = createGunzip();
      const decompressedBuffer = await new Promise<Buffer>((resolve, reject) => {
        const chunks: Buffer[] = [];
        gunzip.on('data', chunk => chunks.push(chunk));
        gunzip.on('end', () => resolve(Buffer.concat(chunks)));
        gunzip.on('error', reject);
        gunzip.write(buffer);
        gunzip.end();
      });

      // Convert decompressed buffer to string and parse JSON
      const jsonString = decompressedBuffer.toString('utf-8');

      return JSON.parse(jsonString);
    } catch (error) {
      throw error;
    }
  }

  async readXmlDataFromS3(fileKey: string, bucketName: string) {
    const url = await this.s3Service.getFilePathFromUrl(fileKey, bucketName);

    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`Failed to fetch file: ${response.statusText}`);
    }
    // Read the response body as text (assuming XML content is in text form)
    return await response.text();
  }

  async createJsonFileFromTextAndUpload(json: object, filePath: string, fileName: string, bucketName: string) {
    try {
      const jsonFilePath = path.resolve(`uploads/${fileName}`);

      // Step 1: Create .json file
      await fs.writeFile(jsonFilePath, JSON.stringify(json, null, 2));

      // Step 2: Upload json file into S3
      await this.uploadJsonFileAsGzip(jsonFilePath, bucketName, filePath);

      // Step 3: Remove File from Local
      fs.unlinkSync(jsonFilePath);
    } catch (error) {
      throw error;
    }
  }

  async uploadJsonFileAsGzip(filePath: string, bucketName: string, key: string): Promise<void> {
    // Ensure the JSON file exists
    if (!fs.existsSync(filePath)) {
      throw new Error(`File not found: ${filePath}`);
    }

    // 1. Create a temporary GZIP file
    const uploadDir = path.resolve(`uploads`);
    if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir);

    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const gzipFilePath = path.join(uploadDir, `file_${uniqueSuffix}.gz`);

    // Compress the file using zlib
    await new Promise<void>((resolve, reject) => {
      const input = fs.createReadStream(filePath);
      const output = fs.createWriteStream(gzipFilePath);
      const gzip = zlib.createGzip({ level: 9 });

      input.pipe(gzip).pipe(output);

      output.on('finish', resolve);
      output.on('error', reject);
      input.on('error', reject);
    });

    // 2. Read the compressed file into a buffer
    const gzipFileBuffer = fs.readFileSync(gzipFilePath);

    // 3. Upload GZIP to S3
    await this.s3Service.uploadS3Stream(gzipFileBuffer, 'application/gzip', bucketName, key);

    // 4. Clean up temporary files
    fs.unlinkSync(gzipFilePath);
  }
}
