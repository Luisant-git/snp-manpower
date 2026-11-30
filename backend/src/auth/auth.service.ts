import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common';
import { OtpPurpose, UserRole } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { SessionUser } from '../common/auth.guard';
import { OtpService } from '../whatsapp/otp.service';

const adminRoles: readonly UserRole[] = [UserRole.ADMIN, UserRole.SUPER_ADMIN];

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly otpService: OtpService,
  ) {}

  async identifyLogin(mobileInput: string): Promise<{ method: 'password' | 'otp' }> {
    const raw = String(mobileInput || '').replace(/\D/g, '');
    const mobile = raw.startsWith('91') && raw.length === 12 ? raw.slice(2) : raw;
    if (!/^\d{10}$/.test(mobile)) {
      throw new BadRequestException('Enter a valid 10-digit mobile number.');
    }

    const user = await this.prisma.user.findUnique({
      where: { mobile },
      select: { role: true, isActive: true },
    });
    if (user) {
      if (!user.isActive) {
        throw new UnauthorizedException('This account is inactive. Contact an administrator.');
      }
      const isAdmin = adminRoles.includes(user.role);
      return { method: isAdmin ? 'password' : 'otp' };
    }

    const registration = await this.prisma.registration.findFirst({
      where: { mobile },
      select: { id: true, name: true },
    });
    if (registration) {
      return { method: 'otp' };
    }

    throw new UnauthorizedException(
      'This mobile number is not registered. Please register first or contact an administrator.',
    );
  }

  async login(mobile: string, password: string): Promise<SessionUser> {
    const normalizedMobile = String(mobile || '').replace(/\D/g, '');
    if (!/^\d{10}$/.test(normalizedMobile) || typeof password !== 'string' || !password) {
      throw new UnauthorizedException('Invalid mobile number or password.');
    }

    const user = await this.prisma.user.findUnique({ where: { mobile: normalizedMobile } });
    if (!user || !user.isActive || !(await bcrypt.compare(password, user.passwordHash))) {
      throw new UnauthorizedException('Invalid mobile number or password.');
    }
    return this.toSessionUser(user);
  }

  async getActiveUser(id: number): Promise<SessionUser | null> {
    const user = await this.prisma.user.findUnique({ where: { id } });
    return user?.isActive ? this.toSessionUser(user) : null;
  }

  async loginWithOtp(mobileInput: string, code: string): Promise<SessionUser> {
    const mobile = String(mobileInput || '').replace(/\D/g, '');
    if (!/^\d{10}$/.test(mobile)) throw new UnauthorizedException('Invalid mobile or OTP.');
    try {
      await this.otpService.verify(mobile, OtpPurpose.LOGIN, code);
    } catch {
      throw new UnauthorizedException('Invalid or expired OTP.');
    }

    return this.prisma.$transaction(async (transaction) => {
      await this.otpService.consumeVerified(transaction, mobile, OtpPurpose.LOGIN);
      let user = await transaction.user.findUnique({ where: { mobile } });
      if (!user) {
        const registration = await transaction.registration.findFirst({
          where: { mobile },
          orderBy: { createdAt: 'desc' },
        });
        if (!registration) {
          throw new UnauthorizedException(
            'This mobile number is not registered. Please register first or contact an administrator.',
          );
        }
        user = await transaction.user.create({
          data: {
            mobile,
            name: registration.name || 'Job Seeker',
            passwordHash: '',
            role: UserRole.APPLICANT,
            isActive: true,
            branchId: registration.branchId,
          },
        });
      }
      if (!user.isActive) {
        throw new UnauthorizedException('This account is inactive. Contact an administrator.');
      }
      if (adminRoles.includes(user.role)) {
        throw new UnauthorizedException('Administrators must sign in with their password.');
      }
      return this.toSessionUser(user);
    });
  }

  async resetPassword(mobileInput: string, newPassword: string, confirmPassword: string): Promise<SessionUser> {
    const raw = String(mobileInput || '').replace(/\D/g, '');
    const mobile = raw.startsWith('91') && raw.length === 12 ? raw.slice(2) : raw;
    if (!/^\d{10}$/.test(mobile)) {
      throw new BadRequestException('Enter a valid 10-digit mobile number.');
    }
    if (typeof newPassword !== 'string' || newPassword.length < 12) {
      throw new BadRequestException('New password must be at least 12 characters.');
    }
    if (newPassword !== confirmPassword) {
      throw new BadRequestException('New password and confirm password do not match.');
    }

    return this.prisma.$transaction(async (transaction) => {
      await this.otpService.consumeVerified(transaction, mobile, OtpPurpose.PASSWORD_RESET);
      const user = await transaction.user.findUnique({ where: { mobile } });
      if (!user || !user.isActive || !adminRoles.includes(user.role)) {
        throw new UnauthorizedException('Password reset is only available for active administrator accounts.');
      }
      const passwordHash = await bcrypt.hash(newPassword, 12);
      const updated = await transaction.user.update({
        where: { id: user.id },
        data: { passwordHash },
      });
      return this.toSessionUser(updated);
    });
  }

  private toSessionUser(user: {
    id: number;
    name: string;
    mobile: string;
    role: UserRole;
    branchId: number | null;
  }): SessionUser {
    return {
      id: user.id,
      name: user.name,
      mobile: user.mobile,
      role: user.role,
      branchId: user.branchId,
    };
  }
}
