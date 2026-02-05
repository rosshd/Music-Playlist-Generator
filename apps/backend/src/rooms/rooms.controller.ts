import { Controller, Post, Get, Patch, Delete, Body, Param, UseGuards, Request } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { RoomsService } from './rooms.service';
import { CreateRoomDto, UpdateRoomDto, JoinRoomDto, CreateProposalDto, VoteDto } from './dto';

@ApiTags('rooms')
@Controller('rooms')
export class RoomsController {
  constructor(private readonly roomsService: RoomsService) {}

  @Post()
  @UseGuards(AuthGuard('firebase'))
  @ApiBearerAuth()
  create(@Body() createRoomDto: CreateRoomDto, @Request() req) {
    return this.roomsService.create(createRoomDto, req.user.uid);
  }

  @Get(':roomId')
  @UseGuards(AuthGuard('firebase'))
  @ApiBearerAuth()
  findOne(@Param('roomId') roomId: string) {
    return this.roomsService.findOne(roomId);
  }

  @Post(':roomId/join')
  @UseGuards(AuthGuard('firebase'))
  @ApiBearerAuth()
  join(@Param('roomId') roomId: string, @Body() joinRoomDto: JoinRoomDto, @Request() req) {
    return this.roomsService.join(roomId, req.user.uid, joinRoomDto);
  }

  @Post(':roomId/leave')
  @UseGuards(AuthGuard('firebase'))
  @ApiBearerAuth()
  leave(@Param('roomId') roomId: string, @Request() req) {
    return this.roomsService.leave(roomId, req.user.uid);
  }

  @Patch(':roomId')
  @UseGuards(AuthGuard('firebase'))
  @ApiBearerAuth()
  update(@Param('roomId') roomId: string, @Body() updateRoomDto: UpdateRoomDto, @Request() req) {
    return this.roomsService.update(roomId, updateRoomDto, req.user.uid);
  }

  @Post(':roomId/lock')
  @UseGuards(AuthGuard('firebase'))
  @ApiBearerAuth()
  lock(@Param('roomId') roomId: string, @Request() req) {
    return this.roomsService.lock(roomId, req.user.uid);
  }

  @Post(':roomId/unlock')
  @UseGuards(AuthGuard('firebase'))
  @ApiBearerAuth()
  unlock(@Param('roomId') roomId: string, @Request() req) {
    return this.roomsService.unlock(roomId, req.user.uid);
  }

  @Post(':roomId/proposals')
  @UseGuards(AuthGuard('firebase'))
  @ApiBearerAuth()
  createProposal(@Param('roomId') roomId: string, @Body() createProposalDto: CreateProposalDto, @Request() req) {
    return this.roomsService.createProposal(roomId, createProposalDto, req.user.uid);
  }

  @Delete(':roomId/proposals/:proposalId')
  @UseGuards(AuthGuard('firebase'))
  @ApiBearerAuth()
  deleteProposal(@Param('roomId') roomId: string, @Param('proposalId') proposalId: string, @Request() req) {
    return this.roomsService.deleteProposal(roomId, proposalId, req.user.uid);
  }

  @Post(':roomId/proposals/:proposalId/vote')
  @UseGuards(AuthGuard('firebase'))
  @ApiBearerAuth()
  vote(@Param('roomId') roomId: string, @Param('proposalId') proposalId: string, @Body() voteDto: VoteDto, @Request() req) {
    return this.roomsService.vote(roomId, proposalId, voteDto, req.user.uid);
  }

  @Post(':roomId/proposals/:proposalId/approve')
  @UseGuards(AuthGuard('firebase'))
  @ApiBearerAuth()
  approveProposal(@Param('roomId') roomId: string, @Param('proposalId') proposalId: string, @Request() req) {
    return this.roomsService.approveProposal(roomId, proposalId, req.user.uid);
  }

  @Post(':roomId/proposals/:proposalId/reject')
  @UseGuards(AuthGuard('firebase'))
  @ApiBearerAuth()
  rejectProposal(@Param('roomId') roomId: string, @Param('proposalId') proposalId: string, @Request() req) {
    return this.roomsService.rejectProposal(roomId, proposalId, req.user.uid);
  }

  @Post(':roomId/publish')
  @UseGuards(AuthGuard('firebase'))
  @ApiBearerAuth()
  publish(@Param('roomId') roomId: string, @Request() req) {
    return this.roomsService.publish(roomId, req.user.uid);
  }
}