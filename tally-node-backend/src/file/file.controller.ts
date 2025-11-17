import { Body, Controller, HttpCode, Post, Req, Res, UploadedFile, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { FileUploadDto, GetFileBySignedUrlDto } from './dto/file-upload-dto';
import { FileService } from './file.service';
import { Request, Response } from 'express';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import { CommonUtils } from 'src/common/utilities/common.utils';
import { ApiBearerAuth, ApiConsumes } from '@nestjs/swagger';
import { FileUtils } from 'src/common/utilities/file.utils';
import { FileConstants } from 'src/common/constants/file.constant';

@ApiBearerAuth('authorization')
@Controller('file')
export class FileController {
  constructor(private readonly fileService: FileService) {}

  @Post('upload')
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('file', FileUtils.multerConfig([FileConstants.FILE_TYPE.IMAGE])))
  async uploadFile(@UploadedFile() file: Express.Multer.File, @Body() fileUploadDto: FileUploadDto, @Req() req: Request) {
    try {
      const uploadedFile = await this.fileService.uploadFile(file, fileUploadDto, req);
      CommonUtils.removeFile(file);
      return { data: uploadedFile, message: responseMessage.uploadMessage('File') };
    } catch (error) {
      CommonUtils.removeFile(file);
      throw error;
    }
  }

  @Post('getFileBySignedUrl')
  @HttpCode(200)
  async getFileBySignedUrl(@Body() getFileBySignedUrlDto: GetFileBySignedUrlDto, @Res() res: Response) {
    try {
      const response = await this.fileService.getFileBySignedUrl(getFileBySignedUrlDto);

      const contentType = response.headers['content-type'] || 'application/octet-stream';
      const contentDisposition = response.headers['content-disposition'] || 'attachment';

      // Set appropriate headers
      res.setHeader('Content-Type', contentType);
      res.setHeader('Content-Disposition', contentDisposition);

      // Send the file as a buffer
      res.send(Buffer.from(response.data));
    } catch (error) {
      throw error;
    }
  }
}
