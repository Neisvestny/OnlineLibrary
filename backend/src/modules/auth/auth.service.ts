import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { BCRYPT_COST_FACTOR } from '../../common/constants';
import { UsersRepository } from '../../database/repositories/users.repository';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersRepository: UsersRepository,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async register(dto: RegisterDto) {
    const username = dto.username.trim();
    const email = dto.email.trim().toLowerCase();

    const usernameExists = await this.usersRepository.findByUsername(username);

    if (usernameExists) {
      throw new ConflictException('Username already exists');
    }

    const emailExists = await this.usersRepository.findByEmail(email);

    if (emailExists) {
      throw new ConflictException('Email already exists');
    }

    const passwordHash = await bcrypt.hash(dto.password, BCRYPT_COST_FACTOR);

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
    const user = await this.usersRepository.findByUsername(dto.username.trim());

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

    const exists = await this.usersRepository.findByUsername(trimmed);

    return { available: !exists };
  }
}
