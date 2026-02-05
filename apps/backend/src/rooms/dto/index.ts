import { IsString, IsNumber, IsOptional, IsEnum, Min, Max } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export enum RoomStatus {
  LOBBY = 'lobby',
  LIVE = 'live',
  LOCKED = 'locked',
  ARCHIVED = 'archived',
}

export enum SyncMode {
  LIVE = 'live',
  MANUAL = 'manual',
}

export class CreateRoomDto {
  @ApiProperty()
  @IsString()
  name: string;

  @ApiProperty()
  @IsString()
  themePrompt: string;

  @ApiProperty()
  @IsNumber()
  @Min(1900)
  yearMin: number;

  @ApiProperty()
  @IsNumber()
  @Min(1900)
  yearMax: number;

  @ApiProperty({ enum: SyncMode, default: SyncMode.MANUAL })
  @IsEnum(SyncMode)
  @IsOptional()
  syncMode?: SyncMode;
}

export class UpdateRoomDto {
  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  name?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  themePrompt?: string;

  @ApiProperty({ required: false })
  @IsNumber()
  @Min(1900)
  @IsOptional()
  yearMin?: number;

  @ApiProperty({ required: false })
  @IsNumber()
  @Min(1900)
  @IsOptional()
  yearMax?: number;

  @ApiProperty({ enum: SyncMode, required: false })
  @IsEnum(SyncMode)
  @IsOptional()
  syncMode?: SyncMode;
}

export class JoinRoomDto {
  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  inviteCode?: string;
}

export enum ProposalSource {
  USER = 'user',
  AI = 'ai',
}

export enum ProposalStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  REJECTED = 'rejected',
  QUEUED = 'queued',
}

export class CreateProposalDto {
  @ApiProperty()
  @IsString()
  spotifyTrackId: string;

  @ApiProperty()
  @IsString()
  trackName: string;

  @ApiProperty()
  @IsString()
  artistName: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  albumName?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  imageUrl?: string;

  @ApiProperty({ required: false })
  @IsNumber()
  @IsOptional()
  releaseYear?: number;

  @ApiProperty({ enum: ProposalSource, default: ProposalSource.USER })
  @IsEnum(ProposalSource)
  @IsOptional()
  source?: ProposalSource;
}

export class VoteDto {
  @ApiProperty({ description: '1 for upvote, -1 for downvote' })
  @IsNumber()
  value: 1 | -1;
}
