import { Injectable, Logger } from '@nestjs/common';
import { MailerService } from '@nestjs-modules/mailer';

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);

  constructor(private readonly mailerService: MailerService) {}

  async sendAdminCredentials(
    email: string,
    password: string,
    firstName?: string,
    lastName?: string,
  ): Promise<void> {
    const name = [firstName, lastName].filter(Boolean).join(' ') || 'Admin';

    try {
      await this.mailerService.sendMail({
        to: email,
        subject: 'Your Admin Account Credentials - Lens Manufacturing',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #333;">Welcome to Lens Manufacturing Admin Panel</h2>
            <p>Hello ${name},</p>
            <p>Your admin account has been created. Here are your login credentials:</p>
            <div style="background-color: #f5f5f5; padding: 15px; border-radius: 5px; margin: 20px 0;">
              <p><strong>Email:</strong> ${email}</p>
              <p><strong>Password:</strong> ${password}</p>
            </div>
            <p style="color: #e74c3c;"><strong>Important:</strong> Please change your password after your first login.</p>
            <br/>
            <p>Regards,<br/>Lens Manufacturing Team</p>
          </div>
        `,
      });

      this.logger.log(`Login credentials email sent to ${email}`);
    } catch (error) {
      this.logger.error(`Failed to send credentials email to ${email}`, error);
    }
  }
}
