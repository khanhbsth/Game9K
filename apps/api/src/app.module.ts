import { Module } from '@nestjs/common';
import { AdminCurationController } from './admin-curation.controller.js';
import { HealthController } from './health.controller.js';
import { MeController } from './me.controller.js';
import { OidcAuthGuard } from './security/oidc-auth.guard.js';
import { RoleManagementController } from './security/role-management.controller.js';
import { RolesGuard } from './security/roles.guard.js';
import { RoleManagementService } from './security/role-management.service.js';
import { RolesAuthorizationService } from './security/roles-authorization.service.js';
import { UserProvisioningService } from './users/user-provisioning.service.js';

@Module({
  controllers: [HealthController, MeController, RoleManagementController, AdminCurationController],
  providers: [OidcAuthGuard, RolesGuard, RolesAuthorizationService, RoleManagementService, UserProvisioningService],
})
export class AppModule {}
