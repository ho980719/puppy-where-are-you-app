import { useState, useEffect, useCallback } from 'react';
import WalkService, { WalkSession, WalkStats } from '../services/walkService';
import { useLocation } from './useLocation';

export const useWalk = () => {
  const [currentSession, setCurrentSession] = useState<WalkSession | null>(null);
  const [walkStats, setWalkStats] = useState<WalkStats | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const { location, isTracking } = useLocation();
  const walkService = WalkService.getInstance();

  // 현재 세션 로드
  useEffect(() => {
    loadCurrentSession();
  }, []);

  // 위치 업데이트 시 세션에 포인트 추가
  useEffect(() => {
    if (location && currentSession && isTracking) {
      addLocationPoint(location);
    }
  }, [location, currentSession, isTracking]);

  // 현재 세션 로드
  const loadCurrentSession = useCallback(async () => {
    try {
      setIsLoading(true);
      const session = await walkService.getCurrentSession();
      setCurrentSession(session);
    } catch (err) {
      setError('현재 세션을 불러올 수 없습니다.');
      console.error('Failed to load current session:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // 산책 시작
  const startWalk = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      const session = await walkService.startWalkSession();
      setCurrentSession(session);
      
      return session;
    } catch (err) {
      const errorMessage = '산책을 시작할 수 없습니다.';
      setError(errorMessage);
      console.error('Failed to start walk:', err);
      throw new Error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // 산책 종료
  const endWalk = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      const session = await walkService.endWalkSession();
      setCurrentSession(null);
      
      // 통계 업데이트
      await loadWalkStats();
      
      return session;
    } catch (err) {
      const errorMessage = '산책을 종료할 수 없습니다.';
      setError(errorMessage);
      console.error('Failed to end walk:', err);
      throw new Error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, [loadWalkStats]);

  // 위치 포인트 추가
  const addLocationPoint = useCallback(async (location: any) => {
    if (!currentSession) return;
    
    try {
      await walkService.addLocationPoint(location);
      // 현재 세션 업데이트
      const updatedSession = await walkService.getCurrentSession();
      setCurrentSession(updatedSession);
    } catch (err) {
      console.error('Failed to add location point:', err);
    }
  }, [currentSession]);

  // 산책 통계 로드
  const loadWalkStats = useCallback(async () => {
    try {
      setIsLoading(true);
      const stats = await walkService.getWalkStats();
      setWalkStats(stats);
    } catch (err) {
      setError('산책 통계를 불러올 수 없습니다.');
      console.error('Failed to load walk stats:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // 모든 산책 세션 가져오기
  const getAllWalkSessions = useCallback(async (): Promise<WalkSession[]> => {
    try {
      return await walkService.getAllWalkSessions();
    } catch (err) {
      setError('산책 기록을 불러올 수 없습니다.');
      console.error('Failed to get walk sessions:', err);
      return [];
    }
  }, []);

  // 산책 세션 삭제
  const deleteWalkSession = useCallback(async (sessionId: string) => {
    try {
      await walkService.deleteWalkSession(sessionId);
      // 통계 다시 로드
      await loadWalkStats();
    } catch (err) {
      setError('산책 기록을 삭제할 수 없습니다.');
      console.error('Failed to delete walk session:', err);
    }
  }, [loadWalkStats]);

  // 모든 데이터 삭제
  const clearAllData = useCallback(async () => {
    try {
      await walkService.clearAllData();
      setCurrentSession(null);
      setWalkStats(null);
    } catch (err) {
      setError('데이터를 삭제할 수 없습니다.');
      console.error('Failed to clear all data:', err);
    }
  }, []);

  // 포맷팅 함수들
  const formatDistance = useCallback((meters: number): string => {
    if (meters < 1000) {
      return `${Math.round(meters)}m`;
    }
    return `${(meters / 1000).toFixed(2)}km`;
  }, []);

  const formatDuration = useCallback((seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  }, []);

  const formatSpeed = useCallback((kmh: number): string => {
    return `${kmh.toFixed(1)}km/h`;
  }, []);

  return {
    // 상태
    currentSession,
    walkStats,
    isLoading,
    error,
    isWalking: !!currentSession,
    
    // 액션
    startWalk,
    endWalk,
    loadWalkStats,
    getAllWalkSessions,
    deleteWalkSession,
    clearAllData,
    
    // 유틸리티
    formatDistance,
    formatDuration,
    formatSpeed,
  };
};
