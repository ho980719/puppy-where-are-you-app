import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Location from 'expo-location';

export interface WalkPoint {
  latitude: number;
  longitude: number;
  timestamp: number;
  accuracy: number;
}

export interface WalkSession {
  id: string;
  startTime: number;
  endTime?: number;
  distance: number; // meters
  duration: number; // seconds
  calories: number;
  points: WalkPoint[];
  averageSpeed: number; // km/h
  maxSpeed: number; // km/h
}

export interface WalkStats {
  totalWalks: number;
  totalDistance: number; // meters
  totalDuration: number; // seconds
  totalCalories: number;
  averageDistance: number; // meters
  averageDuration: number; // seconds
}

class WalkService {
  private static instance: WalkService;
  private currentSession: WalkSession | null = null;
  private readonly WALKS_STORAGE_KEY = '@petwalk_walks';
  private readonly CURRENT_SESSION_KEY = '@petwalk_current_session';

  private constructor() {}

  static getInstance(): WalkService {
    if (!WalkService.instance) {
      WalkService.instance = new WalkService();
    }
    return WalkService.instance;
  }

  // 새로운 산책 세션 시작
  async startWalkSession(): Promise<WalkSession> {
    const session: WalkSession = {
      id: this.generateSessionId(),
      startTime: Date.now(),
      distance: 0,
      duration: 0,
      calories: 0,
      points: [],
      averageSpeed: 0,
      maxSpeed: 0,
    };

    this.currentSession = session;
    await this.saveCurrentSession(session);
    
    console.log('Walk session started:', session.id);
    return session;
  }

  // 산책 세션 종료
  async endWalkSession(): Promise<WalkSession | null> {
    if (!this.currentSession) {
      return null;
    }

    const session = {
      ...this.currentSession,
      endTime: Date.now(),
      duration: Math.floor((Date.now() - this.currentSession.startTime) / 1000),
    };

    // 평균 속도 계산
    if (session.duration > 0) {
      session.averageSpeed = (session.distance / 1000) / (session.duration / 3600);
    }

    // 세션 저장
    await this.saveWalkSession(session);
    await this.clearCurrentSession();
    
    this.currentSession = null;
    
    console.log('Walk session ended:', session.id);
    return session;
  }

  // 위치 포인트 추가
  async addLocationPoint(location: Location.LocationObject): Promise<void> {
    if (!this.currentSession) {
      return;
    }

    const point: WalkPoint = {
      latitude: location.coords.latitude,
      longitude: location.coords.longitude,
      timestamp: location.timestamp,
      accuracy: location.coords.accuracy,
    };

    this.currentSession.points.push(point);

    // 거리 계산 (이전 포인트와의 거리)
    if (this.currentSession.points.length > 1) {
      const previousPoint = this.currentSession.points[this.currentSession.points.length - 2];
      const distance = this.calculateDistance(
        previousPoint.latitude,
        previousPoint.longitude,
        point.latitude,
        point.longitude
      );
      
      this.currentSession.distance += distance;
      
      // 칼로리 계산 (간단한 공식)
      this.currentSession.calories = Math.round(this.currentSession.distance * 0.1);
      
      // 속도 계산
      const timeDiff = (point.timestamp - previousPoint.timestamp) / 1000; // seconds
      if (timeDiff > 0) {
        const speed = (distance / 1000) / (timeDiff / 3600); // km/h
        this.currentSession.maxSpeed = Math.max(this.currentSession.maxSpeed, speed);
      }
    }

    await this.saveCurrentSession(this.currentSession);
  }

  // 현재 세션 가져오기
  async getCurrentSession(): Promise<WalkSession | null> {
    if (this.currentSession) {
      return this.currentSession;
    }

    try {
      const sessionData = await AsyncStorage.getItem(this.CURRENT_SESSION_KEY);
      if (sessionData) {
        this.currentSession = JSON.parse(sessionData);
        return this.currentSession;
      }
    } catch (error) {
      console.error('Failed to get current session:', error);
    }

    return null;
  }

  // 모든 산책 세션 가져오기
  async getAllWalkSessions(): Promise<WalkSession[]> {
    try {
      const walksData = await AsyncStorage.getItem(this.WALKS_STORAGE_KEY);
      if (walksData) {
        return JSON.parse(walksData);
      }
    } catch (error) {
      console.error('Failed to get walk sessions:', error);
    }

    return [];
  }

  // 산책 통계 가져오기
  async getWalkStats(): Promise<WalkStats> {
    const walks = await this.getAllWalkSessions();
    
    if (walks.length === 0) {
      return {
        totalWalks: 0,
        totalDistance: 0,
        totalDuration: 0,
        totalCalories: 0,
        averageDistance: 0,
        averageDuration: 0,
      };
    }

    const totalDistance = walks.reduce((sum, walk) => sum + walk.distance, 0);
    const totalDuration = walks.reduce((sum, walk) => sum + walk.duration, 0);
    const totalCalories = walks.reduce((sum, walk) => sum + walk.calories, 0);

    return {
      totalWalks: walks.length,
      totalDistance,
      totalDuration,
      totalCalories,
      averageDistance: totalDistance / walks.length,
      averageDuration: totalDuration / walks.length,
    };
  }

  // 특정 산책 세션 삭제
  async deleteWalkSession(sessionId: string): Promise<void> {
    try {
      const walks = await this.getAllWalkSessions();
      const filteredWalks = walks.filter(walk => walk.id !== sessionId);
      await AsyncStorage.setItem(this.WALKS_STORAGE_KEY, JSON.stringify(filteredWalks));
    } catch (error) {
      console.error('Failed to delete walk session:', error);
    }
  }

  // 모든 데이터 삭제
  async clearAllData(): Promise<void> {
    try {
      await AsyncStorage.multiRemove([this.WALKS_STORAGE_KEY, this.CURRENT_SESSION_KEY]);
      this.currentSession = null;
    } catch (error) {
      console.error('Failed to clear all data:', error);
    }
  }

  // 두 지점 간의 거리 계산 (Haversine 공식)
  private calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371e3; // 지구 반지름 (미터)
    const φ1 = lat1 * Math.PI / 180;
    const φ2 = lat2 * Math.PI / 180;
    const Δφ = (lat2 - lat1) * Math.PI / 180;
    const Δλ = (lon2 - lon1) * Math.PI / 180;

    const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
              Math.cos(φ1) * Math.cos(φ2) *
              Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c;
  }

  // 세션 ID 생성
  private generateSessionId(): string {
    return `walk_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  // 현재 세션 저장
  private async saveCurrentSession(session: WalkSession): Promise<void> {
    try {
      await AsyncStorage.setItem(this.CURRENT_SESSION_KEY, JSON.stringify(session));
    } catch (error) {
      console.error('Failed to save current session:', error);
    }
  }

  // 산책 세션 저장
  private async saveWalkSession(session: WalkSession): Promise<void> {
    try {
      const walks = await this.getAllWalkSessions();
      walks.push(session);
      await AsyncStorage.setItem(this.WALKS_STORAGE_KEY, JSON.stringify(walks));
    } catch (error) {
      console.error('Failed to save walk session:', error);
    }
  }

  // 현재 세션 삭제
  private async clearCurrentSession(): Promise<void> {
    try {
      await AsyncStorage.removeItem(this.CURRENT_SESSION_KEY);
    } catch (error) {
      console.error('Failed to clear current session:', error);
    }
  }
}

export default WalkService;
