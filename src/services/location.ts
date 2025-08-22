import * as Location from 'expo-location';

export class LocationService {
  private static locationSubscription: Location.LocationSubscription | null = null;
  private static currentLocation: Location.LocationObject | null = null;

  static async requestPermissions(): Promise<boolean> {
    try {
      // 포그라운드 권한 요청
      const { status: foregroundStatus } = await Location.requestForegroundPermissionsAsync();
      
      if (foregroundStatus !== 'granted') {
        console.log('포그라운드 위치 권한이 거부되었습니다.');
        return false;
      }

      // 백그라운드 권한 요청
      const { status: backgroundStatus } = await Location.requestBackgroundPermissionsAsync();
      
      if (backgroundStatus !== 'granted') {
        console.log('백그라운드 위치 권한이 거부되었습니다.');
        return false;
      }

      return true;
    } catch (error) {
      console.error('위치 권한 요청 중 오류:', error);
      return false;
    }
  }

  static async startLocationTracking(
    onLocationUpdate: (location: Location.LocationObject) => void
  ): Promise<boolean> {
    try {
      const hasPermission = await this.requestPermissions();
      if (!hasPermission) return false;

      // 위치 추적 시작
      this.locationSubscription = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.BestForNavigation,
          timeInterval: 3000, // 3초마다 업데이트
          distanceInterval: 5, // 5미터마다 업데이트
        },
        (location) => {
          this.currentLocation = location;
          onLocationUpdate(location);
        }
      );

      return true;
    } catch (error) {
      console.error('위치 추적 시작 중 오류:', error);
      return false;
    }
  }

  static stopLocationTracking(): void {
    if (this.locationSubscription) {
      this.locationSubscription.remove();
      this.locationSubscription = null;
    }
  }

  static getCurrentLocation(): Location.LocationObject | null {
    return this.currentLocation;
  }
}
