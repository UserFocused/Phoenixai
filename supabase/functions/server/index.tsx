import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import { createClient } from "jsr:@supabase/supabase-js@2.49.8";
import * as kv from "./kv_store.tsx";

const app = new Hono();

// Enable logger
app.use('*', logger(console.log));

// Enable CORS for all routes and methods
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

// Health check endpoint
app.get("/make-server-74e53879/health", (c) => {
  return c.json({ status: "ok" });
});

// User signup endpoint
app.post("/make-server-74e53879/signup", async (c) => {
  try {
    const { email, password, name } = await c.req.json();

    if (!email || !password || !name) {
      return c.json({ error: "Missing required fields" }, 400);
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL'),
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY'),
    );

    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      user_metadata: { name },
      // Automatically confirm the user's email since an email server hasn't been configured.
      email_confirm: true
    });

    if (error) {
      console.log(`Error creating user during signup: ${error.message}`);
      return c.json({ error: error.message }, 400);
    }

    // Initialize user data in KV store
    await kv.set(`user:${data.user.id}:profile`, {
      id: data.user.id,
      email,
      name,
      financialScore: 0,
      connectedAccounts: [],
      goals: [],
      createdAt: new Date().toISOString()
    });

    return c.json({ success: true, user: data.user });
  } catch (error) {
    console.log(`Error in signup endpoint: ${error}`);
    return c.json({ error: "Internal server error" }, 500);
  }
});

// Get user profile endpoint
app.get("/make-server-74e53879/user/profile", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL'),
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY'),
    );

    const { data: { user }, error } = await supabase.auth.getUser(accessToken);
    
    if (!user || error) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    // Get user profile from KV store
    const profile = await kv.get(`user:${user.id}:profile`);
    
    if (!profile) {
      // Create default profile if it doesn't exist
      const defaultProfile = {
        id: user.id,
        email: user.email,
        name: user.user_metadata?.name || 'User',
        financialScore: 650,
        connectedAccounts: [
          { id: '1', type: 'checking', name: 'Main Checking', balance: 1250.50 },
          { id: '2', type: 'savings', name: 'Emergency Fund', balance: 850.00 }
        ],
        goals: [
          { id: '1', title: 'Emergency Fund', target: 1000, current: 850 },
          { id: '2', title: 'Pay Off Credit Card', target: 2500, current: 1800 }
        ],
        createdAt: new Date().toISOString()
      };
      
      await kv.set(`user:${user.id}:profile`, defaultProfile);
      return c.json(defaultProfile);
    }

    return c.json(profile);
  } catch (error) {
    console.log(`Error in user profile endpoint: ${error}`);
    return c.json({ error: "Internal server error" }, 500);
  }
});

// Update user profile endpoint
app.post("/make-server-74e53879/user/profile", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const updates = await c.req.json();
    
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL'),
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY'),
    );

    const { data: { user }, error } = await supabase.auth.getUser(accessToken);
    
    if (!user || error) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    const profile = await kv.get(`user:${user.id}:profile`);
    if (!profile) {
      return c.json({ error: "Profile not found" }, 404);
    }

    // Update profile data
    const updatedProfile = { ...profile, ...updates, id: user.id };
    await kv.set(`user:${user.id}:profile`, updatedProfile);

    return c.json({ success: true, profile: updatedProfile });
  } catch (error) {
    console.log(`Error updating profile: ${error}`);
    return c.json({ error: "Internal server error" }, 500);
  }
});

// Connect account endpoint
app.post("/make-server-74e53879/accounts/connect", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { accountType, provider } = await c.req.json();
    
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL'),
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY'),
    );

    const { data: { user }, error } = await supabase.auth.getUser(accessToken);
    
    if (!user || error) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    const profile = await kv.get(`user:${user.id}:profile`);
    if (!profile) {
      return c.json({ error: "Profile not found" }, 404);
    }

    // Simulate account connection
    const newAccount = {
      id: Date.now().toString(),
      type: accountType,
      name: `${provider} ${accountType}`,
      provider,
      status: 'connected',
      connectedAt: new Date().toISOString(),
      balance: Math.floor(Math.random() * 5000) + 100
    };

    profile.connectedAccounts = [...(profile.connectedAccounts || []), newAccount];
    await kv.set(`user:${user.id}:profile`, profile);

    return c.json({ success: true, account: newAccount });
  } catch (error) {
    console.log(`Error connecting account: ${error}`);
    return c.json({ error: "Internal server error" }, 500);
  }
});

