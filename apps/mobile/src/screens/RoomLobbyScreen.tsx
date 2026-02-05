import React, { useState, useEffect } from 'react';
import { View, Text, Button, TextInput, StyleSheet, Slider, FlatList } from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation';

type RoomLobbyRouteProp = RouteProp<RootStackParamList, 'RoomLobby'>;
type RoomLobbyNavigationProp = NativeStackNavigationProp<RootStackParamList, 'RoomLobby'>;

interface Member {
  uid: string;
  displayName: string;
  role: string;
  presence: string;
}

export const RoomLobbyScreen: React.FC = () => {
  const route = useRoute<RoomLobbyRouteProp>();
  const navigation = useNavigation<RoomLobbyNavigationProp>();
  const { roomId } = route.params;

  const [roomName, setRoomName] = useState('');
  const [themePrompt, setThemePrompt] = useState('');
  const [yearMin, setYearMin] = useState(1980);
  const [yearMax, setYearMax] = useState(2024);
  const [syncMode, setSyncMode] = useState<'live' | 'manual'>('manual');
  const [members, setMembers] = useState<Member[]>([]);
  const [isHost, setIsHost] = useState(false);

  useEffect(() => {
    // TODO: Subscribe to room data from Firestore
    // TODO: Subscribe to members collection
  }, [roomId]);

  const handleStartParty = () => {
    navigation.navigate('RoomLive', { roomId });
  };

  const handleGenerateSuggestions = () => {
    // TODO: Call AI generation endpoint
  };

  return (
    <View style={styles.container}>
      <Text style={styles.roomId}>Room: {roomId}</Text>

      {isHost && (
        <>
          <View style={styles.section}>
            <Text style={styles.label}>Room Name</Text>
            <TextInput
              style={styles.input}
              value={roomName}
              onChangeText={setRoomName}
              placeholder="Enter room name"
            />
          </View>

          <View style={styles.section}>
            <Text style={styles.label}>Theme Prompt</Text>
            <TextInput
              style={styles.input}
              value={themePrompt}
              onChangeText={setThemePrompt}
              placeholder="e.g., 80s Dance Party"
            />
          </View>

          <View style={styles.section}>
            <Text style={styles.label}>Year Range: {yearMin} - {yearMax}</Text>
            <View style={styles.sliderContainer}>
              <Text>Min: {yearMin}</Text>
              <Slider
                style={styles.slider}
                minimumValue={1950}
                maximumValue={2024}
                step={1}
                value={yearMin}
                onValueChange={setYearMin}
              />
            </View>
            <View style={styles.sliderContainer}>
              <Text>Max: {yearMax}</Text>
              <Slider
                style={styles.slider}
                minimumValue={1950}
                maximumValue={2024}
                step={1}
                value={yearMax}
                onValueChange={setYearMax}
              />
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.label}>Sync Mode</Text>
            <View style={styles.syncModeContainer}>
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

          <View style={styles.section}>
            <Button title="Generate AI Suggestions" onPress={handleGenerateSuggestions} />
          </View>
        </>
      )}

      <View style={styles.section}>
        <Text style={styles.label}>Members ({members.length})</Text>
        <FlatList
          data={members}
          keyExtractor={(item) => item.uid}
          renderItem={({ item }) => (
            <View style={styles.memberItem}>
              <Text>{item.displayName}</Text>
              <Text style={styles.memberRole}>{item.role}</Text>
              <Text style={item.presence === 'online' ? styles.online : styles.offline}>
                {item.presence}
              </Text>
            </View>
          )}
          ListEmptyComponent={<Text style={styles.emptyText}>No members yet</Text>}
        />
      </View>

      <View style={styles.section}>
        <Button title="Start Party" onPress={handleStartParty} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },
  roomId: {
    fontSize: 14,
    color: '#666',
    marginBottom: 20,
  },
  section: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 5,
    padding: 10,
  },
  sliderContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 5,
  },
  slider: {
    flex: 1,
    marginLeft: 10,
  },
  syncModeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  memberItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 10,
    backgroundColor: '#f5f5f5',
    borderRadius: 5,
    marginBottom: 5,
  },
  memberRole: {
    color: '#666',
  },
  online: {
    color: 'green',
  },
  offline: {
    color: 'gray',
  },
  emptyText: {
    textAlign: 'center',
    color: '#999',
    marginTop: 10,
  },
});