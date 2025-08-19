import { useState, useEffect } from 'react';

interface MobileInfo {
  isMobile: boolean;
  isTablet: boolean;
  isDesktop: boolean;
  screenSize: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  orientation: 'portrait' | 'landscape';
  hasTouch: boolean;
  hasHover: boolean;
  safeAreaInsets: {
    top: number;
    bottom: number;
    left: number;
    right: number;
  };
}

const getScreenSize = (width: number): 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' => {
  if (width < 640) return 'xs';
  if (width < 768) return 'sm';
  if (width < 1024) return 'md';
  if (width < 1280) return 'lg';
  if (width < 1536) return 'xl';
  return '2xl';
};

const getSafeAreaInsets = (): { top: number; bottom: number; left: number; right: number } => {
  if (typeof window === 'undefined') {
    return { top: 0, bottom: 0, left: 0, right: 0 };
  }

  const style = getComputedStyle(document.documentElement);
  
  return {
    top: parseInt(style.getPropertyValue('--sat') || '0'),
    bottom: parseInt(style.getPropertyValue('--sab') || '0'),
    left: parseInt(style.getPropertyValue('--sal') || '0'),
    right: parseInt(style.getPropertyValue('--sar') || '0'),
  };
};

export function useIsMobile(): MobileInfo {
  const [mobileInfo, setMobileInfo] = useState<MobileInfo>({
    isMobile: false,
    isTablet: false,
    isDesktop: false,
    screenSize: 'lg',
    orientation: 'portrait',
    hasTouch: false,
    hasHover: false,
    safeAreaInsets: { top: 0, bottom: 0, left: 0, right: 0 },
  });

  useEffect(() => {
    const updateMobileInfo = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      const isMobile = width < 768;
      const isTablet = width >= 768 && width < 1024;
      const isDesktop = width >= 1024;
      const screenSize = getScreenSize(width);
      const orientation = width > height ? 'landscape' : 'portrait';
      const hasTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
      const hasHover = window.matchMedia('(hover: hover)').matches;
      const safeAreaInsets = getSafeAreaInsets();

      setMobileInfo({
        isMobile,
        isTablet,
        isDesktop,
        screenSize,
        orientation,
        hasTouch,
        hasHover,
        safeAreaInsets,
      });
    };

    // Set initial values
    updateMobileInfo();

    // Add event listeners
    window.addEventListener('resize', updateMobileInfo);
    window.addEventListener('orientationchange', updateMobileInfo);

    // Update safe area insets when they change
    const updateSafeArea = () => {
      setMobileInfo(prev => ({
        ...prev,
        safeAreaInsets: getSafeAreaInsets(),
      }));
    };

    // Listen for safe area changes (iOS)
    if ('visualViewport' in window) {
      window.visualViewport?.addEventListener('resize', updateSafeArea);
    }

    return () => {
      window.removeEventListener('resize', updateMobileInfo);
      window.removeEventListener('orientationchange', updateMobileInfo);
      if ('visualViewport' in window) {
        window.visualViewport?.removeEventListener('resize', updateSafeArea);
      }
    };
  }, []);

  return mobileInfo;
}

// Hook for touch target management
export function useTouchTarget() {
  const { hasTouch, isMobile } = useIsMobile();
  
  const touchTargetStyles = {
    minHeight: hasTouch ? '44px' : 'auto',
    minWidth: hasTouch ? '44px' : 'auto',
    padding: hasTouch ? '12px' : 'auto',
  };

  const touchTargetClass = hasTouch ? 'touch-target' : '';

  return {
    touchTargetStyles,
    touchTargetClass,
    hasTouch,
    isMobile,
  };
}

// Hook for safe area management
export function useSafeArea() {
  const { safeAreaInsets, isMobile } = useIsMobile();
  
  const safeAreaStyles = {
    paddingTop: isMobile ? `${safeAreaInsets.top}px` : 'auto',
    paddingBottom: isMobile ? `${safeAreaInsets.bottom}px` : 'auto',
    paddingLeft: isMobile ? `${safeAreaInsets.left}px` : 'auto',
    paddingRight: isMobile ? `${safeAreaInsets.right}px` : 'auto',
  };

  const safeAreaClass = isMobile ? 'safe-area' : '';

  return {
    safeAreaStyles,
    safeAreaClass,
    safeAreaInsets,
    isMobile,
  };
}

// Hook for responsive behavior
export function useResponsive() {
  const { screenSize, orientation, isMobile, isTablet, isDesktop } = useIsMobile();
  
  const responsiveClass = `screen-${screenSize} orientation-${orientation}`;
  
  const isSmallScreen = screenSize === 'xs' || screenSize === 'sm';
  const isMediumScreen = screenSize === 'md';
  const isLargeScreen = screenSize === 'lg' || screenSize === 'xl' || screenSize === '2xl';
  
  return {
    responsiveClass,
    screenSize,
    orientation,
    isMobile,
    isTablet,
    isDesktop,
    isSmallScreen,
    isMediumScreen,
    isLargeScreen,
  };
}
