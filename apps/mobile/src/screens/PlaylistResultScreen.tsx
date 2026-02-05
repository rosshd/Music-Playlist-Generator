import React, { useState, useEffect } from 'react';
import { View, Text, Button, StyleSheet, FlatList, Linking, Share } from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation';

type PlaylistResultRouteProp = RouteProp<RootStackParamList, 'PlaylistResult'>;
type PlaylistResultNavigationProp = NativeStackNavigationProp<RootStackParamList, 'PlaylistResult'>;

interface Track {
  id: string;
  trackName: string;
  artistName: string;
  spotifyTrackId: string;
}

export const PlaylistResultScreen: React.FC = () => {
  const route = useRoute<PlaylistResultRouteProp>();
  const navigation = useNavigation<PlaylistResultNavigationProp>();
  const { roomId } = route.params;

  const [tracks, setTracks] = useState<Track[]>([]);
  const [spotifyPlaylistId, setSpotifyPlaylistId] = useState<string | null>(null);
  const [roomName, setRoomName] = useState('');

  useEffect(() => {
    // TODO: Load approved proposals and room data
  }, [roomId]);

  const handleOpenInSpotify = () => {
    if (spotifyPlaylistId) {
      Linking.openURL(`https://open.spotify.com/playlist/${spotifyPlaylistId}`);
    }
  };

  const handleShare = async () => {
    try {
      await Share.share({
        message: `Check out our playlist "${roomName}" on Party Playlists!`,
        url: spotifyPlaylistId ? `https://open.spotify.com/playlist/${spotifyPlaylistId}` : undefined,
      });
    } catch (error) {
      console.error(error);
    }
  };

  const handleBackToHome = () => {
    navigation.navigate('Home');
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{roomName}</Text>
      <Text style={styles.trackCount}>{tracks.length} tracks</Text>

      {spotifyPlaylistId && (
        <View style={styles.spotifySection}>
          <Button title="Open in Spotify" onPress={handleOpenInSpotify} />
        </View>
      )}

      <View style={styles.tracksSection}>
        <FlatList
          data={tracks}
          keyExtractor={(item) => item.id}
          renderItem={({ item, index }) => (
            <View style={styles.trackItem}>
              <Text style={styles.trackNumber}>{index + 1}</Text>
              <View style={styles.trackInfo}>
                <Text style={styles.trackName}>{item.trackName}</Text>
                <Text style={styles.artistName}>{item.artistName}</Text>
              </View>
            </View>
          )}
        />
      </View>

      <View style={styles.actions}>
        <Button title="Share Playlist" onPress={handleShare} />
        <Button title="Back to Home" onPress={handleBackToHome} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  trackCount: {
    fontSize: 16,
    color: '#666',
    marginBottom: 16,
  },
  spotifySection: {
    marginBottom: 20,
  },
  tracksSection: {
    flex: 1,
    marginBottom: 20,
  },
  trackItem: {
    flexDirection: 'row',
    padding: 12,
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    marginBottom: 8,
  },
  trackNumber: {
    width: 30,
    fontSize: 16,
    fontWeight: 'bold',
    color: '#666',
  },
  trackInfo: {
    flex: 1,
  },
  trackName: {
    fontSize: 16,
    fontWeight: '600',
  },
  artistName: {
    fontSize: 14,
    color: '#666',
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 16,
  },
});