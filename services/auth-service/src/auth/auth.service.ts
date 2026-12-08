import {
  ConflictException,
  Injectable,
  UnauthorizedException,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';
import { RegisterDto, LoginDto, SendOtpDto, ResetPasswordDto, GoogleAuthDto } from './dto/auth.dto';
import { EmailOtpService } from './email-otp.service';

const MAX_FAILED_LOGINS = 5;
const LOGIN_LOCK_MS = 15 * 60 * 1000;

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly emailOtpService: EmailOtpService,
  ) {}

  private buildJwtResponse(user: any) {
    const payload = {
      sub: user.id,
      email: user.email,
      role: user.role,
      shopId: user.shopId || user.ownedShop?.id || null,
      hubId: user.hubId || null,
    };

    return {
      accessToken: this.jwtService.sign(payload),
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        shopId: payload.shopId,
        hubId: user.hubId || null,
        avatar: user.avatar,
        gender: user.gender,
        birthday: user.birthday,
        phoneNumber: user.phoneNumber,
        emailVerified: !!user.emailVerified,
        mustChangePassword: !!(user as any).mustChangePassword,
      },
    };
  }

  async sendOtp(dto: SendOtpDto) {
    const email = (dto.email || '').trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new BadRequestException('Định dạng email không hợp lệ.');
    }

    const existingUser = await this.prisma.user.findFirst({
      where: { email: { equals: email, mode: 'insensitive' } },
      select: { id: true },
    });

    if (dto.purpose === 'REGISTER' && existingUser) {
      throw new ConflictException('Email này đã tồn tại trong hệ thống. Vui lòng đăng nhập hoặc chọn Quên mật khẩu.');
    }

    if ((dto.purpose === 'RESET_PASSWORD' || dto.purpose === 'CHANGE_PASSWORD') && !existingUser) {
      throw new NotFoundException('Email này chưa được đăng ký tài khoản ZeroMall.');
    }

    return this.emailOtpService.sendOtp(email, dto.purpose);
  }

  async register(dto: RegisterDto) {
    const normalizedEmail = (dto.email || '').trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      throw new BadRequestException('Email không hợp lệ.');
    }
    if (!dto.password || dto.password.length < 6) {
      throw new BadRequestException('Mật khẩu phải có ít nhất 6 ký tự.');
    }

    const normalizedPhone = dto.phoneNumber ? dto.phoneNumber.trim() : null;
    if (normalizedPhone && !/^[0-9+\-\s]{9,15}$/.test(normalizedPhone)) {
      throw new BadRequestException('Số điện thoại không hợp lệ.');
    }

    const existingUser = await this.prisma.user.findFirst({
      where: { email: { equals: normalizedEmail, mode: 'insensitive' } },
    });

    if (existingUser) {
      throw new ConflictException('Email đã tồn tại trong hệ thống');
    }

    // Xác thực OTP Gmail bắt buộc cho đăng ký công khai trên sàn
    await this.emailOtpService.verifyAndConsumeOtp(normalizedEmail, 'REGISTER', dto.otpCode);

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(dto.password, salt);

    // Create user and auto-create shop if the user is SHOP_OWNER
    return this.prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          email: normalizedEmail,
          password: passwordHash,
          name: dto.name,
          role: dto.role,
          phoneNumber: normalizedPhone,
          gender: dto.gender,
          emailVerified: true,
        },
      });

      if (dto.role === 'SHOP_OWNER' && dto.shopName) {
        const shop = await tx.shop.create({
          data: {
            name: dto.shopName,
            ownerId: user.id,
          },
        });
        const updatedUser = await tx.user.update({
          where: { id: user.id },
          data: { shopId: shop.id },
        });
        return {
          user: {
            id: updatedUser.id,
            email: updatedUser.email,
            name: updatedUser.name,
            role: updatedUser.role,
            shopId: updatedUser.shopId,
            phoneNumber: updatedUser.phoneNumber,
          },
          shop,
        };
      }

      if (dto.role === 'SHOP_STAFF' && dto.shopId) {
        const updatedUser = await tx.user.update({
          where: { id: user.id },
          data: { shopId: dto.shopId },
        });
        return {
          user: {
            id: updatedUser.id,
            email: updatedUser.email,
            name: updatedUser.name,
            role: updatedUser.role,
            shopId: updatedUser.shopId,
            avatar: updatedUser.avatar,
            gender: updatedUser.gender,
            birthday: updatedUser.birthday,
            phoneNumber: updatedUser.phoneNumber,
          },
        };
      }

      return {
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          avatar: user.avatar,
          gender: user.gender,
          birthday: user.birthday,
          phoneNumber: user.phoneNumber,
        },
      };
    });
  }

  async login(dto: LoginDto, clientIp?: string) {
    const normalizedEmail = (dto.email || '').trim().toLowerCase();
    const user = await this.prisma.user.findFirst({
      where: { email: { equals: normalizedEmail, mode: 'insensitive' } },
      include: {
        ownedShop: true,
      },
    });

    if (!user) {
      throw new UnauthorizedException('Email hoặc mật khẩu không đúng');
    }

    if (user.loginLockedUntil && user.loginLockedUntil.getTime() > Date.now()) {
      const waitMin = Math.ceil((user.loginLockedUntil.getTime() - Date.now()) / 60000);
      throw new ForbiddenException(
        `Tài khoản đang tạm khóa bảo mật do nhập sai mật khẩu quá ${MAX_FAILED_LOGINS} lần. Vui lòng thử lại sau ${waitMin} phút hoặc chọn "Quên mật khẩu?" để mở khóa bằng OTP.`
      );
    }

    const isPasswordValid = await bcrypt.compare(dto.password, user.password);
    if (!isPasswordValid) {
      const nextFailed = (user.failedLoginAttempts || 0) + 1;
      const shouldLock = nextFailed >= MAX_FAILED_LOGINS;
      await this.prisma.user.update({
        where: { id: user.id },
        data: {
          failedLoginAttempts: nextFailed,
          ...(shouldLock ? { loginLockedUntil: new Date(Date.now() + LOGIN_LOCK_MS) } : {}),
        },
      });

      if (shouldLock) {
        await this.emailOtpService.sendSecurityAlert(
          user.email,
          '[ZeroMall] Cảnh báo bảo mật: Tài khoản tạm khóa 15 phút',
          'Cảnh báo đăng nhập bất thường',
          `Tài khoản ${user.email} vừa nhập sai mật khẩu ${MAX_FAILED_LOGINS} lần liên tiếp (IP: ${clientIp || 'không rõ'}) và đã được tạm khóa bảo vệ trong 15 phút. Nếu không phải bạn, hãy dùng chức năng Quên mật khẩu để đổi mật khẩu ngay.`
        );
        throw new ForbiddenException(
          `Bạn đã nhập sai mật khẩu ${MAX_FAILED_LOGINS} lần. Tài khoản tạm khóa 15 phút để bảo vệ, hoặc dùng "Quên mật khẩu?" để đặt lại ngay.`
        );
      }

      throw new UnauthorizedException(`Email hoặc mật khẩu không đúng (còn ${MAX_FAILED_LOGINS - nextFailed} lần thử).`);
    }

    const updatedUser = await this.prisma.user.update({
      where: { id: user.id },
      data: {
        failedLoginAttempts: 0,
        loginLockedUntil: null,
        lastLoginAt: new Date(),
        ...(clientIp ? { lastLoginIp: clientIp.slice(0, 64) } : {}),
      },
      include: { ownedShop: true },
    });

    return this.buildJwtResponse(updatedUser);
  }

  async resetPassword(dto: ResetPasswordDto) {
    const email = (dto.email || '').trim().toLowerCase();
    if (!dto.newPassword || dto.newPassword.length < 6) {
      throw new BadRequestException('Mật khẩu mới phải có ít nhất 6 ký tự.');
    }

    const user = await this.prisma.user.findFirst({
      where: { email: { equals: email, mode: 'insensitive' } },
    });
    if (!user) {
      throw new NotFoundException('Email này chưa được đăng ký tài khoản ZeroMall.');
    }

    await this.emailOtpService.verifyAndConsumeOtp(user.email, 'RESET_PASSWORD', dto.otpCode);

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(dto.newPassword, salt);

    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        password: passwordHash,
        emailVerified: true,
        failedLoginAttempts: 0,
        loginLockedUntil: null,
        mustChangePassword: false,
      },
    });

    await this.emailOtpService.sendSecurityAlert(
      user.email,
      '[ZeroMall] Mật khẩu của bạn vừa được thay đổi',
      'Đặt lại mật khẩu thành công',
      `Mật khẩu cho tài khoản ${user.email} vừa được cập nhật qua mã xác thực OTP. Nếu bạn không thực hiện thao tác này, hãy liên hệ CSKH ngay.`
    );

    return {
      success: true,
      message: 'Đặt lại mật khẩu thành công! Bạn có thể đăng nhập bằng mật khẩu mới.',
    };
  }

  async loginWithGoogle(dto: GoogleAuthDto, clientIp?: string) {
    const clientId = process.env.GOOGLE_CLIENT_ID?.trim();
    if (!clientId) {
      throw new ServiceUnavailableException('Chức năng Đăng nhập Google chưa được cấu hình GOOGLE_CLIENT_ID trên server.');
    }
    if (!dto.idToken) {
      throw new BadRequestException('Thiếu Google ID Token.');
    }

    const verifyRes = await fetch(
      `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(dto.idToken)}`
    );
    if (!verifyRes.ok) {
      throw new UnauthorizedException('Token Google không hợp lệ hoặc đã hết hạn.');
    }

    const info: any = await verifyRes.json();
    if (info.aud !== clientId || info.email_verified !== 'true' || !info.email) {
      throw new UnauthorizedException('Xác thực tài khoản Google thất bại.');
    }

    const email = String(info.email).trim().toLowerCase();
    let user = await this.prisma.user.findFirst({
      where: { email: { equals: email, mode: 'insensitive' } },
      include: { ownedShop: true },
    });

    if (!user) {
      const randomPass = crypto.randomBytes(24).toString('hex');
      const passwordHash = await bcrypt.hash(randomPass, 10);
      user = await this.prisma.user.create({
        data: {
          email,
          password: passwordHash,
          name: info.name || email.split('@')[0],
          role: 'BUYER',
          avatar: info.picture || null,
          emailVerified: true,
          lastLoginAt: new Date(),
          ...(clientIp ? { lastLoginIp: clientIp.slice(0, 64) } : {}),
        },
        include: { ownedShop: true },
      });
    } else {
      user = await this.prisma.user.update({
        where: { id: user.id },
        data: {
          emailVerified: true,
          failedLoginAttempts: 0,
          loginLockedUntil: null,
          lastLoginAt: new Date(),
          ...(clientIp ? { lastLoginIp: clientIp.slice(0, 64) } : {}),
          ...(!user.avatar && info.picture ? { avatar: info.picture } : {}),
        },
        include: { ownedShop: true },
      });
    }

    return this.buildJwtResponse(user);
  }

  async getShopById(id: string) {
    const shop = await this.prisma.shop.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        logo: true,
        description: true,
        responseRate: true,
        responseTime: true,
        status: true,
        blockedUntil: true,
        blockReason: true,
        email: true,
        phoneNumber: true,
        pickupAddress: true,
        shippingSettings: true,
        createdAt: true,
      },
    });
    if (!shop) {
      throw new NotFoundException(`Cửa hàng với ID ${id} không tồn tại`);
    }
    const followersCount = await this.prisma.shopFollow.count({
      where: { shopId: id },
    });
    return {
      ...shop,
      followers: followersCount,
    };
  }

  async getShopFollowStatus(shopId: string, userId?: string) {
    const count = await this.prisma.shopFollow.count({
      where: { shopId },
    });
    let isFollowing = false;
    if (userId) {
      const follow = await this.prisma.shopFollow.findUnique({
        where: {
          userId_shopId: { userId, shopId },
        },
      });
      isFollowing = !!follow;
    }
    return {
      count,
      isFollowing,
    };
  }

  async toggleFollowShop(shopId: string, userId: string) {
    const existingFollow = await this.prisma.shopFollow.findUnique({
      where: {
        userId_shopId: { userId, shopId },
      },
    });

    if (existingFollow) {
      await this.prisma.shopFollow.delete({
        where: {
          userId_shopId: { userId, shopId },
        },
      });
    } else {
      await this.prisma.shopFollow.create({
        data: {
          userId,
          shopId,
        },
      });

      // Tạo thông báo cho Shop khi có người dùng nhấn Theo dõi
      try {
        const follower = await this.prisma.user.findUnique({
          where: { id: userId },
          select: { name: true, email: true },
        });
        const followerName = follower?.name || follower?.email || 'Một khách hàng';

        // Lấy thông tin Shop để gửi thông báo vào ID của Shop và ID Chủ Shop
        const shop = await this.prisma.shop.findUnique({
          where: { id: shopId },
          select: { ownerId: true, name: true },
        });

        const notifServiceUrl = process.env.NOTIFICATION_SERVICE_URL || 'http://notification-service:3006';
        const targetIds = [shopId];
        if (shop?.ownerId && shop.ownerId !== shopId) {
          targetIds.push(shop.ownerId);
        }

        for (const targetId of targetIds) {
          fetch(`${notifServiceUrl}/notifications`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              userId: targetId,
              title: 'Người theo dõi mới 🎉',
              content: `Người dùng ${followerName} vừa nhấn Theo dõi shop của bạn. Hãy đăng thêm sản phẩm mới để tiếp cận khách hàng!`,
              type: 'SYSTEM',
              metadata: { action: 'VIEW_SHOP', shopId },
            }),
          }).catch((err) => console.error('Error sending follow notification:', err));
        }
      } catch (notifErr) {
        console.error('Failed to trigger follow notification:', notifErr);
      }
    }

    return this.getShopFollowStatus(shopId, userId);
  }

  async updateShopOnboarding(id: string, dto: { email: string; phoneNumber: string; pickupAddress: string; shippingSettings: string }) {
    const shop = await this.prisma.shop.findUnique({
      where: { id },
    });
    if (!shop) {
      throw new NotFoundException(`Cửa hàng với ID ${id} không tồn tại`);
    }

    return this.prisma.shop.update({
      where: { id },
      data: {
        email: dto.email,
        phoneNumber: dto.phoneNumber,
        pickupAddress: dto.pickupAddress,
        shippingSettings: dto.shippingSettings,
        status: 'PENDING_APPROVAL',
      },
    });
  }

  async updateShopShippingSettings(id: string, shippingSettings: string) {
    const shop = await this.prisma.shop.findUnique({
      where: { id },
    });
    if (!shop) {
      throw new NotFoundException(`Cửa hàng với ID ${id} không tồn tại`);
    }

    return this.prisma.shop.update({
      where: { id },
      data: {
        shippingSettings,
      },
    });
  }

  async resetStorefront(
    id: string,
    operatorEmail: string,
    operatorRole: string,
    ipAddress?: string,
    reason?: string,
  ) {
    const shop = await this.prisma.shop.findUnique({
      where: { id },
      include: { owner: true },
    });
    if (!shop) {
      throw new NotFoundException(`Cửa hàng với ID ${id} không tồn tại`);
    }

    const oldLogo = shop.logo;
    const updatedShop = await this.prisma.shop.update({
      where: { id },
      data: {
        logo: null,
      },
    });

    // Gửi thông báo đến chủ shop
    try {
      const notifServiceUrl = process.env.NOTIFICATION_SERVICE_URL || 'http://notification-service:3006';
      const targetIds = [shop.id];
      if (shop.ownerId && shop.ownerId !== shop.id) {
        targetIds.push(shop.ownerId);
      }

      for (const targetId of targetIds) {
        fetch(`${notifServiceUrl}/notifications`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId: targetId,
            title: 'Cảnh báo vi phạm giao diện Shop ⚠️',
            content: reason
              ? `Giao diện / banner của Shop đã bị gỡ bỏ do vi phạm quy định sàn: "${reason}". Vui lòng cập nhật hình ảnh đúng chuẩn.`
              : 'Giao diện / banner trang trí của Shop đã bị Ban Quản Trị cưỡng chế gỡ bỏ do vi phạm tiêu chuẩn cộng đồng. Vui lòng cập nhật hình ảnh đúng quy định.',
            type: 'SYSTEM',
            metadata: { action: 'RESET_STOREFRONT', shopId: id },
          }),
        }).catch((err) => console.error('Error sending reset storefront notification:', err));
      }
    } catch (err) {
      console.error('Notification trigger error:', err);
    }

    // Ghi vết vào AuditLog
    const roleLabel = operatorRole === 'PLATFORM_SUPPORT' ? 'CSKH' : 'Admin';
    await this.createAuditLog(
      operatorEmail || 'admin@zeromall.com',
      `[CƯỠNG CHẾ GỠ BANNER SHOP] ${roleLabel} đã cưỡng chế gỡ giao diện & banner vi phạm của Shop "${shop.name}" (Mã: ${shop.id})${reason ? `. Lý do: ${reason}` : ''}`,
      'MARKETING',
      'DELETE',
      shop.id,
      shop.name,
      ipAddress || '127.0.0.1',
      JSON.stringify({
        action: 'RESET_STOREFRONT',
        previousLogo: oldLogo,
        operatorRole,
        reason,
      }),
    );

    return updatedShop;
  }

  async impersonateShop(
    shopId: string,
    operatorEmail: string,
    operatorRole: string,
    ipAddress?: string,
  ) {
    if (operatorRole !== 'ADMIN' && operatorRole !== 'PLATFORM_SUPPORT') {
      throw new UnauthorizedException('Bạn không có quyền truy cập đại diện Shop');
    }

    const shop = await this.prisma.shop.findUnique({
      where: { id: shopId },
      include: { owner: true },
    });

    if (!shop) {
      throw new NotFoundException(`Cửa hàng với ID ${shopId} không tồn tại`);
    }

    const isReadOnly = operatorRole === 'PLATFORM_SUPPORT';
    const roleLabel = isReadOnly ? 'CSKH' : 'Admin';

    // Ghi vết vào AuditLog
    await this.createAuditLog(
      operatorEmail || 'admin@zeromall.com',
      `[ĐĂNG NHẬP ĐẠI DIỆN SHOP] ${roleLabel} đã truy cập Kênh Người Bán của Shop "${shop.name}" (Chế độ: ${isReadOnly ? 'Chỉ Xem' : 'Toàn Quyền'})`,
      'SECURITY',
      'IMPERSONATE',
      shop.id,
      shop.name,
      ipAddress || '127.0.0.1',
      JSON.stringify({
        impersonatedShopId: shop.id,
        shopOwnerEmail: shop.owner?.email,
        isReadOnly,
        operatorRole,
      }),
    );

    // Tạo JWT token với thông tin đại diện
    const payload = {
      sub: shop.owner?.id || shop.id,
      email: shop.owner?.email || shop.email || 'seller@zeromall.com',
      name: shop.owner?.name || shop.name,
      role: 'SHOP_OWNER',
      shopId: shop.id,
      isImpersonated: true,
      impersonatedBy: operatorEmail,
      impersonatedByRole: operatorRole,
      isReadOnly,
    };

    return {
      accessToken: this.jwtService.sign(payload),
      user: {
        id: shop.owner?.id || shop.id,
        email: shop.owner?.email || shop.email || 'seller@zeromall.com',
        name: shop.owner?.name || shop.name,
        role: 'SHOP_OWNER',
        shopId: shop.id,
        isImpersonated: true,
        impersonatedBy: operatorEmail,
        impersonatedByRole: operatorRole,
        isReadOnly,
      },
      shop: {
        id: shop.id,
        name: shop.name,
        status: shop.status,
      },
    };
  }

  async approveShop(
    id: string,
    status: string,
    blockedUntil?: string | null,
    blockReason?: string | null,
    operatorEmail?: string,
    operatorRole?: string,
    ipAddress?: string,
  ) {
    const shop = await this.prisma.shop.findUnique({
      where: { id },
    });
    if (!shop) {
      throw new NotFoundException(`Cửa hàng với ID ${id} không tồn tại`);
    }

    const validStatuses = ['APPROVED', 'REJECTED', 'BLOCKED', 'PENDING_APPROVAL'];
    if (!validStatuses.includes(status)) {
      throw new BadRequestException('Trạng thái phê duyệt không hợp lệ');
    }

    let finalBlockedUntil = blockedUntil ? new Date(blockedUntil) : null;
    if (operatorRole === 'PLATFORM_SUPPORT' && status === 'BLOCKED') {
      const max24h = new Date(Date.now() + 24 * 60 * 60 * 1000 + 60 * 1000);
      if (!finalBlockedUntil || finalBlockedUntil.getTime() > max24h.getTime()) {
        finalBlockedUntil = new Date(Date.now() + 24 * 60 * 60 * 1000);
      }
      if (!blockReason || blockReason.trim().length < 10) {
        throw new BadRequestException('CSKH bắt buộc nhập biên bản lý do tạm khóa khẩn cấp');
      }
    }

    const dataToUpdate: any = { status };
    if (status === 'BLOCKED') {
      dataToUpdate.blockedUntil = finalBlockedUntil;
      dataToUpdate.blockReason = blockReason || 'Vi phạm điều khoản hoạt động ZeroMall';
    } else if (status === 'APPROVED') {
      dataToUpdate.blockedUntil = null;
      dataToUpdate.blockReason = null;
    }

    const updatedShop = await this.prisma.shop.update({
      where: { id },
      data: dataToUpdate,
    });

    if (status === 'APPROVED') {
      await this.prisma.user.updateMany({
        where: { id: shop.ownerId },
        data: { shopId: shop.id },
      });
    }

    // Ghi vết vào AuditLog nếu có thông tin người thao tác
    if (operatorEmail) {
      const roleName = operatorRole === 'PLATFORM_SUPPORT' ? 'CSKH' : 'Admin';
      let actionLog = '';
      let actType = 'UPDATE';
      if (status === 'BLOCKED') {
        actType = 'SUSPEND';
        const durationText = finalBlockedUntil
          ? `Thời hạn: ${Math.round((finalBlockedUntil.getTime() - Date.now()) / (1000 * 60 * 60))} giờ`
          : 'Khóa vĩnh viễn';
        actionLog = `[KHÓA SHOP] ${roleName} ${operatorEmail} đã khóa cửa hàng "${shop.name}" (Mã: ${shop.id}, ${durationText}, Lý do: ${blockReason || 'Vi phạm tiêu chuẩn sàn'})`;
      } else if (status === 'APPROVED') {
        actType = 'APPROVE';
        actionLog = `[MỞ KHÓA SHOP] ${roleName} ${operatorEmail} đã kích hoạt mở khóa hoạt động cho cửa hàng "${shop.name}" (Mã: ${shop.id})`;
      } else {
        actionLog = `[CẬP NHẬT TRẠNG THÁI SHOP] ${roleName} ${operatorEmail} đã đổi trạng thái shop "${shop.name}" thành ${status}`;
      }

      await this.createAuditLog(
        operatorEmail,
        actionLog,
        'SHOPS',
        actType,
        shop.id,
        shop.name,
        ipAddress || '127.0.0.1',
        JSON.stringify({
          status,
          blockedUntil: finalBlockedUntil,
          blockReason,
          operatorRole,
        }),
      );
    }

    return updatedShop;
  }

  async deleteShop(id: string) {
    const shop = await this.prisma.shop.findUnique({
      where: { id },
    });
    if (!shop) {
      throw new NotFoundException(`Cửa hàng với ID ${id} không tồn tại`);
    }

    return this.prisma.$transaction(async (tx) => {
      // 1. Unlink shopId from all users (staff & owner)
      await tx.user.updateMany({
        where: { shopId: id },
        data: { shopId: null },
      });

      // 2. Delete shop followers
      await tx.shopFollow.deleteMany({
        where: { shopId: id },
      });

      // 3. Delete the shop record
      await tx.shop.delete({
        where: { id },
      });

      return { success: true, message: `Đã xóa thành công cửa hàng "${shop.name}"` };
    });
  }

  async getShops(status?: string) {
    const where = status ? { status } : {};
    return this.prisma.shop.findMany({
      where,
      include: {
        owner: {
          select: {
            id: true,
            name: true,
            email: true,
            phoneNumber: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateUserProfile(
    id: string,
    dto: { name?: string; email?: string; phoneNumber?: string; gender?: string; birthday?: string; avatar?: string }
  ) {
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user) {
      throw new NotFoundException(`Người dùng với ID ${id} không tồn tại`);
    }

    return this.prisma.user.update({
      where: { id },
      data: dto,
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        avatar: true,
        gender: true,
        birthday: true,
        phoneNumber: true,
      }
    });
  }

  async changeUserPassword(id: string, dto: { currentPassword?: string; newPassword: string }) {
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user) {
      throw new NotFoundException('Không tìm thấy người dùng');
    }

    if (dto.currentPassword) {
      const isValid = await bcrypt.compare(dto.currentPassword, user.password);
      if (!isValid) {
        throw new BadRequestException('Mật khẩu hiện tại không chính xác!');
      }
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(dto.newPassword, salt);

    await this.prisma.user.update({
      where: { id },
      data: {
        password: passwordHash,
        mustChangePassword: false,
      } as any,
    });

    return { message: 'Đổi mật khẩu thành công' };
  }

  async getAllUsers(scope?: string, role?: string) {
    const where: any = {};
    if (scope === 'marketplace') {
      where.role = { in: ['BUYER', 'SHOP_OWNER', 'SELLER'] };
    } else if (scope === 'logistics') {
      where.role = { in: ['DRIVER', 'HUB_OPERATOR', 'LOGISTICS_OPERATOR'] };
    } else if (role) {
      where.role = role;
    }

    return this.prisma.user.findMany({
      where,
      orderBy: { createdAt: 'desc' }
    });
  }

  async updateUserStatus(id: string, status: string, blockedUntil?: string | null, blockReason?: string | null) {
    const user = await this.prisma.user.findUnique({
      where: { id },
    });
    if (!user) {
      throw new NotFoundException(`Người dùng với ID ${id} không tồn tại`);
    }

    if (user.role === 'ADMIN' && status === 'BLOCKED') {
      throw new BadRequestException('Không thể khóa tài khoản Quản trị viên (ADMIN)');
    }

    if (['DRIVER', 'HUB_OPERATOR', 'LOGISTICS_OPERATOR'].includes(user.role) && status === 'BLOCKED') {
      throw new ForbiddenException('Tài khoản Vận chuyển/Bưu cục không thuộc thẩm quyền xử lý của CSKH Sàn. Vui lòng xử lý tại Cổng Điều Hành Logistics.');
    }

    const dataToUpdate: any = { status };
    if (status === 'BLOCKED') {
      dataToUpdate.blockedUntil = blockedUntil ? new Date(blockedUntil) : null;
      dataToUpdate.blockReason = blockReason || 'Vi phạm điều khoản cộng đồng ZeroMall';
    } else if (status === 'ACTIVE') {
      dataToUpdate.blockedUntil = null;
      dataToUpdate.blockReason = null;
    }

    return this.prisma.user.update({
      where: { id },
      data: dataToUpdate,
    });
  }

  /**
   * Kiểm tra quyền sử dụng phương thức thanh toán COD của người mua.
   */
  async getUserCodStatus(id: string) {
    const MAX_ALLOWED_FAILS = 3;
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        name: true,
        codFailCount: true,
        codBlockedUntil: true,
        codBlockReason: true,
        lastCodFailAt: true,
      },
    });

    if (!user) {
      return {
        userId: id,
        allowed: true,
        codFailCount: 0,
        maxAllowedFails: MAX_ALLOWED_FAILS,
        remainingBeforeBlock: MAX_ALLOWED_FAILS,
        codBlockedUntil: null,
        codBlockReason: null,
        lastCodFailAt: null,
      };
    }

    const now = new Date();
    const isBlocked = Boolean(user.codBlockedUntil && user.codBlockedUntil > now);
    const activeFailCount = user.codFailCount || 0;

    return {
      userId: user.id,
      allowed: !isBlocked,
      codFailCount: activeFailCount,
      maxAllowedFails: MAX_ALLOWED_FAILS,
      remainingBeforeBlock: Math.max(0, MAX_ALLOWED_FAILS - activeFailCount),
      codBlockedUntil: isBlocked ? user.codBlockedUntil : null,
      codBlockReason: isBlocked ? user.codBlockReason : null,
      lastCodFailAt: user.lastCodFailAt,
    };
  }

  /**
   * Ghi nhận 1 lần bom hàng / giao COD thất bại 3 lần (Auto-RTO).
   * Đạt ngưỡng 3 đơn sẽ tự động khóa phương thức COD trong 30 ngày.
   */
  async recordCodStrike(
    id: string,
    payload: { orderId?: string; trackingNumber?: string; reason?: string },
  ) {
    const COD_STRIKE_LIMIT = 3;
    const COD_BLOCK_DAYS = 30;

    const user = await this.prisma.user.findUnique({
      where: { id },
    });
    if (!user) {
      return { recorded: false, reason: 'USER_NOT_FOUND' };
    }

    // Chống ghi nhận trùng lặp cho cùng 1 đơn hàng
    if (payload.orderId) {
      const existingStrike = await (this.prisma as any).auditLog.findFirst({
        where: {
          module: 'SECURITY',
          actionType: 'COD_STRIKE',
          targetId: payload.orderId,
        },
      });
      if (existingStrike) {
        const now = new Date();
        return {
          recorded: false,
          duplicate: true,
          userId: user.id,
          codFailCount: user.codFailCount || 0,
          maxAllowedFails: COD_STRIKE_LIMIT,
          codBlocked: Boolean(user.codBlockedUntil && user.codBlockedUntil > now),
          codBlockedUntil: user.codBlockedUntil,
          codBlockReason: user.codBlockReason,
        };
      }
    }

    const now = new Date();
    // Nếu trước đó đã hết hạn phạt khóa COD -> bắt đầu chu kỳ đếm mới
    const baseCount =
      user.codBlockedUntil && user.codBlockedUntil <= now
        ? 0
        : user.codFailCount || 0;
    const nextFailCount = baseCount + 1;
    const shouldBlock = nextFailCount >= COD_STRIKE_LIMIT;

    const codBlockedUntil = shouldBlock
      ? new Date(now.getTime() + COD_BLOCK_DAYS * 24 * 60 * 60 * 1000)
      : user.codBlockedUntil;

    const refLabel = payload.orderId
      ? `#${payload.orderId}`
      : payload.trackingNumber || 'N/A';

    const codBlockReason = shouldBlock
      ? `Tự động khóa thanh toán COD ${COD_BLOCK_DAYS} ngày do bom hàng / giao thất bại ${nextFailCount}/${COD_STRIKE_LIMIT} đơn COD (Đơn gần nhất: ${refLabel})`
      : user.codBlockReason;

    await this.prisma.user.update({
      where: { id },
      data: {
        codFailCount: nextFailCount,
        lastCodFailAt: now,
        codBlockedUntil,
        codBlockReason,
      },
    });

    await this.createAuditLog(
      'Hệ thống Chống Bom COD',
      shouldBlock
        ? `Tự động khóa COD ${COD_BLOCK_DAYS} ngày tài khoản "${user.email}" (${nextFailCount}/${COD_STRIKE_LIMIT} đơn COD hoàn RTO - ${refLabel})`
        : `Ghi nhận vi phạm bom COD lần ${nextFailCount}/${COD_STRIKE_LIMIT} cho "${user.email}" (Đơn ${refLabel})`,
      'SECURITY',
      'COD_STRIKE',
      payload.orderId || user.id,
      user.email,
      undefined,
      JSON.stringify({
        userId: user.id,
        orderId: payload.orderId,
        trackingNumber: payload.trackingNumber,
        reason: payload.reason,
        codFailCount: nextFailCount,
        codBlocked: shouldBlock,
        codBlockedUntil,
      }),
    );

    return {
      recorded: true,
      userId: user.id,
      codFailCount: nextFailCount,
      maxAllowedFails: COD_STRIKE_LIMIT,
      codBlocked: shouldBlock,
      codBlockedUntil,
      codBlockReason,
    };
  }

  /**
   * CSKH chủ động khóa hoặc mở khóa phương thức thanh toán COD của người mua.
   */
  async updateUserCodStatus(
    id: string,
    dto: {
      blocked: boolean;
      days?: number;
      reason?: string;
      resetFailCount?: boolean;
      actorName?: string;
    },
  ) {
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user) {
      throw new NotFoundException(`Người dùng với ID ${id} không tồn tại`);
    }
    if (user.role === 'ADMIN') {
      throw new BadRequestException('Không thể áp dụng khóa COD cho tài khoản Quản trị viên');
    }
    if (['DRIVER', 'HUB_OPERATOR', 'LOGISTICS_OPERATOR'].includes(user.role)) {
      throw new ForbiddenException('Tài khoản Logistics không thuộc phạm vi xử lý COD của CSKH Sàn.');
    }

    const actor = dto.actorName || 'CSKH ZeroMall';
    if (dto.blocked) {
      const days = Math.max(1, Math.min(365, Number(dto.days) || 30));
      const codBlockedUntil = new Date(Date.now() + days * 24 * 60 * 60 * 1000);
      const codBlockReason =
        dto.reason?.trim() ||
        `CSKH tạm khóa thanh toán COD ${days} ngày do vi phạm/bom hàng`;

      const updated = await this.prisma.user.update({
        where: { id },
        data: {
          codBlockedUntil,
          codBlockReason,
        },
      });

      await this.createAuditLog(
        actor,
        `[CSKH FRAUD-DESK] Khóa thanh toán COD ${days} ngày cho "${user.email}" — Lý do: ${codBlockReason}`,
        'USERS',
        'LOCK_COD',
        user.id,
        user.email,
      );

      return updated;
    }

    const resetFailCount = dto.resetFailCount !== false;
    const updated = await this.prisma.user.update({
      where: { id },
      data: {
        codBlockedUntil: null,
        codBlockReason: null,
        ...(resetFailCount ? { codFailCount: 0 } : {}),
      },
    });

    await this.createAuditLog(
      actor,
      `[CSKH FRAUD-DESK] Mở khóa thanh toán COD cho "${user.email}"${resetFailCount ? ' (reset số lần bom COD về 0)' : ''}`,
      'USERS',
      'UNLOCK_COD',
      user.id,
      user.email,
    );

    return updated;
  }

  async deleteUser(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      include: {
        ownedShop: true,
      },
    });
    if (!user) {
      throw new NotFoundException(`Người dùng với ID ${id} không tồn tại`);
    }

    if (user.role === 'ADMIN') {
      throw new BadRequestException('Không thể xóa tài khoản Quản trị viên (ADMIN)');
    }

    return this.prisma.$transaction(async (tx) => {
      // 1. If user owns a shop, unlink staff and delete follows & shop
      if (user.ownedShop) {
        await tx.user.updateMany({
          where: { shopId: user.ownedShop.id },
          data: { shopId: null },
        });
        await tx.shopFollow.deleteMany({
          where: { shopId: user.ownedShop.id },
        });
        await tx.shop.delete({
          where: { id: user.ownedShop.id },
        });
      }

      // 2. Delete user follows
      await tx.shopFollow.deleteMany({
        where: { userId: id },
      });

      // 3. Delete addresses
      await tx.userAddress.deleteMany({
        where: { userId: id },
      });

      // 4. Delete user
      await tx.user.delete({
        where: { id },
      });

      return { success: true, message: `Đã xóa thành công tài khoản "${user.email}"` };
    });
  }

  async getCsStaff() {
    return this.prisma.user.findMany({
      where: { role: 'PLATFORM_SUPPORT' },
      orderBy: { createdAt: 'desc' }
    });
  }

  async createCsStaff(dto: any) {
    const existingUser = await this.prisma.user.findUnique({
      where: { email: dto.email }
    });
    if (existingUser) {
      throw new ConflictException('Email đã tồn tại trong hệ thống');
    }
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(dto.password, salt);
    return this.prisma.user.create({
      data: {
        email: dto.email,
        password: passwordHash,
        name: dto.name,
        role: 'PLATFORM_SUPPORT',
        status: 'ACTIVE'
      }
    });
  }

  async getAuditLogs(module?: string, search?: string) {
    const where: any = {};
    if (module && module !== 'ALL') {
      where.module = module;
    }
    if (search && search.trim()) {
      where.OR = [
        { action: { contains: search, mode: 'insensitive' } },
        { user: { contains: search, mode: 'insensitive' } },
        { targetId: { contains: search, mode: 'insensitive' } },
        { targetName: { contains: search, mode: 'insensitive' } },
      ];
    }

    return (this.prisma as any).auditLog.findMany({
      where,
      orderBy: { timestamp: 'desc' },
      take: 200,
    });
  }

  async createAuditLog(
    user: string,
    action: string,
    module?: string,
    actionType?: string,
    targetId?: string,
    targetName?: string,
    ipAddress?: string,
    metadata?: string,
  ) {
    let effectiveModule = module || 'SYSTEM';
    let effectiveType = actionType || 'UPDATE';

    if (!module) {
      const actLower = (action || '').toLowerCase();
      if (actLower.includes('đơn hàng') || actLower.includes('giao hàng') || actLower.includes('bưu cục') || actLower.includes('tài xế')) {
        effectiveModule = 'ORDERS';
      } else if (actLower.includes('rút tiền') || actLower.includes('chiết khấu') || actLower.includes('ví') || actLower.includes('hoàn tiền')) {
        effectiveModule = 'FINANCE';
      } else if (actLower.includes('sản phẩm') || actLower.includes('ngành hàng') || actLower.includes('vi phạm')) {
        effectiveModule = 'PRODUCTS';
      } else if (actLower.includes('cửa hàng') || actLower.includes('shop')) {
        effectiveModule = 'SHOPS';
      } else if (actLower.includes('tài khoản') || actLower.includes('người dùng') || actLower.includes('user')) {
        effectiveModule = 'USERS';
      } else if (actLower.includes('banner') || actLower.includes('voucher') || actLower.includes('flash sale')) {
        effectiveModule = 'MARKETING';
      } else if (actLower.includes('cskh') || actLower.includes('bảo mật') || actLower.includes('xuất báo cáo') || actLower.includes('phân quyền')) {
        effectiveModule = 'SECURITY';
      }
    }

    if (!actionType) {
      const actLower = (action || '').toLowerCase();
      if (actLower.includes('tạo') || actLower.includes('thêm') || actLower.includes('đăng ký')) {
        effectiveType = 'CREATE';
      } else if (actLower.includes('phê duyệt') || actLower.includes('kích hoạt') || actLower.includes('chấp nhận')) {
        effectiveType = 'APPROVE';
      } else if (actLower.includes('mở khóa')) {
        effectiveType = 'UNLOCK';
      } else if (actLower.includes('khóa') || actLower.includes('tạm ngưng')) {
        effectiveType = 'LOCK';
      } else if (actLower.includes('xóa')) {
        effectiveType = 'DELETE';
      } else if (actLower.includes('từ chối')) {
        effectiveType = 'REJECT';
      } else if (actLower.includes('xuất')) {
        effectiveType = 'SECURITY';
      }
    }

    return (this.prisma as any).auditLog.create({
      data: {
        user,
        action,
        module: effectiveModule,
        actionType: effectiveType,
        targetId: targetId || null,
        targetName: targetName || null,
        ipAddress: ipAddress || '127.0.0.1',
        metadata: metadata || null,
      },
    });
  }

  // Quản lý địa chỉ giao hàng của người dùng (User Addresses)
  async getUserAddresses(userId: string) {
    return this.prisma.userAddress.findMany({
      where: { userId },
      orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }],
    });
  }

  async createUserAddress(userId: string, dto: {
    name: string;
    phone: string;
    region: string;
    details: string;
    isDefault?: boolean;
    lat?: number;
    lng?: number;
    ghnDistrictId?: number;
    ghnWardCode?: string;
  }) {
    const count = await this.prisma.userAddress.count({ where: { userId } });
    const shouldBeDefault = dto.isDefault ?? (count === 0);

    return this.prisma.$transaction(async (tx) => {
      if (shouldBeDefault) {
        await tx.userAddress.updateMany({
          where: { userId },
          data: { isDefault: false },
        });
      }

      return tx.userAddress.create({
        data: {
          userId,
          name: dto.name,
          phone: dto.phone,
          region: dto.region,
          details: dto.details,
          isDefault: shouldBeDefault,
          lat: dto.lat,
          lng: dto.lng,
          ghnDistrictId: dto.ghnDistrictId,
          ghnWardCode: dto.ghnWardCode,
        },
      });
    });
  }

  async updateUserAddress(userId: string, addressId: string, dto: {
    name?: string;
    phone?: string;
    region?: string;
    details?: string;
    isDefault?: boolean;
    lat?: number;
    lng?: number;
    ghnDistrictId?: number;
    ghnWardCode?: string;
  }) {
    const existing = await this.prisma.userAddress.findFirst({
      where: { id: addressId, userId },
    });
    if (!existing) throw new NotFoundException('Không tìm thấy địa chỉ');

    return this.prisma.$transaction(async (tx) => {
      if (dto.isDefault) {
        await tx.userAddress.updateMany({
          where: { userId },
          data: { isDefault: false },
        });
      }

      return tx.userAddress.update({
        where: { id: addressId },
        data: {
          ...dto,
        },
      });
    });
  }

  async deleteUserAddress(userId: string, addressId: string) {
    const existing = await this.prisma.userAddress.findFirst({
      where: { id: addressId, userId },
    });
    if (!existing) throw new NotFoundException('Không tìm thấy địa chỉ');

    await this.prisma.userAddress.delete({ where: { id: addressId } });

    // Nếu xóa địa chỉ mặc định, tự động gán địa chỉ mới nhất làm mặc định
    if (existing.isDefault) {
      const next = await this.prisma.userAddress.findFirst({
        where: { userId },
        orderBy: { createdAt: 'desc' },
      });
      if (next) {
        await this.prisma.userAddress.update({
          where: { id: next.id },
          data: { isDefault: true },
        });
      }
    }

    return { success: true };
  }

  async setDefaultUserAddress(userId: string, addressId: string) {
    const existing = await this.prisma.userAddress.findFirst({
      where: { id: addressId, userId },
    });
    if (!existing) throw new NotFoundException('Không tìm thấy địa chỉ');

    await this.prisma.$transaction([
      this.prisma.userAddress.updateMany({
        where: { userId },
        data: { isDefault: false },
      }),
      this.prisma.userAddress.update({
        where: { id: addressId },
        data: { isDefault: true },
      }),
    ]);

    return { success: true };
  }

  // ==========================================
  // SHOP PROFILE UPDATE REQUEST & APPROVAL (CSKH Xét Duyệt)
  // ==========================================
  async createShopUpdateRequest(shopId: string, newData: any, reason?: string) {
    const shop = await this.prisma.shop.findUnique({
      where: { id: shopId },
    });
    if (!shop) {
      throw new NotFoundException(`Cửa hàng với ID ${shopId} không tồn tại`);
    }

    const oldData = {
      name: shop.name,
      logo: shop.logo || '',
      description: shop.description || '',
      phoneNumber: shop.phoneNumber || '',
      email: shop.email || '',
      pickupAddress: shop.pickupAddress || '',
    };

    // Kiểm tra xem shop đã có request đang chờ duyệt (PENDING) chưa
    const existingPending = await this.prisma.shopUpdateRequest.findFirst({
      where: { shopId, status: 'PENDING' },
      orderBy: { createdAt: 'desc' },
    });

    if (existingPending) {
      // Cập nhật lại yêu cầu đang chờ
      return this.prisma.shopUpdateRequest.update({
        where: { id: existingPending.id },
        data: {
          newData: newData || {},
          reason: reason || existingPending.reason,
          updatedAt: new Date(),
        },
      });
    }

    // Tạo yêu cầu mới
    return this.prisma.shopUpdateRequest.create({
      data: {
        shopId,
        oldData,
        newData: newData || {},
        reason: reason || 'Cập nhật thông tin cửa hàng',
        status: 'PENDING',
      },
    });
  }

  async getShopLatestUpdateRequest(shopId: string) {
    return this.prisma.shopUpdateRequest.findFirst({
      where: { shopId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getShopUpdateHistory(shopId: string) {
    return this.prisma.shopUpdateRequest.findMany({
      where: { shopId },
      orderBy: { createdAt: 'desc' },
      take: 20,
    });
  }

  async cancelShopUpdateRequest(shopId: string) {
    const pendingReq = await this.prisma.shopUpdateRequest.findFirst({
      where: { shopId, status: 'PENDING' },
      orderBy: { createdAt: 'desc' },
    });
    if (!pendingReq) {
      throw new NotFoundException('Không có yêu cầu cập nhật nào đang chờ duyệt để hủy');
    }

    return this.prisma.shopUpdateRequest.update({
      where: { id: pendingReq.id },
      data: {
        status: 'CANCELLED',
      },
    });
  }

  async getShopUpdateRequests(status?: string, search?: string) {
    const where: any = {};
    if (status && status !== 'ALL') {
      where.status = status;
    }
    if (search && search.trim()) {
      where.shop = {
        name: { contains: search.trim(), mode: 'insensitive' },
      };
    }

    return this.prisma.shopUpdateRequest.findMany({
      where,
      include: {
        shop: {
          select: {
            id: true,
            name: true,
            logo: true,
            status: true,
            email: true,
            phoneNumber: true,
            owner: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async reviewShopUpdateRequest(
    requestId: string,
    action: 'APPROVE' | 'REJECT',
    rejectionReason?: string,
    operatorEmail?: string,
    operatorRole?: string,
    clientIp?: string,
  ) {
    const req = await this.prisma.shopUpdateRequest.findUnique({
      where: { id: requestId },
      include: { shop: true },
    });
    if (!req) {
      throw new NotFoundException(`Không tìm thấy yêu cầu cập nhật với ID ${requestId}`);
    }

    if (req.status !== 'PENDING') {
      throw new BadRequestException(`Yêu cầu này đã được xử lý trước đó với trạng thái ${req.status}`);
    }

    const reviewedAt = new Date();
    const reviewer = operatorEmail || 'CSKH ZeroMall';

    if (action === 'APPROVE') {
      const newData: any = req.newData || {};
      const updateData: any = {};

      if (newData.name && typeof newData.name === 'string' && newData.name.trim()) {
        updateData.name = newData.name.trim();
      }
      if (newData.logo !== undefined) {
        updateData.logo = newData.logo;
      }
      if (newData.description !== undefined) {
        updateData.description = newData.description;
      }
      if (newData.phoneNumber !== undefined) {
        updateData.phoneNumber = newData.phoneNumber;
      }
      if (newData.email !== undefined) {
        updateData.email = newData.email;
      }
      if (newData.pickupAddress !== undefined) {
        updateData.pickupAddress = typeof newData.pickupAddress === 'string' 
          ? newData.pickupAddress 
          : JSON.stringify(newData.pickupAddress);
      }

      // Cập nhật thông tin vào bảng Shop
      const updatedShop = await this.prisma.shop.update({
        where: { id: req.shopId },
        data: updateData,
      });

      // Cập nhật trạng thái Request
      const updatedReq = await this.prisma.shopUpdateRequest.update({
        where: { id: requestId },
        data: {
          status: 'APPROVED',
          reviewedBy: reviewer,
          reviewedAt,
        },
      });

      // Ghi AuditLog
      try {
        await this.prisma.auditLog.create({
          data: {
            user: reviewer,
            action: `CSKH đã phê duyệt thay đổi thông tin cửa hàng: ${req.shop.name} -> ${updatedShop.name}`,
            module: 'SHOP_MANAGEMENT',
            actionType: 'APPROVE_PROFILE_UPDATE',
            targetId: req.shopId,
            targetName: updatedShop.name,
            ipAddress: clientIp || '127.0.0.1',
            metadata: JSON.stringify({
              requestId,
              oldData: req.oldData,
              newData: req.newData,
              operatorRole: operatorRole || 'PLATFORM_SUPPORT',
            }),
          },
        });
      } catch (logErr) {
        console.error('Failed to log audit review shop profile:', logErr);
      }

      return { success: true, status: 'APPROVED', shop: updatedShop, request: updatedReq };
    } else {
      // Từ chối (REJECT)
      const reason = rejectionReason || 'Thông tin thay đổi chưa đáp ứng tiêu chuẩn của sàn ZeroMall';
      const updatedReq = await this.prisma.shopUpdateRequest.update({
        where: { id: requestId },
        data: {
          status: 'REJECTED',
          rejectionReason: reason,
          reviewedBy: reviewer,
          reviewedAt,
        },
      });

      // Ghi AuditLog
      try {
        await this.prisma.auditLog.create({
          data: {
            user: reviewer,
            action: `CSKH từ chối yêu cầu thay đổi thông tin cửa hàng: ${req.shop.name}. Lý do: ${reason}`,
            module: 'SHOP_MANAGEMENT',
            actionType: 'REJECT_PROFILE_UPDATE',
            targetId: req.shopId,
            targetName: req.shop.name,
            ipAddress: clientIp || '127.0.0.1',
            metadata: JSON.stringify({
              requestId,
              reason,
              operatorRole: operatorRole || 'PLATFORM_SUPPORT',
            }),
          },
        });
      } catch (logErr) {
        console.error('Failed to log audit reject shop profile:', logErr);
      }

      return { success: true, status: 'REJECTED', request: updatedReq };
    }
  }

  // ==========================================
  // LOGISTICS HUBS & DRIVERS ACCOUNT PROVISIONING
  // ==========================================
  async upsertHubOperator(dto: {
    email: string;
    password?: string;
    name: string;
    hubId: string;
    role?: string;
  }) {
    const cleanEmail = dto.email.toLowerCase().trim();
    const existing = await this.prisma.user.findUnique({
      where: { email: cleanEmail },
    });

    let passwordHash: string | undefined;
    if (dto.password && dto.password.trim()) {
      const salt = await bcrypt.genSalt(10);
      passwordHash = await bcrypt.hash(dto.password.trim(), salt);
    }

    if (existing) {
      return this.prisma.user.update({
        where: { id: existing.id },
        data: {
          name: dto.name,
          role: dto.role || 'HUB_OPERATOR',
          hubId: dto.hubId,
          status: 'ACTIVE',
          ...(passwordHash && { password: passwordHash }),
        },
      });
    }

    const salt = await bcrypt.genSalt(10);
    const pwd = passwordHash || (await bcrypt.hash('123456', salt));

    return this.prisma.user.create({
      data: {
        email: cleanEmail,
        password: pwd,
        name: dto.name,
        role: dto.role || 'HUB_OPERATOR',
        hubId: dto.hubId,
        status: 'ACTIVE',
      },
    });
  }

  async upsertDriverUser(dto: {
    email: string;
    password?: string;
    name: string;
    phoneNumber?: string;
    hubId?: string;
  }) {
    const cleanEmail = dto.email.toLowerCase().trim();
    const existing = await this.prisma.user.findUnique({
      where: { email: cleanEmail },
    });

    let passwordHash: string | undefined;
    if (dto.password && dto.password.trim()) {
      const salt = await bcrypt.genSalt(10);
      passwordHash = await bcrypt.hash(dto.password.trim(), salt);
    }

    const isDefaultPwd = !dto.password || dto.password.trim() === '123456';

    if (existing) {
      return this.prisma.user.update({
        where: { id: existing.id },
        data: {
          name: dto.name,
          role: 'DRIVER',
          phoneNumber: dto.phoneNumber,
          hubId: dto.hubId,
          status: 'ACTIVE',
          ...(passwordHash && { password: passwordHash }),
          mustChangePassword: isDefaultPwd,
        } as any,
      });
    }

    const salt = await bcrypt.genSalt(10);
    const pwd = passwordHash || (await bcrypt.hash('123456', salt));

    return this.prisma.user.create({
      data: {
        email: cleanEmail,
        password: pwd,
        name: dto.name,
        role: 'DRIVER',
        phoneNumber: dto.phoneNumber,
        hubId: dto.hubId,
        status: 'ACTIVE',
        mustChangePassword: isDefaultPwd,
      } as any,
    });
  }

  private computePenaltyTier(
    points: number,
  ): 'GOOD' | 'WARNING' | 'RESTRICTED' | 'SEVERE' {
    if (points >= 12) return 'SEVERE';
    if (points >= 6) return 'RESTRICTED';
    if (points >= 3) return 'WARNING';
    return 'GOOD';
  }

  /**
   * Trả về hồ sơ điểm Sao Quả Tạ, quyền đăng ký Flash Sale và lịch sử vi phạm của Shop.
   */
  async getShopPenaltySummary(shopId: string) {
    const shop = await (this.prisma as any).shop.findUnique({
      where: { id: shopId },
      include: {
        penaltyRecords: {
          orderBy: { createdAt: 'desc' },
          take: 30,
        },
      },
    });
    if (!shop) {
      throw new NotFoundException(`Không tìm thấy gian hàng ${shopId}`);
    }

    const now = new Date();
    const points = shop.penaltyPoints || 0;
    const isFlashSaleBlocked = Boolean(
      (shop.flashSaleBlockedUntil && shop.flashSaleBlockedUntil > now) ||
        points >= 6,
    );

    return {
      shopId: shop.id,
      shopName: shop.name,
      penaltyPoints: points,
      penaltyTier: shop.penaltyTier || this.computePenaltyTier(points),
      lateDispatchCount: shop.lateDispatchCount || 0,
      sellerCancelCount: shop.sellerCancelCount || 0,
      lostDisputeCount: shop.lostDisputeCount || 0,
      flashSaleAllowed: !isFlashSaleBlocked,
      flashSaleBlockedUntil: isFlashSaleBlocked
        ? shop.flashSaleBlockedUntil
        : null,
      lastPenaltyAt: shop.lastPenaltyAt,
      thresholds: {
        warning: 3,
        restrictFlashSale: 6,
        severe: 12,
      },
      records: shop.penaltyRecords || [],
    };
  }

  /**
   * Cộng điểm Sao Quả Tạ cho Shop (có chống đếm trùng theo shopId + orderId + reasonType).
   */
  async recordShopPenalty(
    shopId: string,
    dto: {
      points: number;
      reasonType: string;
      orderId?: string;
      description?: string;
      actor?: string;
    },
  ) {
    const shop = await (this.prisma as any).shop.findUnique({
      where: { id: shopId },
    });
    if (!shop) {
      return { recorded: false, reason: 'SHOP_NOT_FOUND' };
    }

    const points = Math.max(1, Math.min(12, Math.round(Number(dto.points) || 1)));

    if (dto.orderId) {
      const existing = await (this.prisma as any).shopPenaltyRecord.findFirst({
        where: {
          shopId,
          orderId: dto.orderId,
          reasonType: dto.reasonType,
        },
      });
      if (existing) {
        return {
          recorded: false,
          duplicate: true,
          shopId,
          penaltyPoints: shop.penaltyPoints || 0,
          penaltyTier: shop.penaltyTier || 'GOOD',
          flashSaleBlockedUntil: shop.flashSaleBlockedUntil,
        };
      }
    }

    const now = new Date();
    const nextPoints = (shop.penaltyPoints || 0) + points;
    const nextTier = this.computePenaltyTier(nextPoints);

    let nextFlashSaleBlockedUntil: Date | null =
      shop.flashSaleBlockedUntil || null;
    if (nextPoints >= 12) {
      const thirtyDays = now.getTime() + 30 * 24 * 60 * 60 * 1000;
      nextFlashSaleBlockedUntil = new Date(
        Math.max(thirtyDays, nextFlashSaleBlockedUntil?.getTime() || 0),
      );
    } else if (nextPoints >= 6) {
      const fourteenDays = now.getTime() + 14 * 24 * 60 * 60 * 1000;
      nextFlashSaleBlockedUntil = new Date(
        Math.max(fourteenDays, nextFlashSaleBlockedUntil?.getTime() || 0),
      );
    }

    const description =
      dto.description?.trim() ||
      `Vi phạm ${dto.reasonType}${dto.orderId ? ` (Đơn #${dto.orderId})` : ''}`;
    const actor = dto.actor?.trim() || 'Hệ thống SLA ZeroMall';

    await this.prisma.$transaction(async (tx: any) => {
      await tx.shop.update({
        where: { id: shopId },
        data: {
          penaltyPoints: nextPoints,
          penaltyTier: nextTier,
          flashSaleBlockedUntil: nextFlashSaleBlockedUntil,
          lastPenaltyAt: now,
          ...(dto.reasonType === 'SLA_48H_EXPIRED' && {
            lateDispatchCount: { increment: 1 },
          }),
          ...(dto.reasonType === 'SELLER_CANCEL' && {
            sellerCancelCount: { increment: 1 },
          }),
          ...(dto.reasonType === 'DISPUTE_LOST' && {
            lostDisputeCount: { increment: 1 },
          }),
        },
      });

      await tx.shopPenaltyRecord.create({
        data: {
          shopId,
          points,
          reasonType: dto.reasonType,
          orderId: dto.orderId || null,
          description,
          actor,
        },
      });
    });

    await this.createAuditLog(
      actor,
      `Cộng +${points} điểm Sao Quả Tạ cho Shop "${shop.name}" (${dto.reasonType}${dto.orderId ? ` • Đơn #${dto.orderId}` : ''}) → Tổng: ${nextPoints}đ [${nextTier}]`,
      'SHOPS',
      'SHOP_PENALTY',
      shop.id,
      shop.name,
    );

    return {
      recorded: true,
      shopId: shop.id,
      shopName: shop.name,
      pointsAdded: points,
      penaltyPoints: nextPoints,
      penaltyTier: nextTier,
      flashSaleAllowed:
        nextPoints < 6 &&
        !(nextFlashSaleBlockedUntil && nextFlashSaleBlockedUntil > now),
      flashSaleBlockedUntil: nextFlashSaleBlockedUntil,
    };
  }

  /**
   * CSKH / Admin điều chỉnh hoặc gỡ điểm Sao Quả Tạ cho Shop.
   */
  async adjustShopPenalty(
    shopId: string,
    dto: {
      deltaPoints?: number;
      resetAll?: boolean;
      reason?: string;
      actorName?: string;
    },
  ) {
    const shop = await (this.prisma as any).shop.findUnique({
      where: { id: shopId },
    });
    if (!shop) {
      throw new NotFoundException(`Không tìm thấy gian hàng ${shopId}`);
    }

    const currentPoints = shop.penaltyPoints || 0;
    let delta = 0;
    let nextPoints = currentPoints;

    if (dto.resetAll) {
      delta = -currentPoints;
      nextPoints = 0;
    } else {
      delta = Math.round(Number(dto.deltaPoints) || 0);
      if (delta === 0) {
        throw new BadRequestException('Số điểm điều chỉnh phải khác 0.');
      }
      nextPoints = Math.max(0, currentPoints + delta);
    }

    const nextTier = this.computePenaltyTier(nextPoints);
    const now = new Date();
    let nextFlashSaleBlockedUntil: Date | null =
      shop.flashSaleBlockedUntil || null;

    if (nextPoints < 6) {
      nextFlashSaleBlockedUntil = null;
    } else if (nextPoints >= 12) {
      nextFlashSaleBlockedUntil = new Date(
        Math.max(
          now.getTime() + 30 * 24 * 60 * 60 * 1000,
          nextFlashSaleBlockedUntil?.getTime() || 0,
        ),
      );
    } else if (!nextFlashSaleBlockedUntil || nextFlashSaleBlockedUntil <= now) {
      nextFlashSaleBlockedUntil = new Date(
        now.getTime() + 14 * 24 * 60 * 60 * 1000,
      );
    }

    const reasonType =
      delta > 0 ? 'CS_MANUAL_PENALTY' : 'CS_APPEAL_FORGIVE';
    const actor = dto.actorName?.trim() || 'CSKH ZeroMall';
    const reasonText =
      dto.reason?.trim() ||
      (dto.resetAll
        ? 'CSKH/Admin xóa sạch điểm Sao Quả Tạ sau khi xem xét khiếu nại'
        : delta > 0
        ? 'CSKH/Admin cộng điểm phạt bổ sung'
        : 'CSKH/Admin giảm điểm Sao Quả Tạ');

    await this.prisma.$transaction(async (tx: any) => {
      await tx.shop.update({
        where: { id: shopId },
        data: {
          penaltyPoints: nextPoints,
          penaltyTier: nextTier,
          flashSaleBlockedUntil: nextFlashSaleBlockedUntil,
          ...(delta > 0 ? { lastPenaltyAt: now } : {}),
          ...(dto.resetAll
            ? {
                lateDispatchCount: 0,
                sellerCancelCount: 0,
                lostDisputeCount: 0,
              }
            : {}),
        },
      });

      await tx.shopPenaltyRecord.create({
        data: {
          shopId,
          points: dto.resetAll ? -currentPoints : delta,
          reasonType,
          orderId: null,
          description: reasonText,
          actor,
        },
      });
    });

    await this.createAuditLog(
      actor,
      `[CSKH/ADMIN] Điều chỉnh Sao Quả Tạ Shop "${shop.name}" (${delta > 0 ? `+${delta}` : delta}đ → Còn ${nextPoints}đ) — ${reasonText}`,
      'SHOPS',
      'SHOP_PENALTY_ADJUST',
      shop.id,
      shop.name,
    );

    return {
      success: true,
      shopId: shop.id,
      shopName: shop.name,
      penaltyPoints: nextPoints,
      penaltyTier: nextTier,
      flashSaleAllowed: nextPoints < 6,
      flashSaleBlockedUntil: nextFlashSaleBlockedUntil,
    };
  }
}
