import { SendMessageCommand, SQSClient } from '@aws-sdk/client-sqs';
import { Logger } from '@nestjs/common';

export class SQSUtils {
  private static logger = new Logger(SQSUtils.name);
  private static sqsClient = new SQSClient({
    region: process.env.AWS_REGION,
  });

  static async createEvent(data: { eventType: string; refId: number; refName: string; userId: number; userName: string; companyId: number }) {
    const command = new SendMessageCommand({
      QueueUrl: process.env.SQS_JOB_QUEUE_URL,
      MessageBody: JSON.stringify({ projectName: process.env.EVENT_PROJECT_NAME, createdAt: new Date(), ...data }),
    });

    try {
      const result = await SQSUtils.sqsClient.send(command);
      return result;
    } catch (error) {
      SQSUtils.logger.error('Error createEvent to SQS', error);
    }
  }
}
