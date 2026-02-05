import { Injectable, Inject, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Firestore } from 'firebase-admin/firestore';
import * as crypto from 'crypto';

interface SpotifyTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

@Injectable()
export class SpotifyService {
  private readonly clientId: string;
  private readonly clientSecret: string;
  private readonly redirectUri: string;

  constructor(
    private readonly configService: ConfigService,
    @Inject('FIRESTORE') private readonly firestore: Firestore,
  ) {
    this.clientId = this.configService.get<string>('SPOTIFY_CLIENT_ID') || '';
    this.clientSecret = this.configService.get<string>('SPOTIFY_CLIENT_SECRET') || '';
    this.redirectUri = this.configService.get<string>('SPOTIFY_REDIRECT_URI') || 'partyplaylists://callback';
  }

  getAuthUrl(uid: string): { authUrl: string; codeVerifier: string } {
    const codeVerifier = this.generateCodeVerifier();
    const codeChallenge = this.generateCodeChallenge(codeVerifier);

    const params = new URLSearchParams({
      client_id: this.clientId,
      response_type: 'code',
      redirect_uri: this.redirectUri,
      code_challenge_method: 'S256',
      code_challenge: codeChallenge,
      state: uid,
      scope: [
        'playlist-modify-public',
        'playlist-modify-private',
        'user-read-private',
        'user-read-email',
      ].join(' '),
    });

    return {
      authUrl: `https://accounts.spotify.com/authorize?${params.toString()}`,
      codeVerifier,
    };
  }

  async handleCallback(uid: string, code: string, codeVerifier: string): Promise<void> {
    const response = await fetch('https://accounts.spotify.com/api/token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        Authorization: `Basic ${Buffer.from(`${this.clientId}:${this.clientSecret}`).toString('base64')}`,
      },
      body: new URLSearchParams({
        grant_type: 'authorization_code',
        code,
        redirect_uri: this.redirectUri,
        code_verifier: codeVerifier,
      }),
    });

    if (!response.ok) {
      throw new UnauthorizedException('Failed to exchange Spotify code');
    }

    const data = await response.json();

    // Store tokens securely
    await this.storeTokens(uid, {
      accessToken: data.access_token,
      refreshToken: data.refresh_token,
      expiresIn: data.expires_in,
    });
  }

  async search(uid: string, query: string, yearMin?: string, yearMax?: string): Promise<unknown> {
    const accessToken = await this.getAccessToken(uid);

    let searchQuery = query;
    if (yearMin && yearMax) {
      searchQuery += ` year:${yearMin}-${yearMax}`;
    }

    const response = await fetch(
      `https://api.spotify.com/v1/search?q=${encodeURIComponent(searchQuery)}&type=track&limit=20`,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      },
    );

    if (!response.ok) {
      throw new UnauthorizedException('Failed to search Spotify');
    }

    return response.json();
  }

  async getTrack(uid: string, trackId: string): Promise<unknown> {
    const accessToken = await this.getAccessToken(uid);

    const response = await fetch(`https://api.spotify.com/v1/tracks/${trackId}`, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    if (!response.ok) {
      throw new UnauthorizedException('Failed to get track');
    }

    return response.json();
  }

  private generateCodeVerifier(): string {
    return crypto.randomBytes(32).toString('base64url');
  }

  private generateCodeChallenge(verifier: string): string {
    return crypto.createHash('sha256').update(verifier).digest('base64url');
  }

  private async storeTokens(uid: string, tokens: SpotifyTokens): Promise<void> {
    // TODO: Encrypt refresh token before storing
    const integrationRef = this.firestore.collection('users').doc(uid).collection('integrations').doc('spotify');

    await integrationRef.set({
      uid,
      spotifyUserId: '', // Will be populated when we fetch profile
      accessToken: tokens.accessToken,
      refreshTokenEncrypted: tokens.refreshToken, // TODO: Encrypt this
      scopes: ['playlist-modify-public', 'playlist-modify-private', 'user-read-private', 'user-read-email'],
      updatedAt: new Date(),
    });

    // Update user's spotifyConnected flag
    await this.firestore.collection('users').doc(uid).update({
      spotifyConnected: true,
    });
  }

  private async getAccessToken(uid: string): Promise<string> {
    const integrationDoc = await this.firestore
      .collection('users')
      .doc(uid)
      .collection('integrations')
      .doc('spotify')
      .get();

    if (!integrationDoc.exists) {
      throw new UnauthorizedException('Spotify not connected');
    }

    const data = integrationDoc.data();
    // TODO: Check if token is expired and refresh if needed
    return data?.accessToken;
  }
}