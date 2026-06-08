import {
  ConflictException,
  Injectable,
  OnModuleInit,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { Repository, IsNull } from 'typeorm';
import { User } from '../../database/entities/user.entity';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

const DEMO_USERNAME = 'bookworm42';
const DEMO_PASSWORD = 'password';
const DEMO_EMAIL = 'bookworm42@library.local';

@Injectable()
export class AuthService implements OnModuleInit {
  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async onModuleInit() {
    await this.backfillMissingEmails();
    await this.seedDemoUser();
  }

  async register(dto: RegisterDto) {
    const username = dto.username.trim();
    const email = dto.email.trim().toLowerCase();

    const usernameExists = await this.usersRepository.findOne({
      where: { username },
    });

    if (usernameExists) {
      throw new ConflictException('Username already exists');
    }

    const emailExists = await this.usersRepository.findOne({
      where: { email },
    });

    if (emailExists) {
      throw new ConflictException('Email already exists');
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);

    const user = this.usersRepository.create({
      username,
      email,
      passwordHash,
    });

    await this.usersRepository.save(user);

    return {
      id: user.id,
      username: user.username,
      email: user.email,
    };
  }

  async login(dto: LoginDto) {
    const user = await this.usersRepository.findOne({
      where: { username: dto.username.trim() },
    });

    if (!user) {
      throw new UnauthorizedException('Invalid username or password');
    }

    const valid = await bcrypt.compare(dto.password, user.passwordHash);

    if (!valid) {
      throw new UnauthorizedException('Invalid username or password');
    }

    const accessToken = await this.jwtService.signAsync(
      {
        sub: user.id,
        username: user.username,
      },
      {
        expiresIn: this.configService.get<string>('jwt.expiresIn'),
      },
    );

    return {
      accessToken,
      user: {
        id: user.id,
        username: user.username,
        email: user.email ?? `${user.username}@library.local`,
        avatarUrl: user.avatarUrl ?? null,
      },
    };
  }

  async checkUsername(username: string) {
    const trimmed = username?.trim() ?? '';

    if (trimmed.length < 3) {
      return { available: false };
    }

    const exists = await this.usersRepository.findOne({
      where: { username: trimmed },
    });

    return { available: !exists };
  }

  private async backfillMissingEmails() {
    const usersWithoutEmail = await this.usersRepository.find({
      where: { email: IsNull() },
    });

    for (const user of usersWithoutEmail) {
      user.email = `${user.username}@library.local`;
      await this.usersRepository.save(user);
    }
  }

  private async seedDemoUser() {
    const existing = await this.usersRepository.findOne({
      where: { username: DEMO_USERNAME },
    });

    if (existing) {
      if (!existing.email) {
        existing.email = DEMO_EMAIL;
        await this.usersRepository.save(existing);
      }
      return;
    }

    const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);

    await this.usersRepository.save(
      this.usersRepository.create({
        username: DEMO_USERNAME,
        email: DEMO_EMAIL,
        passwordHash,
      }),
    );
  }
}