// Disconnect account endpoint
app.post("/make-server-74e53879/accounts/disconnect", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { accountId } = await c.req.json();
    
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL'),
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY'),
    );

    const { data: { user }, error } = await supabase.auth.getUser(accessToken);
    
    if (!user || error) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    const profile = await kv.get(`user:${user.id}:profile`);
    if (!profile) {
      return c.json({ error: "Profile not found" }, 404);
    }

    // Remove the account
    profile.connectedAccounts = profile.connectedAccounts?.filter(acc => acc.id !== accountId) || [];
    await kv.set(`user:${user.id}:profile`, profile);

    return c.json({ success: true });
  } catch (error) {
    console.log(`Error disconnecting account: ${error}`);
    return c.json({ error: "Internal server error" }, 500);
  }
});

// Get subscription details
app.get("/make-server-74e53879/subscription", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL'),
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY'),
    );

    const { data: { user }, error } = await supabase.auth.getUser(accessToken);
    
    if (!user || error) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    // Simulate subscription details
    const subscription = {
      plan: 'premium',
      price: 12,
      billing_cycle: 'monthly',
      next_billing_date: '2025-02-15',
      status: 'active',
      features: ['Unlimited account connections', 'Expert sessions', 'Advanced analytics']
    };

    return c.json(subscription);
  } catch (error) {
    console.log(`Error getting subscription: ${error}`);
    return c.json({ error: "Internal server error" }, 500);
  }
});

// Update subscription endpoint
app.post("/make-server-74e53879/subscription/update", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { action, plan } = await c.req.json();
    
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL'),
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY'),
    );

    const { data: { user }, error } = await supabase.auth.getUser(accessToken);
    
    if (!user || error) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    // Simulate subscription update
    const result = {
      success: true,
      message: `Subscription ${action} successfully`,
      newPlan: plan || null,
      effectiveDate: new Date().toISOString()
    };

    return c.json(result);
  } catch (error) {
    console.log(`Error updating subscription: ${error}`);
    return c.json({ error: "Internal server error" }, 500);
  }
});

// Get community groups endpoint
app.get("/make-server-74e53879/community/groups", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL'),
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY'),
    );

    const { data: { user }, error } = await supabase.auth.getUser(accessToken);
    
    if (!user || error) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    const availableGroups = [
      {
        id: '1',
        name: 'Debt-Free Journey',
        description: 'Support group for those paying off debt and building financial freedom',
        memberCount: 234,
        category: 'Debt Management',
        activity: 'Very Active',
        isRecommended: true
      },
      {
        id: '2',
        name: 'Women in Finance',
        description: 'Empowering women to take control of their financial futures',
        memberCount: 156,
        category: 'Empowerment',
        activity: 'Active',
        isRecommended: true
      },
      {
        id: '3',
        name: 'Freelancer Finance Squad',
        description: 'Managing finances with irregular income streams',
        memberCount: 89,
        category: 'Income Management',
        activity: 'Moderate',
        isRecommended: false
      },
      {
        id: '4',
        name: 'Bay Area Financial Network',
        description: 'Local group for San Francisco Bay Area financial discussions',
        memberCount: 67,
        category: 'Location-based',
        activity: 'Active',
        isRecommended: true
      }
    ];

    return c.json(availableGroups);
  } catch (error) {
    console.log(`Error getting community groups: ${error}`);
    return c.json({ error: "Internal server error" }, 500);
  }
});

