import { Body, Controller, Get } from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { LoginCredintialDto } from './dto/login.dto.js';

@Controller('auth')
export class AuthController {
  constructor(
    /**identify authService */ private readonly authService: AuthService,
  ) {}

  /**this router for generate api key to use it in send mail and */
  @Get('login')
  async generateToken(@Body() body: LoginCredintialDto) {
    return await this.authService.checkCredintial(
      body.email,
      body.password,
      body.projectName,
    );
  }
}
