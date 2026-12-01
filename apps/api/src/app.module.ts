import { Module } from '@nestjs/common';
import { HealthController } from './health.controller';
import { MeController } from './me.controller';
import { OidcAuthGuard } from './security/oidc-auth.guard';
import { RolesGuard } from './security/roles.guard';
import { RolesAuthorizationService } from './security/roles-authorization.service';
import { UserProvisioningService } from './users/user-provisioning.service';

@Module({
  controllers: [HealthController, MeController],
  providers: [OidcAuthGuard, RolesGuard, RolesAuthorizationService, UserProvisioningService],
})
export class AppModule {}
