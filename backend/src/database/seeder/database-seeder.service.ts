import { Injectable, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { InjectPinoLogger, PinoLogger } from 'nestjs-pino';
import { BCRYPT_COST_FACTOR } from '../../common/constants';
import { UsersRepository } from '../repositories/users.repository';

const DEMO_USERNAME = 'bookworm42';
const DEMO_PASSWORD = 'password';
const DEMO_EMAIL = 'bookworm42@library.local';

@Injectable()
export class DatabaseSeederService implements OnModuleInit {
  constructor(
    private readonly usersRepository: UsersRepository,
    private readonly configService: ConfigService,
    @InjectPinoLogger(DatabaseSeederService.name)
    private readonly logger: PinoLogger,
  ) {}

  async onModuleInit() {
    await this.backfillMissingEmails();

    const seedDemoUser = this.configService.get<boolean>('seedDemoUser');
    if (seedDemoUser) {
      await this.seedDemoUser();
    }
  }

  private async backfillMissingEmails() {
    const usersWithoutEmail = await this.usersRepository.findMissingEmail();

    for (const user of usersWithoutEmail) {
      user.email = `${user.username}@library.local`;
      await this.usersRepository.save(user);
    }

    if (usersWithoutEmail.length > 0) {
      this.logger.info(
        `Backfilled email for ${usersWithoutEmail.length} user(s)`,
      );
    }
  }

  private async seedDemoUser() {
    const existing = await this.usersRepository.findByUsername(DEMO_USERNAME);

    if (existing) {
      if (!existing.email) {
        existing.email = DEMO_EMAIL;
        await this.usersRepository.save(existing);
      }
      return;
    }

    const passwordHash = await bcrypt.hash(DEMO_PASSWORD, BCRYPT_COST_FACTOR);

    await this.usersRepository.save(
      this.usersRepository.create({
        username: DEMO_USERNAME,
        email: DEMO_EMAIL,
        passwordHash,
      }),
    );

    this.logger.info(`Seeded demo user "${DEMO_USERNAME}"`);
  }
}
