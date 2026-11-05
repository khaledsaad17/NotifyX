import { PrismaService } from '@app/database/prisma.service.js';
import { Injectable } from '@nestjs/common';
import { createHash } from 'crypto';
import { projectContext } from './project-context.interface.js';

@Injectable()
export class ApiKeyService {
  constructor(
    /**identify prisma service */ private readonly prisma: PrismaService,
  ) {}

  async validateApiKey(rawKey: string): Promise<projectContext | null> {
    const keyHash = createHash('sha256').update(rawKey).digest('hex');

    const apiKey = await this.prisma.apiKey.findUnique({
      where: { keyHash },
      include: { project: true },
    });
    if (!apiKey) {
      return null;
    }
    if (apiKey.revokedAt !== null) {
      return null;
    }
    if (!apiKey.project.isActive) {
      return null;
    }

    return {
      id: apiKey.project.id,
      name: apiKey.project.name,
    };
  }
}
