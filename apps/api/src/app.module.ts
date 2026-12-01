import { Module } from '@nestjs/common';
import { HealthController } from './health.controller';
import { MeController } from './me.controller';
import { OidcAuthGuard } from './security/oidc-auth.guard';

@Module({ controllers: [HealthController, MeController], providers: [OidcAuthGuard] })
export class AppModule {}
