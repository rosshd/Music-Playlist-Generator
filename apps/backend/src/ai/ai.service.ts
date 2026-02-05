import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Firestore } from 'firebase-admin/firestore';
import { OpenAI } from 'openai';
import type { Proposal, Room } from '@party-playlists/shared';

interface AIGeneratedTrack {
  trackName: string;
  artistName: string;
  reason: string;
}

@Injectable()
export class AiService {
  private openai: OpenAI;

  constructor(
    private readonly configService: ConfigService,
    @Inject('FIRESTORE') private readonly firestore: Firestore,
  ) {
    this.openai = new OpenAI({
      apiKey: this.configService.get<string>('OPENAI_API_KEY'),
    });
  }

  async generateSuggestions(roomId: string, uid: string): Promise<Proposal[]> {
    // Get room details
    const roomDoc = await this.firestore.collection('rooms').doc(roomId).get();
    if (!roomDoc.exists) {
      throw new NotFoundException('Room not found');
    }

    const room = roomDoc.data() as Room;

    // Generate suggestions with OpenAI
    const prompt = `Given the theme "${room.themePrompt}" and a year range of ${room.yearMin}-${room.yearMax}, suggest 5 songs that would fit this playlist perfectly.

For each song, provide:
- Track name
- Artist name  
- Brief reason why it fits (max 100 chars)

Return ONLY a JSON array in this format:
[
  {
    "trackName": "Song Name",
    "artistName": "Artist Name",
    "reason": "Brief explanation"
  }
]`;

    const completion = await this.openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: 'You are a music curator AI. Return valid JSON only.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      response_format: { type: 'json_object' },
      temperature: 0.7,
    });

    const content = completion.choices[0].message.content;
    if (!content) {
      throw new Error('No content from OpenAI');
    }

    const parsed = JSON.parse(content);
    const tracks: AIGeneratedTrack[] = parsed.suggestions || parsed;

    // Create proposals for each suggestion
    const proposals: Proposal[] = [];
    const batch = this.firestore.batch();

    for (const track of tracks) {
      const proposalRef = this.firestore
        .collection('rooms')
        .doc(roomId)
        .collection('proposals')
        .doc();

      const proposal: Proposal = {
        id: proposalRef.id,
        roomId,
        spotifyTrackId: '', // Would need to search Spotify to get actual ID
        trackName: track.trackName,
        artistName: track.artistName,
        proposedByUid: 'system', // AI-generated
        source: 'ai',
        status: 'pending',
        voteCount: 0,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      batch.set(proposalRef, proposal);
      proposals.push(proposal);
    }

    await batch.commit();

    // Create event
    const eventRef = this.firestore
      .collection('rooms')
      .doc(roomId)
      .collection('events')
      .doc();

    await eventRef.set({
      id: eventRef.id,
      type: 'ai_generate',
      uid,
      payload: { count: proposals.length },
      createdAt: new Date(),
    });

    return proposals;
  }
}