import { Injectable } from '@nestjs/common';
import { UsersService } from '../modules/users/users.service';
import { UserRolesService } from '../modules/user-roles/user-roles.service';
import { RolesService } from '../modules/roles/roles.service';
import { PermissionsService } from '../modules/permissions/permissions.service';
import { RolePermissionsService } from '../modules/role-permissions/role-permissions.service';
import { QueryRolesDto } from '../modules/roles/dto/query-roles.dto';

@Injectable()
export class RbacService {
  constructor(
    private readonly usersService: UsersService,
    private readonly rolesService: RolesService,
    private readonly permissionsService: PermissionsService,
    private readonly userRolesService: UserRolesService,
    private readonly rolePermissionsService: RolePermissionsService,
  ) {}

  /**
   * Check if user has specific permission by name
   * @param userId - User ID (ULID)
   * @param permissionName - Permission name (read, write, delete)
   * @returns Whether user has permission
   */
  async hasPermission(
    userId: string,
    permissionName: string,
  ): Promise<boolean> {
    try {
      const userRoles = await this.userRolesService.findByUserId(userId);
      if (!userRoles || userRoles.length === 0) {
        return false;
      }

      // Check permissions from all assigned roles
      for (const userRole of userRoles) {
        const role = userRole.role_id as any; // The role is populated
        if (role && role.permission_ids && Array.isArray(role.permission_ids)) {
          for (const permission of role.permission_ids) {
            if (permission && permission.name === permissionName) {
              return true; // Permission found
            }
          }
        }
      }

      return false; // No matching permission found in any role
    } catch (error) {
      console.error('Error checking permission:', error);
      return false;
    }
  }

  /**
   * Check if user has any of the specified permissions
   * @param userId - User ID (ULID)
   * @param permissionNames - Array of permission names
   * @returns Whether user has any of the permissions
   */
  async hasAnyPermission(
    userId: string,
    permissionNames: string[],
  ): Promise<boolean> {
    try {
      for (const permissionName of permissionNames) {
        if (await this.hasPermission(userId, permissionName)) {
          return true;
        }
      }
      return false;
    } catch (error) {
      console.error('Error checking permissions:', error);
      return false;
    }
  }

  /**
   * Check if user has all specified permissions
   * @param userId - User ID (ULID)
   * @param permissionNames - Array of permission names
   * @returns Whether user has all permissions
   */
  async hasAllPermissions(
    userId: string,
    permissionNames: string[],
  ): Promise<boolean> {
    try {
      for (const permissionName of permissionNames) {
        if (!(await this.hasPermission(userId, permissionName))) {
          return false;
        }
      }
      return true;
    } catch (error) {
      console.error('Error checking permissions:', error);
      return false;
    }
  }

  /**
   * Get user's effective permissions
   * @param userId - User ID (ULID)
   * @returns Array of permission names
   */
  async getUserPermissions(userId: string): Promise<string[]> {
    try {
      // Ensure user exists
      await this.usersService.findOne(userId);

      const userRoles = await this.userRolesService.findByUserId(userId);
      if (!userRoles || userRoles.length === 0) {
        return [];
      }
      console.log({ userRoles });

      const roleIds: string[] = userRoles
        .map((ur: any) => ur && ur.role_id && ur.role_id._id)
        .filter(Boolean)
        .map((id: any) => id.toString());

      console.log({ roleIds });

      if (!roleIds.length) {
        return [];
      }

      const rolePermissionsByRole = await Promise.all(
        roleIds.map(async (roleId: string) => {
          const rps = await this.rolePermissionsService.findByRole(roleId);
          console.log(rps ?? rps);
          return rps || [];
        }),
      );
      console.log({ rolePermissionsByRole });

      const permissionIds = new Set<string>();
      for (const rps of rolePermissionsByRole) {
        for (const rp of rps as any[]) {
          const pid: unknown = rp && rp.permission_id;
          if (pid) {
            permissionIds.add(String(pid));
          }
        }
      }
      console.log({ permissionIds });

      if (permissionIds.size === 0) {
        return [];
      }

      const permissions = await Promise.all(
        Array.from(permissionIds).map((permissionId) =>
          this.permissionsService.findOne(permissionId).catch(() => null),
        ),
      );
      console.log({ permissions });

      const permissionNames = new Set<string>();
      for (const perm of permissions) {
        const name = perm && (perm as any).name;
        if (typeof name === 'string' && name.length > 0) {
          permissionNames.add(name);
        }
      }
      console.log({ permissionNames });

      return Array.from(permissionNames);
    } catch (error) {
      console.error('Error getting user permissions:', error);
      return [];
    }
  }

