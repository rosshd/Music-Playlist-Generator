import { Injectable, NotFoundException, ForbiddenException, Inject } from '@nestjs/common';
import { Firestore } from 'firebase-admin/firestore';
import { CreateRoomDto, UpdateRoomDto, JoinRoomDto, CreateProposalDto, VoteDto, RoomStatus, ProposalStatus, ProposalSource } from './dto';
import type { Room, RoomMember, Proposal, Vote, RoomEvent } from '@party-playlists/shared';

@Injectable()
export class RoomsService {
  constructor(@Inject('FIRESTORE') private readonly firestore: Firestore) {}

  async create(createRoomDto: CreateRoomDto, hostUid: string): Promise<Room> {
    const roomRef = this.firestore.collection('rooms').doc();
    const now = new Date();
    
    const room: Room = {
      id: roomRef.id,
      name: createRoomDto.name,
      hostUid: hostUid,
      status: RoomStatus.LOBBY,
      themePrompt: createRoomDto.themePrompt,
      yearMin: createRoomDto.yearMin,
      yearMax: createRoomDto.yearMax,
      syncMode: createRoomDto.syncMode || 'manual',
      createdAt: now,
      updatedAt: now,
    };

    await roomRef.set(room);

    // Add host as first member
    await this.addMember(roomRef.id, hostUid, 'host');
    
    // Create event
    await this.createEvent(roomRef.id, 'join', hostUid, { role: 'host' });

    return room;
  }

  async findOne(roomId: string): Promise<Room> {
    const roomDoc = await this.firestore.collection('rooms').doc(roomId).get();
    
    if (!roomDoc.exists) {
      throw new NotFoundException('Room not found');
    }

    return { id: roomDoc.id, ...roomDoc.data() } as Room;
  }

  async join(roomId: string, uid: string, joinRoomDto: JoinRoomDto): Promise<void> {
    const room = await this.findOne(roomId);
    
    if (room.status === RoomStatus.LOCKED) {
      throw new ForbiddenException('Room is locked');
    }

    await this.addMember(roomId, uid, 'guest');
    await this.createEvent(roomId, 'join', uid, {});
  }

  async leave(roomId: string, uid: string): Promise<void> {
    const room = await this.findOne(roomId);
    
    if (room.hostUid === uid) {
      throw new ForbiddenException('Host cannot leave room');
    }

    await this.firestore
      .collection('rooms')
      .doc(roomId)
      .collection('members')
      .doc(uid)
      .delete();

    await this.createEvent(roomId, 'leave', uid, {});
  }

  async update(roomId: string, updateRoomDto: UpdateRoomDto, uid: string): Promise<Room> {
    const room = await this.findOne(roomId);
    
    if (room.hostUid !== uid) {
      throw new ForbiddenException('Only host can update room');
    }

    const updateData: Partial<Room> = {
      ...updateRoomDto,
      updatedAt: new Date(),
    };

    await this.firestore.collection('rooms').doc(roomId).update(updateData);
    
    await this.createEvent(roomId, 'update', uid, { changes: Object.keys(updateRoomDto) });

    return this.findOne(roomId);
  }

  async lock(roomId: string, uid: string): Promise<void> {
    const room = await this.findOne(roomId);
    
    if (room.hostUid !== uid) {
      throw new ForbiddenException('Only host can lock room');
    }

    await this.firestore.collection('rooms').doc(roomId).update({
      status: RoomStatus.LOCKED,
      updatedAt: new Date(),
    });

    await this.createEvent(roomId, 'lock', uid, {});
  }

  async unlock(roomId: string, uid: string): Promise<void> {
    const room = await this.findOne(roomId);
    
    if (room.hostUid !== uid) {
      throw new ForbiddenException('Only host can unlock room');
    }

    await this.firestore.collection('rooms').doc(roomId).update({
      status: RoomStatus.LIVE,
      updatedAt: new Date(),
    });

    await this.createEvent(roomId, 'unlock', uid, {});
  }

