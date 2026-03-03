import { Permission } from '../../models/permission.model';
import { Role } from '../../models/role.model';
import { RolePermission } from '../../models/role-permission.model';

const INVENTORY_PERMISSIONS = [
  // Coating permissions
  { name: 'coating:create', module: 'coating', action: 'create', description: 'Create coatings' },
  { name: 'coating:read', module: 'coating', action: 'read', description: 'View coatings' },
  { name: 'coating:update', module: 'coating', action: 'update', description: 'Update coatings' },
  { name: 'coating:delete', module: 'coating', action: 'delete', description: 'Delete coatings' },

  // Category permissions
  { name: 'category:create', module: 'category', action: 'create', description: 'Create categories' },
  { name: 'category:read', module: 'category', action: 'read', description: 'View categories' },
  { name: 'category:update', module: 'category', action: 'update', description: 'Update categories' },
  { name: 'category:delete', module: 'category', action: 'delete', description: 'Delete categories' },

  // Sub-category permissions
  { name: 'subcategory:create', module: 'subcategory', action: 'create', description: 'Create sub-categories' },
  { name: 'subcategory:read', module: 'subcategory', action: 'read', description: 'View sub-categories' },
  { name: 'subcategory:update', module: 'subcategory', action: 'update', description: 'Update sub-categories' },
  { name: 'subcategory:delete', module: 'subcategory', action: 'delete', description: 'Delete sub-categories' },

  // Product permissions
  { name: 'product:create', module: 'product', action: 'create', description: 'Create products' },
  { name: 'product:read', module: 'product', action: 'read', description: 'View products' },
  { name: 'product:update', module: 'product', action: 'update', description: 'Update products' },
  { name: 'product:delete', module: 'product', action: 'delete', description: 'Delete products' },

  // Activity log permissions
  { name: 'activitylog:read', module: 'activitylog', action: 'read', description: 'View activity logs' },
];

const SUPER_ADMIN_PERMISSIONS = [
  'coating:create', 'coating:read', 'coating:update', 'coating:delete',
  'category:create', 'category:read', 'category:update', 'category:delete',
  'subcategory:create', 'subcategory:read', 'subcategory:update', 'subcategory:delete',
  'product:create', 'product:read', 'product:update', 'product:delete',
  'activitylog:read',
];

const ADMIN_PERMISSIONS = [
  'coating:read', 'coating:create', 'coating:update',
  'category:read', 'category:create', 'category:update',
  'subcategory:read', 'subcategory:create', 'subcategory:update',
  'product:read', 'product:create', 'product:update',
  'activitylog:read',
];

const SUB_ADMIN_PERMISSIONS = [
  'coating:read',
  'category:read',
  'subcategory:read',
  'product:read',
];

export async function seedPermissions(): Promise<void> {
  if (!Permission.sequelize) {
    console.log('Skipping permissions seed: Database not initialized');
    return;
  }

  let createdCount = 0;

  for (const permData of INVENTORY_PERMISSIONS) {
    const [permission, created] = await Permission.findOrCreate({
      where: { name: permData.name },
      defaults: permData as Permission,
    });

    if (created) {
      createdCount++;
      console.log(`Created permission: ${permission.name}`);
    }
  }

  if (createdCount > 0) {
    console.log(`Created ${createdCount} new permissions`);
  } else {
    console.log('All inventory permissions already exist');
  }

  // Assign permissions to roles
  const superAdminRole = await Role.findOne({ where: { name: 'super_admin' } });
  const adminRole = await Role.findOne({ where: { name: 'admin' } });
  const subAdminRole = await Role.findOne({ where: { name: 'sub_admin' } });

  if (superAdminRole) {
    await assignPermissionsToRole(superAdminRole.id, SUPER_ADMIN_PERMISSIONS);
  }

  if (adminRole) {
    await assignPermissionsToRole(adminRole.id, ADMIN_PERMISSIONS);
  }

  if (subAdminRole) {
    await assignPermissionsToRole(subAdminRole.id, SUB_ADMIN_PERMISSIONS);
  }
}

async function assignPermissionsToRole(roleId: number, permissionNames: string[]): Promise<void> {
  const permissions = await Permission.findAll({
    where: { name: permissionNames },
  });

  for (const permission of permissions) {
    await RolePermission.findOrCreate({
      where: { roleId, permissionId: permission.id },
      defaults: { roleId, permissionId: permission.id } as RolePermission,
    });
  }
}
