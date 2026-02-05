import React from 'react';
import { View, Text, Button, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation';

type AuthScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'Auth'>;

export const AuthScreen: React.FC = () => {
  const navigation = useNavigation<AuthScreenNavigationProp>();

  const handleSignIn = () => {
    // TODO: Implement Firebase Auth sign-in
    navigation.navigate('Home');
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Party Playlists</Text>
      <Text style={styles.subtitle}>Collaborative playlist creation</Text>
      <View style={styles.buttonContainer}>
        <Button title="Sign in with Google" onPress={handleSignIn} />
      </View>
      <View style={styles.buttonContainer}>
        <Button title="Sign in with Apple" onPress={handleSignIn} />
      </View>
      <View style={styles.buttonContainer}>
        <Button title="Connect Spotify" onPress={() => {}} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 40,
  },
  buttonContainer: {
    width: '100%',
    marginVertical: 10,
  },
});