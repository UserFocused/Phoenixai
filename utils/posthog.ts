import { usePostHog } from 'posthog-js/react'

// PostHog event tracking utility
export const useAnalytics = () => {
  const posthog = usePostHog()

  const trackEvent = (eventName: string, properties?: Record<string, any>) => {
    if (posthog) {
      posthog.capture(eventName, properties)
    }
  }

  const identifyUser = (userId: string, properties?: Record<string, any>) => {
    if (posthog) {
      posthog.identify(userId, properties)
    }
  }

  const setUserProperties = (properties: Record<string, any>) => {
    if (posthog) {
      posthog.setPersonProperties(properties)
    }
  }

  return {
    trackEvent,
    identifyUser,
    setUserProperties,
    posthog
  }
}

// Predefined event tracking functions
export const trackPageView = (pageName: string, properties?: Record<string, any>) => {
  const posthog = window.posthog
  if (posthog) {
    posthog.capture('page_viewed', {
      page_name: pageName,
      ...properties
    })
  }
}

export const trackFeatureUsage = (featureName: string, properties?: Record<string, any>) => {
  const posthog = window.posthog
  if (posthog) {
    posthog.capture('feature_used', {
      feature_name: featureName,
      ...properties
    })
  }
}

export const trackAccountConnection = (provider: string, success: boolean, properties?: Record<string, any>) => {
  const posthog = window.posthog
  if (posthog) {
    posthog.capture('account_connected', {
      provider,
      success,
      ...properties
    })
  }
}

export const trackAIGeneration = (type: string, success: boolean, properties?: Record<string, any>) => {
  const posthog = window.posthog
  if (posthog) {
    posthog.capture('ai_generation', {
      type,
      success,
      ...properties
    })
  }
}

export const trackGoalCreation = (goalType: string, properties?: Record<string, any>) => {
  const posthog = window.posthog
  if (posthog) {
    posthog.capture('goal_created', {
      goal_type: goalType,
      ...properties
    })
  }
}

export const trackPhoenixScoreUpdate = (oldScore: number, newScore: number, properties?: Record<string, any>) => {
  const posthog = window.posthog
  if (posthog) {
    posthog.capture('phoenix_score_updated', {
      old_score: oldScore,
      new_score: newScore,
      score_change: newScore - oldScore,
      ...properties
    })
  }
}

// Add PostHog to window for global access
declare global {
  interface Window {
    posthog: any
  }
}
