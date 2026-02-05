import React, { useState } from 'react';
import { View, Text, Button, TextInput, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation';

type HomeScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'Home'>;

interface Room {
  id: string;
  name: string;
  hostUid: string;
  status: string;
}

export const HomeScreen: React.FC = () => {
  const navigation = useNavigation<HomeScreenNavigationProp>();
  const [inviteCode, setInviteCode] = useState('');
  const [rooms, setRooms] = useState<Room[]>([]);

  const handleCreateRoom = () => {
    // TODO: Call backend API to create room
    const newRoomId = 'room-' + Date.now();
    navigation.navigate('RoomLobby', { roomId: newRoomId });
  };

  const handleJoinRoom = () => {
    if (inviteCode) {
      navigation.navigate('RoomLobby', { roomId: inviteCode });
    }
  };

  const handleRoomPress = (roomId: string) => {
    navigation.navigate('RoomLive', { roomId });
  };

  return (
    <View style={styles.container}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Create New Room</Text>
        <Button title="Create Room" onPress={handleCreateRoom} />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Join Room</Text>
        <TextInput
          style={styles.input}
          placeholder="Enter invite code"
          value={inviteCode}
          onChangeText={setInviteCode}
        />
        <Button title="Join" onPress={handleJoinRoom} />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>My Rooms</Text>
        <FlatList
          data={rooms}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.roomItem}
              onPress={() => handleRoomPress(item.id)}
            >
              <Text style={styles.roomName}>{item.name}</Text>
              <Text style={styles.roomStatus}>{item.status}</Text>
            </TouchableOpacity>
          )}
          ListEmptyComponent={<Text style={styles.emptyText}>No rooms yet</Text>}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },
  section: {
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 5,
    padding: 10,
    marginBottom: 10,
  },
  roomItem: {
    padding: 15,
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    marginBottom: 10,
  },
  roomName: {
    fontSize: 16,
    fontWeight: '600',
  },
  roomStatus: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  emptyText: {
    textAlign: 'center',
    color: '#999',
    marginTop: 20,
  },
});