// Join community group endpoint
app.post("/make-server-74e53879/community/groups/join", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { groupId } = await c.req.json();
    
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL'),
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY'),
    );

    const { data: { user }, error } = await supabase.auth.getUser(accessToken);
    
    if (!user || error) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    // Store user group membership
    await kv.set(`user:${user.id}:group:${groupId}`, {
      userId: user.id,
      groupId,
      joinedAt: new Date().toISOString(),
      status: 'member'
    });

    return c.json({ success: true, message: 'Successfully joined the group!' });
  } catch (error) {
    console.log(`Error joining group: ${error}`);
    return c.json({ error: "Internal server error" }, 500);
  }
});

// Search community groups endpoint
app.get("/make-server-74e53879/community/groups/search", async (c) => {
  try {
    const query = c.req.query('q') || '';
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL'),
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY'),
    );

    const { data: { user }, error } = await supabase.auth.getUser(accessToken);
    
    if (!user || error) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    // Simulate search results
    const searchResults = [
      {
        id: '5',
        name: 'Credit Repair Heroes',
        description: 'Building credit from the ground up together',
        memberCount: 123,
        category: 'Credit Building',
        activity: 'Active'
      },
      {
        id: '6',
        name: 'Investment Beginners',
        description: 'Starting your investment journey safely',
        memberCount: 78,
        category: 'Investing',
        activity: 'Moderate'
      }
    ].filter(group => 
      group.name.toLowerCase().includes(query.toLowerCase()) ||
      group.description.toLowerCase().includes(query.toLowerCase())
    );

    return c.json(searchResults);
  } catch (error) {
    console.log(`Error searching groups: ${error}`);
    return c.json({ error: "Internal server error" }, 500);
  }
});

// Get expert sessions endpoint
app.get("/make-server-74e53879/community/expert-sessions", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL'),
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY'),
    );

    const { data: { user }, error } = await supabase.auth.getUser(accessToken);
    
    if (!user || error) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    const expertSessions = [
      {
        id: '1',
        title: 'Building Credit from Scratch',
        expert: 'Sarah Chen, CFP',
        date: '2025-01-18',
        time: '7:00 PM',
        attendees: 45,
        maxAttendees: 100,
        zoomLink: 'https://zoom.us/j/example123',
        description: 'Learn how to build credit without traditional credit history'
      },
      {
        id: '2',
        title: 'Side Hustle Tax Tips',
        expert: 'Michael Rodriguez, CPA',
        date: '2025-01-20',
        time: '6:30 PM',
        attendees: 32,
        maxAttendees: 75,
        zoomLink: 'https://zoom.us/j/example456',
        description: 'Navigate taxes for freelancers and side hustlers'
      },
      {
        id: '3',
        title: 'Emergency Fund Strategies for Variable Income',
        expert: 'Lisa Park, Financial Coach',
        date: '2025-01-22',
        time: '8:00 PM',
        attendees: 18,
        maxAttendees: 50,
        zoomLink: 'https://zoom.us/j/example789',
        description: 'Build emergency funds when your income varies month to month'
      }
    ];

    return c.json(expertSessions);
  } catch (error) {
    console.log(`Error getting expert sessions: ${error}`);
    return c.json({ error: "Internal server error" }, 500);
  }
});

// Join expert session endpoint
app.post("/make-server-74e53879/community/expert-sessions/join", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { sessionId } = await c.req.json();
    
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL'),
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY'),
    );

    const { data: { user }, error } = await supabase.auth.getUser(accessToken);
    
    if (!user || error) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    // Store user session registration
    await kv.set(`user:${user.id}:session:${sessionId}`, {
      userId: user.id,
      sessionId,
      registeredAt: new Date().toISOString(),
      status: 'registered'
    });

    return c.json({ 
      success: true, 
      message: 'Successfully registered for the session!',
      zoomLink: 'https://zoom.us/j/example123' // This would be the actual session link
    });
  } catch (error) {
    console.log(`Error joining session: ${error}`);
    return c.json({ error: "Internal server error" }, 500);
  }
});

