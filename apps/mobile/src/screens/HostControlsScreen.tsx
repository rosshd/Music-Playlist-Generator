import React, { useState, useEffect } from 'react';
import { View, Text, Button, StyleSheet, FlatList, Switch } from 'react-native';
import { useRoute } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import type { RootStackParamList } from '../navigation';

type HostControlsRouteProp = RouteProp<RootStackParamList, 'HostControls'>;

interface Proposal {
  id: string;
  trackName: string;
  artistName: string;
  voteCount: number;
  status: string;
}

export const HostControlsScreen: React.FC = () => {
  const route = useRoute<HostControlsRouteProp>();
  const { roomId } = route.params;

  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [isLocked, setIsLocked] = useState(false);
  const [syncMode, setSyncMode] = useState<'live' | 'manual'>('manual');

  useEffect(() => {
    // TODO: Subscribe to room data and proposals
  }, [roomId]);

  const handleApprove = (proposalId: string) => {
    // TODO: Call approve API
  };

  const handleReject = (proposalId: string) => {
    // TODO: Call reject API
  };

  const handleToggleLock = () => {
    // TODO: Call lock/unlock API
    setIsLocked(!isLocked);
  };

  const handlePublish = () => {
    // TODO: Call publish API
  };

  const handleSyncNow = () => {
    // TODO: Call sync API
  };

  return (
    <View style={styles.container}>
      <View style={styles.controlsSection}>
        <Text style={styles.sectionTitle}>Room Controls</Text>
        
        <View style={styles.controlRow}>
          <Text>Lock Room</Text>
          <Switch value={isLocked} onValueChange={handleToggleLock} />
        </View>

        <View style={styles.controlRow}>
          <Text>Sync Mode: {syncMode}</Text>
          <View style={styles.syncButtons}>
            <Button
              title="Manual"
              onPress={() => setSyncMode('manual')}
              color={syncMode === 'manual' ? '#007AFF' : '#999'}
            />
            <Button
              title="Live"
              onPress={() => setSyncMode('live')}
              color={syncMode === 'live' ? '#007AFF' : '#999'}
            />
          </View>
        </View>

        <View style={styles.actionButtons}>
          <Button title="Sync Now" onPress={handleSyncNow} />
          <Button title="Publish Playlist" onPress={handlePublish} />
        </View>
      </View>

      <View style={styles.proposalsSection}>
        <Text style={styles.sectionTitle}>Pending Proposals</Text>
        <FlatList
          data={proposals.filter(p => p.status === 'pending')}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View style={styles.proposalItem}>
              <View style={styles.proposalInfo}>
                <Text style={styles.trackName}>{item.trackName}</Text>
                <Text style={styles.artistName}>{item.artistName}</Text>
                <Text style={styles.voteCount}>Votes: {item.voteCount}</Text>
              </View>
              <View style={styles.proposalActions}>
                <Button title="Approve" onPress={() => handleApprove(item.id)} />
                <Button title="Reject" onPress={() => handleReject(item.id)} color="#FF3B30" />
              </View>
            </View>
          )}
          ListEmptyComponent={<Text style={styles.emptyText}>No pending proposals</Text>}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  controlsSection: {
    marginBottom: 24,
    padding: 16,
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  controlRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  syncButtons: {
    flexDirection: 'row',
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 16,
  },
  proposalsSection: {
    flex: 1,
  },
  proposalItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 12,
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    marginBottom: 8,
  },
  proposalInfo: {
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
  voteCount: {
    fontSize: 12,
    color: '#999',
    marginTop: 4,
  },
  proposalActions: {
    justifyContent: 'space-around',
  },
  emptyText: {
    textAlign: 'center',
    color: '#999',
    marginTop: 20,
  },
});