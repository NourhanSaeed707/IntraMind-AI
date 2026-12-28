import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { IsBoolean, IsOptional, IsString, IsUUID, MinLength } from 'class-validator';
import { CurrentUser } from '../common/current-user';
import { ChatService } from './chat.service';
class AskDto { @IsString() @MinLength(2) question!: string; @IsOptional() @IsUUID() conversationId?: string; @IsOptional() @IsBoolean() useWebSearch?: boolean; }
@Controller('chat') export class ChatController {
 constructor(private chat: ChatService) {}
 @Post() ask(@Body() dto: AskDto, @CurrentUser() user: any) { return this.chat.ask(dto,user); }
 @Get('history') history(@CurrentUser() user: any) { return this.chat.history(user); }
}
