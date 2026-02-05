import { Controller, Get, Post, Query, UseGuards, Request, Body } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { SpotifyService } from './spotify.service';

@ApiTags('spotify')
@Controller('spotify')
export class SpotifyController {
  constructor(private readonly spotifyService: SpotifyService) {}

  @Get('auth-url')
  @UseGuards(AuthGuard('firebase'))
  @ApiBearerAuth()
  getAuthUrl(@Request() req) {
    return this.spotifyService.getAuthUrl(req.user.uid);
  }

  @Post('callback')
  @UseGuards(AuthGuard('firebase'))
  @ApiBearerAuth()
  handleCallback(@Request() req, @Body() body: { code: string; codeVerifier: string }) {
    return this.spotifyService.handleCallback(req.user.uid, body.code, body.codeVerifier);
  }

  @Get('search')
  @UseGuards(AuthGuard('firebase'))
  @ApiBearerAuth()
  search(
    @Request() req,
    @Query('query') query: string,
    @Query('yearMin') yearMin?: string,
    @Query('yearMax') yearMax?: string,
  ) {
    return this.spotifyService.search(req.user.uid, query, yearMin, yearMax);
  }

  @Get('tracks/:id')
  @UseGuards(AuthGuard('firebase'))
  @ApiBearerAuth()
  getTrack(@Request() req, @Query('id') id: string) {
    return this.spotifyService.getTrack(req.user.uid, id);
  }
}