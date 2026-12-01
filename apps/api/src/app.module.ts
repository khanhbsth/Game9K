import { Module } from '@nestjs/common';
import { HealthController } from './health.controller';
import { MeController } from './me.controller';
import { OidcAuthGuard } from './security/oidc-auth.guard';
import { UserProvisioningService } from './users/user-provisioning.service';

@Module({ controllers: [HealthController, MeController], providers: [OidcAuthGuard, UserProvisioningService] })
export class AppModule {}
