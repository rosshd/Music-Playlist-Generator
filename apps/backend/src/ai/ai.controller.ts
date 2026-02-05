import { Controller, Post, Param, UseGuards, Request } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { AiService } from './ai.service';

@ApiTags('ai')
@Controller('rooms/:roomId/ai')
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Post('generate')
  @UseGuards(AuthGuard('firebase'))
  @ApiBearerAuth()
  generate(@Param('roomId') roomId: string, @Request() req) {
    return this.aiService.generateSuggestions(roomId, req.user.uid);
  }
}