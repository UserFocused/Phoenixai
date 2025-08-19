# 📊 PostHog Analytics Setup - Phoenix Wealth Builder

## Overview

PostHog has been successfully integrated into Phoenix Wealth Builder to provide comprehensive analytics and user behavior tracking. This setup enables you to understand user engagement, track feature usage, and optimize the user experience.

## 🚀 What's Tracked

### **Authentication Events**
- `user_authenticated` - When users sign in
- `user_signed_out` - When users sign out
- `sign_in_success` - Successful sign-in attempts
- `sign_in_failed` - Failed sign-in attempts
- `sign_up_success` - Successful user registrations
- `sign_up_failed` - Failed registration attempts

### **Account Connection Events**
- `account_connected` - When users connect bank accounts via Teller
  - Properties: `provider`, `success`, `enrollment_id`, `institution_name`

### **AI Generation Events**
- `ai_generation` - When AI features are used
  - Properties: `type`, `success`, `prompt_length`, `error` (if applicable)

### **Page Views**
- `page_viewed` - Automatic page view tracking
  - Properties: `page_name`, custom properties

### **Feature Usage**
- `feature_used` - General feature usage tracking
  - Properties: `feature_name`, custom properties

### **Financial Events**
- `goal_created` - When users create financial goals
- `phoenix_score_updated` - When Phoenix Score changes
  - Properties: `old_score`, `new_score`, `score_change`

## 🔧 Configuration

### Environment Variables
```bash
VITE_PUBLIC_POSTHOG_KEY=phc_uBWkDVeepgNAxPdP753BmBR1kD3x7vW2W7QmbO9p4FQ
VITE_PUBLIC_POSTHOG_HOST=https://us.i.posthog.com
```

### Main Integration
PostHog is integrated at the app root level in `src/main.tsx`:

```tsx
import { PostHogProvider } from 'posthog-js/react'

const options = {
  api_host: import.meta.env.VITE_PUBLIC_POSTHOG_HOST,
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <PostHogProvider apiKey={import.meta.env.VITE_PUBLIC_POSTHOG_KEY} options={options}>
      <App />
    </PostHogProvider>
  </React.StrictMode>,
)
```

## 🛠️ Usage in Components

### Using the Analytics Hook
```tsx
import { useAnalytics } from '../../utils/posthog';

function MyComponent() {
  const { trackEvent, identifyUser, setUserProperties } = useAnalytics();

  const handleAction = () => {
    trackEvent('custom_event', {
      property1: 'value1',
      property2: 'value2'
    });
  };

  return <button onClick={handleAction}>Track Event</button>;
}
```

### Using Predefined Tracking Functions
```tsx
import { trackFeatureUsage, trackPageView } from '../../utils/posthog';

// Track feature usage
trackFeatureUsage('wealth_artifact_generation', {
  artifact_type: 'financial_plan',
  user_score: 750
});

// Track page view
trackPageView('dashboard', {
  user_type: 'premium'
});
```

## 📈 Key Metrics to Monitor

### **User Engagement**
- Daily/Monthly Active Users
- Session duration
- Pages per session
- Bounce rate

### **Feature Adoption**
- Account connection rate
- AI feature usage
- Goal creation rate
- Phoenix Score updates

### **Conversion Funnel**
- Sign-up to first account connection
- Account connection to AI usage
- AI usage to goal creation
- Goal creation to score improvement

### **User Journey**
- Onboarding completion rate
- Feature discovery patterns
- Drop-off points
- Success indicators

## 🎯 PostHog Dashboard Setup

### **Recommended Dashboards**

1. **User Engagement Dashboard**
   - Daily/Monthly Active Users
   - Session metrics
   - Page view trends

2. **Feature Usage Dashboard**
   - AI generation events
   - Account connections
   - Goal creation trends

3. **Conversion Funnel Dashboard**
   - Sign-up to activation
   - Feature adoption rates
   - User progression

4. **Financial Health Dashboard**
   - Phoenix Score trends
   - Goal completion rates
   - AI insight effectiveness

### **Key Funnels to Create**

1. **User Onboarding Funnel**
   - Sign up → Complete onboarding → Connect account → Use AI

2. **Feature Adoption Funnel**
   - Connect account → Generate AI insights → Create goals → Update score

3. **Engagement Funnel**
   - First visit → Return visit → Regular usage → Premium features

## 🔍 Custom Events to Add

Consider adding these additional events for deeper insights:

### **AI-Specific Events**
```tsx
trackEvent('ai_insight_generated', {
  insight_type: 'opportunity',
  user_score_range: '700-800',
  success: true
});
```

### **Goal Management Events**
```tsx
trackEvent('goal_updated', {
  goal_type: 'savings',
  progress_percentage: 75,
  days_remaining: 30
});
```

### **Financial Health Events**
```tsx
trackEvent('score_improvement', {
  improvement_amount: 50,
  time_period: '30_days',
  contributing_factors: ['goal_completion', 'ai_insights']
});
```

## 🚨 Alerts and Notifications

Set up PostHog alerts for:

1. **Critical Drop-offs**
   - Sign-up completion rate drops below 60%
   - Account connection rate drops below 40%

2. **Feature Issues**
   - AI generation failure rate above 10%
   - Page load errors above 5%

3. **Engagement Declines**
   - Daily active users drop by 20%
   - Session duration drops by 30%

## 📊 Reporting Schedule

### **Daily Reports**
- User sign-ups and activations
- Critical error rates
- Feature usage spikes/drops

### **Weekly Reports**
- Feature adoption trends
- User engagement patterns
- Conversion funnel performance

### **Monthly Reports**
- Overall user growth
- Feature effectiveness
- User satisfaction metrics

## 🔒 Privacy and Compliance

### **Data Collection**
- All tracking respects user privacy
- No sensitive financial data is tracked
- User identification uses anonymized IDs

### **GDPR Compliance**
- PostHog supports GDPR compliance
- Users can opt-out of tracking
- Data retention policies are configurable

## 🛠️ Troubleshooting

### **Common Issues**

1. **Events Not Appearing**
   - Check PostHog key configuration
   - Verify network connectivity
   - Check browser console for errors

2. **User Identification Issues**
   - Ensure `identifyUser` is called after authentication
   - Verify user ID consistency

3. **Missing Properties**
   - Check event property structure
   - Verify property names match PostHog schema

### **Debug Mode**
Enable PostHog debug mode in development:
```tsx
const options = {
  api_host: import.meta.env.VITE_PUBLIC_POSTHOG_HOST,
  debug: process.env.NODE_ENV === 'development'
}
```

## 📚 Resources

- [PostHog Documentation](https://posthog.com/docs)
- [Event Tracking Best Practices](https://posthog.com/docs/tutorials/event-tracking)
- [Funnel Analysis Guide](https://posthog.com/docs/user-guides/funnels)
- [Cohort Analysis](https://posthog.com/docs/user-guides/cohorts)

---

**Next Steps:**
1. Set up PostHog dashboards for key metrics
2. Create custom funnels for user journeys
3. Set up alerts for critical events
4. Begin monitoring user behavior patterns
5. Optimize features based on analytics insights
