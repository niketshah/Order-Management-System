import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { config } from 'dotenv';
config();

const ormConfig = (): TypeOrmModuleOptions => ({
  type: process.env.DB_TYPE as 'mysql',
  host: process.env.DB_HOST,
  port: parseInt(process.env.DB_PORT, 10),
  username: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_DATABASE,
  entities: [__dirname + '/../entities/*{.ts,.js}'],
  migrations: [__dirname + '/../migrations/*{.ts,.js}'],
  synchronize: false,
  cache: false,
  logging: process.env.NODE_ENV === 'development' ? true : false,
  poolSize: parseInt(process.env.DB_POOL_SIZE, 10),
  acquireTimeout: 60000, // 60s timeout to get a connection
  // logger: new CustomLogger(),
  // logging: ['query', 'error'], // Enable built-in logging for errors
  // logger: CustomLogger, // Use your custom logger instance
});

export default ormConfig;
