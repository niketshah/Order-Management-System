import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { GetAllEvents } from './dto/get-all-events.dto';
import * as AWS from 'aws-sdk';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';

@Injectable()
export class EventsService {
  async getEventList(getAllEvents: GetAllEvents) {
    const lambdaParams = {
      FunctionName: process.env.AWS_EVENT_LAMBDA_FUNCTION_NAME,
      InvocationType: 'RequestResponse',
      Payload: JSON.stringify({ projectName: process.env.EVENT_PROJECT_NAME, ...getAllEvents }),
    };
    const lambda = new AWS.Lambda();
    const lambdaResponse = await lambda.invoke(lambdaParams).promise();
    const { statusCode, body } = lambdaResponse.Payload ? JSON.parse(lambdaResponse.Payload as string) : {};
    if (statusCode !== 200) {
      throw new InternalServerErrorException(body?.message || responseMessage.errorOccurred('fetching events'));
    }

    const { data, totalCount } = JSON.parse(body);
    return { data, totalCount };
  }
}