  async createProposal(roomId: string, dto: CreateProposalDto, uid: string): Promise<Proposal> {
    const room = await this.findOne(roomId);
    
    if (room.status === RoomStatus.LOCKED && room.hostUid !== uid) {
      throw new ForbiddenException('Room is locked');
    }

    const proposalRef = this.firestore
      .collection('rooms')
      .doc(roomId)
      .collection('proposals')
      .doc();

    const proposal: Proposal = {
      id: proposalRef.id,
      roomId,
      spotifyTrackId: dto.spotifyTrackId,
      trackName: dto.trackName,
      artistName: dto.artistName,
      albumName: dto.albumName,
      imageUrl: dto.imageUrl,
      releaseYear: dto.releaseYear,
      proposedByUid: uid,
      source: dto.source || ProposalSource.USER,
      status: ProposalStatus.PENDING,
      voteCount: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    await proposalRef.set(proposal);
    
    await this.createEvent(roomId, 'propose', uid, { 
      proposalId: proposalRef.id,
      trackName: dto.trackName 
    });

    return proposal;
  }

  async deleteProposal(roomId: string, proposalId: string, uid: string): Promise<void> {
    const proposalDoc = await this.firestore
      .collection('rooms')
      .doc(roomId)
      .collection('proposals')
      .doc(proposalId)
      .get();

    if (!proposalDoc.exists) {
      throw new NotFoundException('Proposal not found');
    }

    const proposal = proposalDoc.data() as Proposal;
    const room = await this.findOne(roomId);

    if (proposal.proposedByUid !== uid && room.hostUid !== uid) {
      throw new ForbiddenException('Only proposer or host can delete');
    }

    await proposalDoc.ref.delete();
  }

  async vote(roomId: string, proposalId: string, dto: VoteDto, uid: string): Promise<void> {
    const room = await this.findOne(roomId);
    
    if (room.status === RoomStatus.LOCKED && room.hostUid !== uid) {
      throw new ForbiddenException('Room is locked');
    }

    const voteId = `${proposalId}_${uid}`;
    const voteRef = this.firestore
      .collection('rooms')
      .doc(roomId)
      .collection('votes')
      .doc(voteId);

    const existingVote = await voteRef.get();

    if (existingVote.exists) {
      const currentValue = (existingVote.data() as Vote).value;
      if (currentValue === dto.value) {
        // Remove vote if clicking same button
        await voteRef.delete();
      } else {
        // Update vote
        await voteRef.update({ value: dto.value });
      }
    } else {
      const vote: Vote = {
        id: voteId,
        proposalId,
        uid,
        value: dto.value,
        createdAt: new Date(),
      };
      await voteRef.set(vote);
    }

    await this.createEvent(roomId, 'vote', uid, { proposalId, value: dto.value });
  }

  async approveProposal(roomId: string, proposalId: string, uid: string): Promise<void> {
    const room = await this.findOne(roomId);
    
    if (room.hostUid !== uid) {
      throw new ForbiddenException('Only host can approve proposals');
    }

    await this.firestore
      .collection('rooms')
      .doc(roomId)
      .collection('proposals')
      .doc(proposalId)
      .update({
        status: ProposalStatus.APPROVED,
        updatedAt: new Date(),
      });

    await this.createEvent(roomId, 'approve', uid, { proposalId });
  }

  async rejectProposal(roomId: string, proposalId: string, uid: string): Promise<void> {
    const room = await this.findOne(roomId);
    
    if (room.hostUid !== uid) {
      throw new ForbiddenException('Only host can reject proposals');
    }

    await this.firestore
      .collection('rooms')
      .doc(roomId)
      .collection('proposals')
      .doc(proposalId)
      .update({
        status: ProposalStatus.REJECTED,
        updatedAt: new Date(),
      });

    await this.createEvent(roomId, 'reject', uid, { proposalId });
  }

  async publish(roomId: string, uid: string): Promise<void> {
    const room = await this.findOne(roomId);
    
    if (room.hostUid !== uid) {
      throw new ForbiddenException('Only host can publish');
    }

    await this.firestore.collection('rooms').doc(roomId).update({
      status: RoomStatus.LOCKED,
      updatedAt: new Date(),
    });

    await this.createEvent(roomId, 'publish', uid, {});
  }

  private async addMember(roomId: string, uid: string, role: 'host' | 'guest'): Promise<void> {
    const memberRef = this.firestore
      .collection('rooms')
      .doc(roomId)
      .collection('members')
      .doc(uid);

    const member: RoomMember = {
      uid,
      displayName: '', // Will be populated from user profile
      role,
      spotifyConnected: false,
      joinedAt: new Date(),
      lastActiveAt: new Date(),
      presence: 'online',
    };

    await memberRef.set(member, { merge: true });
  }

  private async createEvent(
    roomId: string, 
    type: string, 
    uid: string | undefined, 
    payload: Record<string, unknown>
  ): Promise<void> {
    const eventRef = this.firestore
      .collection('rooms')
      .doc(roomId)
      .collection('events')
      .doc();

    const event: RoomEvent = {
      id: eventRef.id,
      type,
      uid,
      payload,
      createdAt: new Date(),
    };

    await eventRef.set(event);
  }
}