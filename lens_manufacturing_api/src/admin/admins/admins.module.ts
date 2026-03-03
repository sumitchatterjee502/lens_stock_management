import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { AdminsController } from './admins.controller';
import { AdminsService } from './admins.service';
import { Admin } from '../../models/admin.model';
import { Role } from '../../models/role.model';
import { AdminRole } from '../../models/admin-role.model';
import { MailModule } from '../../mail/mail.module';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [
    SequelizeModule.forFeature([Admin, Role, AdminRole]),
    MailModule,
    AuthModule,
  ],
  controllers: [AdminsController],
  providers: [AdminsService],
  exports: [AdminsService],
})
export class AdminsModule {}
