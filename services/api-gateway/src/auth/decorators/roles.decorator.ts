import { SetMetadata } from '@nestjs/common';
import { UserRole } from '@priliv/shared';

export const Roles = (...roles: UserRole[]) => SetMetadata('roles', roles);
