import { PrismaService } from '@app/database/prisma.service.js';
import { Injectable } from '@nestjs/common';
import { createHash, randomBytes, randomUUID } from 'crypto';

@Injectable()
export class TestingService {
  constructor(
    /**identify prisma service */ private readonly prisma: PrismaService,
  ) {}

  async test() {
    const apiKey = randomBytes(32).toString('hex');
    console.log(apiKey);

    const projectId = randomUUID();
    const keyHash = createHash('sha256').update(apiKey).digest('hex');
    const insertProject = await this.prisma.project.create({
      data: {
        id: projectId,
        name: 'NotifyX Demo',
        isActive: true,
      },
    });
    const insertApiKey = await this.prisma.apiKey.create({
      data: {
        projectId,
        keyPrefix: apiKey.slice(0, 11),
        keyHash,
      },
    });
    return { message: 'project and apiKey created successfully...' };
  }
}
