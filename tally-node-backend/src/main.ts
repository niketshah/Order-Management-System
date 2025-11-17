import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { ValidationPipe } from '@nestjs/common';
import { TransformInterceptor } from './interceptor/response.interceptor';
import { WebsocketAdapter } from './gateways/gateway.adapter';
import { EAppName } from './common/utilities/db.utils';
import { AppNameUtils } from './common/utilities/appName.utils';
import { SocketModule } from './socket/socket.module';
import { NestExpressApplication } from '@nestjs/platform-express';
import helmet from 'helmet';
import { json, NextFunction, Request, Response, text } from 'express';
import expressBasicAuth from 'express-basic-auth';
import { LogInterceptor } from './interceptor/log.interceptor';
import { ThrottlerExceptionFilter } from './common/filter/throttler-exception.filter';

async function bootstrap() {
  const appName = AppNameUtils.getAppName();

  if (EAppName.TALLY_BACKEND === appName) {
    const app = await NestFactory.create<NestExpressApplication>(AppModule);

    app.getHttpAdapter().getInstance().set('etag', false);

    app.enableCors({
      origin: '*', // Frontend URL
      methods: 'GET,POST,PUT,DELETE,OPTIONS',
      credentials: true,
    });

    app.useBodyParser('json', { limit: '20mb' });
    app.useBodyParser('urlencoded', { limit: '20mb', extended: true });

    app.useGlobalPipes(new ValidationPipe({ transform: true }));
    app.setGlobalPrefix('api');
    app.useGlobalInterceptors(new TransformInterceptor(), new LogInterceptor());
    app.useGlobalFilters(new ThrottlerExceptionFilter());

    const config = new DocumentBuilder()
      .setTitle('Accomation Endpoints')
      .setDescription('API for Accomation')
      .setVersion('1.0')
      .addBearerAuth(
        {
          type: 'http',
          scheme: 'Bearer',
          bearerFormat: 'JWT',
          in: 'header',
        },
        'authorization', // This is the name of the security schema used
      )
      .build();

    const document = SwaggerModule.createDocument(app, config);

    if (process.env.NODE_ENV === 'production') {
      app.use(
        ['/apiDocs'],
        expressBasicAuth({
          users: { [process.env.SWAGGER_USER]: process.env.SWAGGER_PASSWORD },
          challenge: true,
        }),
      );
    }

    SwaggerModule.setup('apiDocs', app, document);

    app.use(helmet());

    // Security & custom headers
    app.disable('x-powered-by');
    app.use((req: Request, res: Response, next: NextFunction) => {
      res.setHeader('Server', 'secure');
      next();
    });

    await app.listen(process.env.PORT);
    console.log(`Starting ${appName} server on port ${process.env.PORT}`);
  } else if (EAppName.TALLY_SOCKET === appName) {
    const app = await NestFactory.create(SocketModule);

    const adapter = new WebsocketAdapter(app);
    app.useWebSocketAdapter(adapter);
    app.setGlobalPrefix('api');

    app.use('/api/accomation-ocr/jobWebhook', json({ limit: '20mb' }));

    app.enableCors({
      origin: '*', // Frontend URL
      methods: 'GET,POST,PUT,DELETE,OPTIONS',
    });

    app.use(helmet());

    await app.listen(process.env.SOCKET_PORT);
    console.log(`Starting ${appName} server on port ${process.env.SOCKET_PORT}`);
  }
}
bootstrap();
