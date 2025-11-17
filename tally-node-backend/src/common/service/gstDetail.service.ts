import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Inject, Injectable } from '@nestjs/common';
import axios from 'axios';
import { Cache } from 'cache-manager';

@Injectable()
export class GstDetailService {
  private gspAppId: string;
  private gspAppSecret: string;

  constructor(@Inject(CACHE_MANAGER) private cacheManager: Cache) {
    this.gspAppId = process.env.gspappid;
    this.gspAppSecret = process.env.gspappsecret;
  }

  async getJwtToken(): Promise<string> {
    const authToken: string = await this.cacheManager.get(`gst_auth_token`);
    if (authToken) {
      return authToken;
    }
    const url = 'https://gsp.adaequare.com/gsp/authenticate?grant_type=token';

    try {
      const response = await axios.post(
        url,
        {},
        {
          headers: {
            gspappid: this.gspAppId,
            gspappsecret: this.gspAppSecret,
          },
        },
      );

      await this.cacheManager.set(`gst_auth_token`, response.data.access_token, response.data.expires_in * 1000);
      return response.data.access_token;
    } catch (error) {
      throw new Error(`Failed to get JWT token: ${error.message}`);
    }
  }

  // Function to get GST data using the JWT Token
  async getGstData(gstNumber: string): Promise<any> {
    const authToken: string = await this.getJwtToken();

    const gstUrl = `https://gsp.adaequare.com/enriched/commonapi/search?action=TP&gstin=${gstNumber}`; // Replace with actual GST API URL

    try {
      const response = await axios.get(gstUrl, {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      });

      return response.data;
    } catch (error) {
      throw new Error(`Failed to fetch GST data: ${error.message}`);
    }
  }
}
