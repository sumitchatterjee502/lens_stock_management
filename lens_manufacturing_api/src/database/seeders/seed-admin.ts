import { Admin } from '../../models/admin.model';
import { hashPassword } from '../../common/utils/hash.util';

const DEFAULT_ADMIN_EMAIL = 'admin@lensmanufacturing.com';
const DEFAULT_ADMIN_PASSWORD = 'Admin@123';

export async function seedAdmin(): Promise<void> {
  if (!Admin.sequelize) {
    console.log('Skipping admin seed: Database not initialized');
    return;
  }

  const existingAdmin = await Admin.findOne({ where: { email: DEFAULT_ADMIN_EMAIL } });

  if (existingAdmin) {
    console.log(`Admin with email ${DEFAULT_ADMIN_EMAIL} already exists, skipping seed.`);
    return;
  }

  const passwordHash = await hashPassword(DEFAULT_ADMIN_PASSWORD);

  await Admin.create({
    email: DEFAULT_ADMIN_EMAIL,
    passwordHash,
    isActive: true,
  } as { email: string; passwordHash: string; isActive: boolean });

  console.log(`Default admin created with email: ${DEFAULT_ADMIN_EMAIL}`);
}
