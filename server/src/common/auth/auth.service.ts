import { Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';
import { User, UserRole, UserStatus } from './user.entity';
import { RegisterUserDto } from './dto/register-user.dto';
import { InviteMemberDto } from './dto/invite-member.dto';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
    private readonly jwtService: JwtService,
  ) {}

  async register(tenantId: string, dto: RegisterUserDto): Promise<User> {
    const existing = await this.userRepo.findOne({ where: { email: dto.email } });
    if (existing) {
      throw new UnauthorizedException('Email already registered');
    }
    const passwordHash = await bcrypt.hash(dto.password, 10);
    const user = this.userRepo.create({
      id: uuidv4(),
      email: dto.email,
      passwordHash,
      role: UserRole.TENANT_ADMIN,
      tenantId,
      status: UserStatus.ACTIVE,
    });
    return this.userRepo.save(user);
  }

  async login(email: string, password: string): Promise<{ accessToken: string }> {
    const user = await this.userRepo.findOne({ where: { email } });
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }
    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }
    if (user.status === UserStatus.DISABLED) {
      throw new UnauthorizedException('Account is disabled');
    }
    const payload = { sub: user.id, email: user.email, role: user.role, tenantId: user.tenantId };
    const accessToken = this.jwtService.sign(payload);
    return { accessToken };
  }

  async validateToken(payload: { sub: string; email: string; role: UserRole; tenantId: string }): Promise<User | null> {
    return this.userRepo.findOne({ where: { id: payload.sub } });
  }

  async inviteMember(tenantId: string, dto: InviteMemberDto): Promise<User> {
    const existing = await this.userRepo.findOne({ where: { email: dto.email } });
    if (existing) {
      throw new UnauthorizedException('Email already registered');
    }
    const user = this.userRepo.create({
      id: uuidv4(),
      email: dto.email,
      passwordHash: '',
      role: dto.role || UserRole.MEMBER,
      tenantId,
      status: UserStatus.INVITED,
    });
    return this.userRepo.save(user);
  }

  async assignRole(tenantId: string, userId: string, role: UserRole): Promise<User> {
    const user = await this.userRepo.findOne({ where: { id: userId, tenantId } });
    if (!user) {
      throw new UnauthorizedException('User not found');
    }
    user.role = role;
    return this.userRepo.save(user);
  }
}
