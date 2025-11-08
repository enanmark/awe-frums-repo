import NetInfo from '@react-native-community/netinfo';
import { Alert } from 'react-native';

export const checkInternet = async () => {
  const netState = await NetInfo.fetch();
  if (!netState.isConnected) {
    Alert.alert('No Internet Connection', 'Please check your network and try again.');
    return false;
  }
  return true;
};