import { useState, useEffect } from 'react';
import * as Location from 'expo-location';
import { LocationService } from '../services/location';

export const useLocation = () => {
  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isTracking, setIsTracking] = useState(false);

  useEffect(() => {
    (async () => {
      const hasPermission = await LocationService.requestPermissions();
      if (!hasPermission) {
        setErrorMsg('위치 권한이 필요합니다.');
        return;
      }

      const currentLocation = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.BestForNavigation,
      });
      setLocation(currentLocation);
    })();
  }, []);

  const startTracking = async () => {
    const success = await LocationService.startLocationTracking((newLocation) => {
      setLocation(newLocation);
    });
    setIsTracking(success);
    return success;
  };

  const stopTracking = () => {
    LocationService.stopLocationTracking();
    setIsTracking(false);
  };

  return {
    location,
    errorMsg,
    isTracking,
    startTracking,
    stopTracking,
  };
};
