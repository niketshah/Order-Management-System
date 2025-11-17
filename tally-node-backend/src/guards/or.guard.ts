// or.guard.ts
import { CanActivate, ExecutionContext, Injectable, mixin, Type, UnauthorizedException } from '@nestjs/common';
import { ModuleRef } from '@nestjs/core';

export function OrGuard(...guards: Type<CanActivate>[]): Type<CanActivate> {
  @Injectable()
  class MixinOrGuard implements CanActivate {
    constructor(private readonly moduleRef: ModuleRef) {}

    async canActivate(context: ExecutionContext): Promise<boolean> {
      for (const GuardClass of guards) {
        const guard = this.moduleRef.get<CanActivate>(GuardClass, { strict: false });

        if (!guard) continue;

        try {
          const result = await guard.canActivate(context);
          if (result) return true;
        } catch {
          // Silently continue to next guard
        }
      }

      throw new UnauthorizedException('Access denied by all guards');
    }
  }

  return mixin(MixinOrGuard);
}