// Generate financial recommendations endpoint
app.post("/make-server-74e53879/recommendations/generate", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL'),
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY'),
    );

    const { data: { user }, error } = await supabase.auth.getUser(accessToken);
    
    if (!user || error) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    const profile = await kv.get(`user:${user.id}:profile`);
    if (!profile) {
      return c.json({ error: "Profile not found" }, 404);
    }

    // Generate intelligent recommendations based on user data
    const recommendations = [];

    // Analyze accounts
    const totalBalance = profile.connectedAccounts?.reduce((sum, acc) => sum + (acc.balance || 0), 0) || 0;
    const savingsAccounts = profile.connectedAccounts?.filter(acc => acc.type === 'savings') || [];
    
    if (totalBalance < 1000) {
      recommendations.push({
        type: 'emergency_fund',
        priority: 'high',
        title: 'Build Emergency Fund',
        description: 'Focus on saving $500-$1000 for unexpected expenses',
        action: 'Save $50-100 per week from your income',
        impact: 'Reduces financial stress and prevents debt accumulation'
      });
    }

    if (profile.connectedAccounts?.length < 3) {
      recommendations.push({
        type: 'account_diversification',
        priority: 'medium',
        title: 'Diversify Your Accounts',
        description: 'Connect more financial accounts to improve your score',
        action: 'Add your utility, rent, or credit card accounts',
        impact: 'Improves financial readiness score by 15-25 points'
      });
    }

    if (profile.goals?.length < 2) {
      recommendations.push({
        type: 'goal_setting',
        priority: 'medium',
        title: 'Set Financial Goals',
        description: 'Create specific, measurable financial objectives',
        action: 'Add 2-3 short and long-term financial goals',
        impact: 'Increases motivation and financial discipline'
      });
    }

    // Income-based recommendations
    recommendations.push({
      type: 'income_optimization',
      priority: 'high',
      title: 'Optimize Variable Income',
      description: 'Create a percentage-based budget for irregular income',
      action: 'Save 20% of each payment, allocate 50% to essentials',
      impact: 'Smooths income fluctuations and builds wealth'
    });

    recommendations.push({
      type: 'credit_building',
      priority: 'medium',
      title: 'Build Credit History',
      description: 'Establish credit without traditional credit cards',
      action: 'Consider secured credit cards or credit-builder loans',
      impact: 'Improves access to better financial products'
    });

    return c.json({ recommendations });
  } catch (error) {
    console.log(`Error generating recommendations: ${error}`);
    return c.json({ error: "Internal server error" }, 500);
  }
});

// Get educational resources endpoint
app.get("/make-server-74e53879/educational-resources", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const category = c.req.query('category') || '';
    
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL'),
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY'),
    );

    const { data: { user }, error } = await supabase.auth.getUser(accessToken);
    
    if (!user || error) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    const allResources = [
      {
        id: '1',
        title: 'Emergency Fund Basics',
        category: 'Savings',
        readTime: '5 min',
        content: 'Learn how to build an emergency fund from scratch...',
        url: '/resources/emergency-fund-basics'
      },
      {
        id: '2',
        title: 'Debt Payoff Strategies',
        category: 'Debt Management',
        readTime: '8 min',
        content: 'Explore different approaches to paying off debt...',
        url: '/resources/debt-payoff-strategies'
      },
      {
        id: '3',
        title: 'Building Credit Without Traditional History',
        category: 'Credit Building',
        readTime: '12 min',
        content: 'Alternative ways to establish creditworthiness...',
        url: '/resources/building-credit'
      },
      {
        id: '4',
        title: 'Budgeting for Irregular Income',
        category: 'Income Management',
        readTime: '10 min',
        content: 'Strategies for managing finances with variable income...',
        url: '/resources/irregular-income-budgeting'
      },
      {
        id: '5',
        title: 'Investment Basics for Beginners',
        category: 'Investing',
        readTime: '15 min',
        content: 'Getting started with investing on a budget...',
        url: '/resources/investment-basics'
      }
    ];

    // Filter by category if specified
    const resources = category ? 
      allResources.filter(resource => resource.category.toLowerCase() === category.toLowerCase()) :
      allResources;

    return c.json(resources);
  } catch (error) {
    console.log(`Error getting educational resources: ${error}`);
    return c.json({ error: "Internal server error" }, 500);
  }
});

