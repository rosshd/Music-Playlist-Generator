import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { AuthScreen } from './screens/AuthScreen';
import { HomeScreen } from './screens/HomeScreen';
import { RoomLobbyScreen } from './screens/RoomLobbyScreen';
import { RoomLiveScreen } from './screens/RoomLiveScreen';
import { HostControlsScreen } from './screens/HostControlsScreen';
import { PlaylistResultScreen } from './screens/PlaylistResultScreen';

export type RootStackParamList = {
  Auth: undefined;
  Home: undefined;
  RoomLobby: { roomId: string };
  RoomLive: { roomId: string };
  HostControls: { roomId: string };
  PlaylistResult: { roomId: string };
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export const Navigation: React.FC = () => {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Auth">
        <Stack.Screen name="Auth" component={AuthScreen} options={{ headerShown: false }} />
        <Stack.Screen name="Home" component={HomeScreen} options={{ title: 'Party Playlists' }} />
        <Stack.Screen name="RoomLobby" component={RoomLobbyScreen} options={{ title: 'Room Lobby' }} />
        <Stack.Screen name="RoomLive" component={RoomLiveScreen} options={{ title: 'Room' }} />
        <Stack.Screen name="HostControls" component={HostControlsScreen} options={{ title: 'Host Controls' }} />
        <Stack.Screen name="PlaylistResult" component={PlaylistResultScreen} options={{ title: 'Playlist' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
};