  /**
   * Assign role to user
   * @param userId - User ID (ULID)
   * @param roleId - Role ID (ULID)
   * @returns Updated user
   */
  // TODO: Refactor to include hub_id. This logic is now obsolete.
  // async assignRoleToUser(userId: string, roleId: string) {
  //   const user = await this.usersService.findOne(userId);
  //   if (!user) {
  //     throw new NotFoundException('User not found');
  //   }
  //
  //   const role = await this.rolesService.findOne(roleId);
  //   if (!role) {
  //     throw new NotFoundException('Role not found');
  //   }
  //
  //   // Add role to the user's role_ids array if it's not already there
  //   return this.usersService.update(userId, {
  //     $addToSet: { role_ids: roleId },
  //     modified_by: 'system',
  //   } as any); // Using 'as any' to accommodate Mongoose operators
  // }

  /**
   * Remove role from user
   * @param userId - User ID (ULID)
   * @param roleId - Role ID (ULID)
   * @returns Updated user
   */
  // TODO: Refactor to include hub_id. This logic is now obsolete.
  // async removeRoleFromUser(userId: string, roleId: string) {
  //   const user = await this.usersService.findOne(userId);
  //   if (!user) {
  //     throw new NotFoundException('User not found');
  //   }
  //
  //   // Prevent removing the last role if it's the default 'User' role
  //   if (user.role_ids.length === 1) {
  //     // Or handle as an error, depending on business logic
  //     return user;
  //   }
  //
  //   // Remove the role from the user's role_ids array
  //   return this.usersService.update(userId, {
  //     $pull: { role_ids: roleId },
  //     modified_by: 'system',
  //   } as any); // Using 'as any' to accommodate Mongoose operators
  // }

  /**
   * Get all roles
   * @returns Array of roles
   */
  async getAllRoles(queryRolesDto: QueryRolesDto) {
    return this.rolesService.findAll(queryRolesDto);
  }

  /**
   * Get all permissions
   * @returns Array of permissions
   */
  async getAllPermissions() {
    return this.permissionsService.findAll({} as never);
  }

  /**
   * Get role by ID
   * @param roleId - Role ID (ULID)
   * @returns Role object
   */
  async getRoleById(roleId: string) {
    return this.rolesService.findOne(roleId);
  }

  /**
   * Get permission by ID
   * @param permissionId - Permission ID (ULID)
   * @returns Permission object
   */
  async getPermissionById(permissionId: string) {
    return this.permissionsService.findOne(permissionId);
  }

  /**
   * Create a new role
   * @param roleData - Role data
   * @returns Created role
   */
  async createRole(roleData: any) {
    return this.rolesService.create(roleData as never);
  }

  /**
   * Update a role
   * @param roleId - Role ID
   * @param roleData - Role data
   * @returns Updated role
   */
  async updateRole(roleId: string, roleData: any) {
    return this.rolesService.update(roleId, roleData as never);
  }

  /**
   * Delete a role
   * @param roleId - Role ID
   */
  async deleteRole(roleId: string): Promise<void> {
    return this.rolesService.remove(roleId);
  }

  /**
   * Create a new permission
   * @param permissionData - Permission data
   * @returns Created permission
   */
  async createPermission(permissionData: any) {
    return this.permissionsService.create(permissionData as never);
  }

  /**
   * Update a permission
   * @param permissionId - Permission ID
   * @param permissionData - Permission data
   * @returns Updated permission
   */
  async updatePermission(permissionId: string, permissionData: any) {
    return this.permissionsService.update(
      permissionId,
      permissionData as never,
    );
  }

  /**
   * Delete a permission
   * @param permissionId - Permission ID
   */
  async deletePermission(permissionId: string): Promise<void> {
    return this.permissionsService.remove(permissionId);
  }
}
