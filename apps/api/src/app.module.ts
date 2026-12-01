import { Module } from '@nestjs/common';
import { HealthController } from './health.controller';
import { MeController } from './me.controller';
import { OidcAuthGuard } from './security/oidc-auth.guard';
import { RoleManagementController } from './security/role-management.controller';
import { RolesGuard } from './security/roles.guard';
import { RoleManagementService } from './security/role-management.service';
import { RolesAuthorizationService } from './security/roles-authorization.service';
import { UserProvisioningService } from './users/user-provisioning.service';

@Module({
  controllers: [HealthController, MeController, RoleManagementController],
  providers: [OidcAuthGuard, RolesGuard, RolesAuthorizationService, RoleManagementService, UserProvisioningService],
})
export class AppModule {}
