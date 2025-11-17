import { Logger } from '@nestjs/common';

export function LogClassMethods(): ClassDecorator {
  const logger = new Logger('MethodExecution');

  return (target: any) => {
    const methods = Object.getOwnPropertyNames(target.prototype).filter(method => method !== 'constructor');

    methods.forEach(methodName => {
      const originalMethod = target.prototype[methodName];

      if (typeof originalMethod === 'function') {
        target.prototype[methodName] = async function (...args: any[]) {
          const className = target.name;
          const timestamp = new Date().toISOString();

          // Log the method execution with input parameters
          logger.log({
            context: 'MethodExecution',
            message: `Executing ${className}.${methodName} with params: `,
            timestamp,
          });

          const result = await originalMethod.apply(this, args);

          // Log the method completion
          logger.log({
            context: 'MethodExecution',
            message: `${className}.${methodName} completed`,
            timestamp: new Date().toISOString(),
          });

          return result;
        };
      }
    });
  };
}
