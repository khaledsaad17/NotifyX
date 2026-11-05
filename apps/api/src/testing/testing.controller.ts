import { Controller, Get, Post } from '@nestjs/common';
import { TestingService } from './testing.service.js';

@Controller('testing')
export class TestingController {
  constructor(
    /**identify test service */ private readonly testingSerivce: TestingService,
  ) {}

  @Get()
  test() {
    return this.testingSerivce.test();
  }
}