// Get specific educational resource endpoint
app.get("/make-server-74e53879/educational-resources/:id", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const resourceId = c.req.param('id');
    
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL'),
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY'),
    );

    const { data: { user }, error } = await supabase.auth.getUser(accessToken);
    
    if (!user || error) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    // Simulate resource content
    const resource = {
      id: resourceId,
      title: 'Emergency Fund Basics',
      category: 'Savings',
      readTime: '5 min',
      content: `
        <h2>Why You Need an Emergency Fund</h2>
        <p>An emergency fund is one of the most important financial safety nets you can have...</p>
        
        <h3>How Much Should You Save?</h3>
        <ul>
          <li>Start with $500-$1000 for immediate emergencies</li>
          <li>Work toward 3-6 months of expenses</li>
          <li>Adjust based on your income stability</li>
        </ul>
        
        <h3>Where to Keep Your Emergency Fund</h3>
        <p>Your emergency fund should be easily accessible but separate from your everyday spending...</p>
      `,
      tags: ['emergency fund', 'savings', 'financial safety'],
      lastUpdated: '2025-01-16'
    };

    return c.json(resource);
  } catch (error) {
    console.log(`Error getting educational resource: ${error}`);
    return c.json({ error: "Internal server error" }, 500);
  }
});

// Update goals endpoint
app.post("/make-server-74e53879/goals/update", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { goalId, progress } = await c.req.json();
    
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL'),
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY'),
    );

    const { data: { user }, error } = await supabase.auth.getUser(accessToken);
    
    if (!user || error) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    const profile = await kv.get(`user:${user.id}:profile`);
    if (!profile) {
      return c.json({ error: "Profile not found" }, 404);
    }

    // Update goal progress
    if (profile.goals) {
      profile.goals = profile.goals.map(goal => 
        goal.id === goalId ? { ...goal, current: progress } : goal
      );
      await kv.set(`user:${user.id}:profile`, profile);
    }

    return c.json({ success: true, message: 'Goal progress updated successfully' });
  } catch (error) {
    console.log(`Error updating goals: ${error}`);
    return c.json({ error: "Internal server error" }, 500);
  }
});

// Dashboard actions endpoint
app.post("/make-server-74e53879/dashboard/action", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { actionType, actionId } = await c.req.json();
    
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL'),
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY'),
    );

    const { data: { user }, error } = await supabase.auth.getUser(accessToken);
    
    if (!user || error) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    let response = {};

    switch (actionType) {
      case 'connect_utility':
        response = {
          success: true,
          message: 'Utility account connection initiated',
          nextStep: 'Complete account verification',
          scoreImpact: '+15 points'
        };
        break;
      case 'improve_savings':
        response = {
          success: true,
          message: 'Savings goal progress recorded',
          achievement: 'Emergency Fund Progress',
          progressAmount: 50
        };
        break;
      case 'maintain_payments':
        response = {
          success: true,
          message: 'Payment schedule confirmed',
          streak: 12,
          bonusPoints: 5
        };
        break;
      default:
        response = {
          success: true,
          message: 'Action completed successfully'
        };
    }

    return c.json(response);
  } catch (error) {
    console.log(`Error processing dashboard action: ${error}`);
    return c.json({ error: "Internal server error" }, 500);
  }
});

// Update security settings endpoint
app.post("/make-server-74e53879/security/update", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { action, data } = await c.req.json();
    
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL'),
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY'),
    );

    const { data: { user }, error } = await supabase.auth.getUser(accessToken);
    
    if (!user || error) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    // Simulate security updates
    let message = '';
    switch (action) {
      case 'change_password':
        message = 'Password updated successfully';
        break;
      case 'enable_2fa':
        message = 'Two-factor authentication enabled';
        break;
      case 'disable_2fa':
        message = 'Two-factor authentication disabled';
        break;
      default:
        message = 'Security settings updated';
    }

    return c.json({ success: true, message });
  } catch (error) {
    console.log(`Error updating security settings: ${error}`);
    return c.json({ error: "Internal server error" }, 500);
  }
});

Deno.serve(app.fetch);