import { PrismaService } from '@app/database/prisma.service.js';
import { ConflictException, Injectable } from '@nestjs/common';
import { createHash, randomBytes, randomUUID } from 'crypto';

@Injectable()
export class AuthService {
  constructor(
    /**identify prisma database */ private readonly prisma: PrismaService,
  ) {}

  //first make verification to be sure that credintial true
  async checkCredintial(email: string, password: string, projectName: string) {
    //first check if email exist or not
    const isEmailExist = await this.prisma.users.findUnique({
      where: { email },
    });
    // then check if the same password or not
    if (!isEmailExist || isEmailExist.password !== password) {
      throw new ConflictException('email or password are not valid');
    }
    //then call function generate token
    return await this.generateApiKey(projectName);
  }

  //this function for generate api-key
  async generateApiKey(projectName: string) {
    const apiKey = randomBytes(32).toString('hex');
    console.log(apiKey);

    const projectId = randomUUID();
    const keyHash = createHash('sha256').update(apiKey).digest('hex');
    await this.prisma.project.create({
      data: {
        id: projectId,
        name: projectName,
        isActive: true,
      },
    });
    await this.prisma.apiKey.create({
      data: {
        projectId,
        keyPrefix: apiKey.slice(0, 11),
        keyHash,
      },
    });
    return {
      message: `project <${projectName}> and apiKey created successfully...`,
      api_key: apiKey,
    };
  }
}
