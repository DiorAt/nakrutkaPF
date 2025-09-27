import { Module } from '@nestjs/common';
import { SessionService } from './session.service';
import { SessionController } from './session.controller';
import { BrowserModule } from '../browser/browser.module';
import { QueueModule } from '../queue/queue.module';

@Module({
  imports: [BrowserModule, QueueModule],
  providers: [SessionService],
  controllers: [SessionController],
  exports: [SessionService],
})
export class SessionModule {}
