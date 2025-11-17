// mailer.service.ts
import { Injectable } from '@nestjs/common';
import * as nodemailer from 'nodemailer';
import { EEmailHTMLTemplate } from '../utilities/db.utils';
import { CommonUtils } from '../utilities/common.utils';

@Injectable()
export class MailerService {
  private transporter;

  constructor() {
    this.transporter = nodemailer.createTransport({
      host: process.env.HOSTMAIL,
      port: 465,
      secure: true,
      auth: {
        user: process.env.USEREMAIL,
        pass: process.env.PASS,
      },
    });
  }

  sendMail(to: string, subject: string, text: string, html: string) {
    const mailOptions = {
      from: process.env.USEREMAIL,
      to,
      subject,
      text,
      html,
    };

    return this.transporter.sendMail(mailOptions);
  }

  getHtmlTextForMail<T>(htmlTemplateName: EEmailHTMLTemplate, data: T): string {
    if (!data) {
      data = {} as T;
    }

    if (!data['frontendUrl']) {
      data['frontendUrl'] = process.env.FRONTEND_URL;
    }
    if (!data['supportUrl']) {
      data['supportUrl'] = process.env.SUPPORT_URL;
    }
    if (!data['supportMobile']) {
      data['supportMobile'] = process.env.SUPPORT_MOBILE;
    }

    return CommonUtils.handlebarCompileFile(htmlTemplateName, data);
  }
}
