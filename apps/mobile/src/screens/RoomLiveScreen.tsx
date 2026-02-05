import React, { useState, useEffect } from 'react';
import { View, Text, Button, TextInput, FlatList, TouchableOpacity, StyleSheet } from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation';

type RoomLiveRouteProp = RouteProp<RootStackParamList, 'RoomLive'>;
type RoomLiveNavigationProp = NativeStackNavigationProp<RootStackParamList, 'RoomLive'>;

interface Proposal {
  id: string;
  trackName: string;
  artistName: string;
  voteCount: number;
  status: string;
  proposedByUid: string;
  source: string;
}

interface Event {
  id: string;
  type: string;
  createdAt: Date;
}

export const RoomLiveScreen: React.FC = () => {
  const route = useRoute<RoomLiveRouteProp>();
  const navigation = useNavigation<RoomLiveNavigationProp>();
  const { roomId } = route.params;

  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [events, setEvents] = useState<Event[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isHost, setIsHost] = useState(false);

  useEffect(() => {
    // TODO: Subscribe to proposals from Firestore
    // TODO: Subscribe to events from Firestore
  }, [roomId]);

  const handleVote = (proposalId: string, value: 1 | -1) => {
    // TODO: Call vote API
  };

  const handleAddTrack = () => {
    // TODO: Show search modal, add to proposals
  };

  const handleHostControls = () => {
    navigation.navigate('HostControls', { roomId });
  };

  const renderProposal = ({ item }: { item: Proposal }) => (
    <View style={styles.proposalItem}>
      <View style={styles.trackInfo}>
        <Text style={styles.trackName}>{item.trackName}</Text>
        <Text style={styles.artistName}>{item.artistName}</Text>
        <Text style={styles.source}>{item.source === 'ai' ? '🤖 AI' : '👤 User'}</Text>
      </View>
      <View style={styles.voteSection}>
        <Text style={styles.voteCount}>{item.voteCount}</Text>
        <View style={styles.voteButtons}>
          <TouchableOpacity onPress={() => handleVote(item.id, 1)} style={styles.voteButton}>
            <Text style={styles.voteButtonText}>👍</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => handleVote(item.id, -1)} style={styles.voteButton}>
            <Text style={styles.voteButtonText}>👎</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.searchSection}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search tracks..."
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        <Button title="Add" onPress={handleAddTrack} />
      </View>

      <View style={styles.proposalsSection}>
        <Text style={styles.sectionTitle}>Proposals ({proposals.length})</Text>
        <FlatList
          data={proposals}
          keyExtractor={(item) => item.id}
          renderItem={renderProposal}
          ListEmptyComponent={<Text style={styles.emptyText}>No proposals yet</Text>}
        />
      </View>

      <View style={styles.activitySection}>
        <Text style={styles.sectionTitle}>Activity</Text>
        <FlatList
          data={events.slice(0, 5)}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <Text style={styles.eventText}>{item.type}</Text>
          )}
        />
      </View>

      {isHost && (
        <View style={styles.hostControls}>
          <Button title="Host Controls" onPress={handleHostControls} />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  searchSection: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  searchInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 10,
    marginRight: 8,
  },
  proposalsSection: {
    flex: 1,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  proposalItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 12,
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    marginBottom: 8,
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
  source: {
    fontSize: 12,
    color: '#999',
    marginTop: 4,
  },
  voteSection: {
    alignItems: 'center',
  },
  voteCount: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  voteButtons: {
    flexDirection: 'row',
    marginTop: 4,
  },
  voteButton: {
    padding: 8,
    marginHorizontal: 4,
  },
  voteButtonText: {
    fontSize: 20,
  },
  activitySection: {
    maxHeight: 150,
    marginBottom: 16,
  },
  eventText: {
    fontSize: 12,
    color: '#666',
    paddingVertical: 2,
  },
  hostControls: {
    paddingVertical: 8,
  },
  emptyText: {
    textAlign: 'center',
    color: '#999',
    marginTop: 20,
  },
});