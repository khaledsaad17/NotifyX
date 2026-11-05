import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  async getHello() {
    await this.testing;
    return 'Hello World!';
  }

  async testing() {
    setTimeout(() => {
      console.log('this message after waiting 5 second');
    }, 5000);
  }
}
