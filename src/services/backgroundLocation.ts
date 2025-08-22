import * as TaskManager from 'expo-task-manager';
import * as Location from 'expo-location';

const BACKGROUND_LOCATION_TASK = 'background-location-task';

// 배경 위치 추적 태스크 정의
TaskManager.defineTask(BACKGROUND_LOCATION_TASK, ({ data, error }) => {
  if (error) {
    console.error('Background location task error:', error);
    return;
  }
  
  if (data) {
    const { locations } = data as { locations: Location.LocationObject[] };
    const location = locations[0];
    
    if (location) {
      console.log('Background location update:', {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        accuracy: location.coords.accuracy,
        timestamp: new Date(location.timestamp).toISOString(),
      });
      
      // 여기서 위치 데이터를 저장하거나 서버로 전송
      // AsyncStorage나 다른 저장소에 저장
    }
  }
});

export const startBackgroundLocationTracking = async () => {
  try {
    // 배경 위치 권한 요청
    const { status } = await Location.requestBackgroundPermissionsAsync();
    
    if (status !== 'granted') {
      throw new Error('Background location permission not granted');
    }
    
    // 배경 위치 추적 시작
    await Location.startLocationUpdatesAsync(BACKGROUND_LOCATION_TASK, {
      accuracy: Location.Accuracy.Balanced,
      timeInterval: 10000, // 10초마다 업데이트
      distanceInterval: 10, // 10미터마다 업데이트
      foregroundService: {
        notificationTitle: 'PetWalk',
        notificationBody: '산책 경로를 기록하고 있습니다',
        notificationColor: '#007AFF',
      },
      // Android 설정
      android: {
        notificationTitle: 'PetWalk',
        notificationBody: '산책 경로를 기록하고 있습니다',
        notificationColor: '#007AFF',
      },
      // iOS 설정
      ios: {
        activityType: Location.ActivityType.Fitness,
        allowsBackgroundLocationUpdates: true,
        pausesLocationUpdatesAutomatically: false,
      },
    });
    
    console.log('Background location tracking started');
  } catch (error) {
    console.error('Failed to start background location tracking:', error);
    throw error;
  }
};

export const stopBackgroundLocationTracking = async () => {
  try {
    await Location.stopLocationUpdatesAsync(BACKGROUND_LOCATION_TASK);
    console.log('Background location tracking stopped');
  } catch (error) {
    console.error('Failed to stop background location tracking:', error);
    throw error;
  }
};

export const isBackgroundLocationTrackingActive = async (): Promise<boolean> => {
  try {
    const isRegistered = await TaskManager.isTaskRegisteredAsync(BACKGROUND_LOCATION_TASK);
    return isRegistered;
  } catch (error) {
    console.error('Failed to check background location tracking status:', error);
    return false;
  }
};
