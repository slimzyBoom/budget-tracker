import { Hono } from 'npm:hono';
import { cors } from 'npm:hono/cors';
import { logger } from 'npm:hono/logger';
import { createClient } from 'jsr:@supabase/supabase-js@2';
import * as kv from './kv_store.tsx';

const app = new Hono();

app.use('*', cors({
  origin: '*',
  allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowHeaders: ['Content-Type', 'Authorization'],
}));
app.use('*', logger(console.log));

// Log environment variables on startup (without exposing full keys)
console.log('Server starting...');
console.log('SUPABASE_URL:', Deno.env.get('SUPABASE_URL') ? 'SET' : 'NOT SET');
console.log('SUPABASE_SERVICE_ROLE_KEY:', Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ? 'SET (length: ' + (Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')?.length || 0) + ')' : 'NOT SET');

const supabase = createClient(
  Deno.env.get('SUPABASE_URL') ?? '',
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
);

// Health check endpoint
app.get('/make-server-6dbe7269/health', (c) => {
  console.log('Health check called');
  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  
  return c.json({ 
    status: 'ok',
    supabaseUrl: supabaseUrl ? 'configured' : 'missing',
    serviceRoleKey: serviceRoleKey ? 'configured' : 'missing',
    urlValue: supabaseUrl ? supabaseUrl.substring(0, 20) + '...' : 'N/A',
    timestamp: new Date().toISOString(),
  });
});

// Test endpoint to verify server is working
app.post('/make-server-6dbe7269/test', async (c) => {
  try {
    const body = await c.req.json();
    console.log('Test endpoint received:', body);
    return c.json({ received: body, status: 'ok' });
  } catch (error) {
    console.error('Test endpoint error:', error);
    return c.json({ error: error instanceof Error ? error.message : 'Unknown error' }, 500);
  }
});

// Sign up endpoint
app.post('/make-server-6dbe7269/signup', async (c) => {
  try {
    const { email, password, name } = await c.req.json();

    console.log('Signup request received for email:', email);

    if (!email || !password || !name) {
      console.log('Missing required fields');
      return c.json({ error: 'Email, password, and name are required' }, 400);
    }

    console.log('Creating user with admin.createUser...');
    console.log('Supabase client configured with URL:', Deno.env.get('SUPABASE_URL'));
    
    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      user_metadata: { name },
      // Automatically confirm the user's email since an email server hasn't been configured.
      email_confirm: true,
    });

    if (error) {
      console.error('Supabase auth error during signup:');
      console.error('Error message:', error.message);
      console.error('Error code:', (error as any).code);
      console.error('Error status:', (error as any).status);
      console.error('Full error:', JSON.stringify(error, null, 2));
      
      // Provide more specific error messages
      let errorMessage = error.message;
      if (errorMessage.includes('already registered') || errorMessage.includes('already exists')) {
        errorMessage = 'This email is already registered. Please try logging in instead.';
      }
      
      return c.json({ error: errorMessage || 'Failed to create user' }, 400);
    }

    console.log('User created successfully:', data.user?.id);
    return c.json({ user: data.user });
  } catch (error) {
    console.log('Server error during signup - detailed:', error);
    return c.json({ error: error instanceof Error ? error.message : 'Internal server error' }, 500);
  }
});

// Get user expenses
app.get('/make-server-6dbe7269/expenses', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);

    if (!user?.id || authError) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const expenses = await kv.getByPrefix(`user:${user.id}:expense:`);
    return c.json({ expenses: expenses || [] });
  } catch (error) {
    console.log('Error fetching expenses:', error);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// Add expense
app.post('/make-server-6dbe7269/expenses', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);

    if (!user?.id || authError) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const expense = await c.req.json();
    const expenseId = expense.id || Date.now().toString();
    const key = `user:${user.id}:expense:${expenseId}`;
    
    await kv.set(key, { ...expense, id: expenseId });
    return c.json({ expense: { ...expense, id: expenseId } });
  } catch (error) {
    console.log('Error adding expense:', error);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// Delete expense
app.delete('/make-server-6dbe7269/expenses/:id', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);

    if (!user?.id || authError) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const expenseId = c.req.param('id');
    const key = `user:${user.id}:expense:${expenseId}`;
    
    await kv.del(key);
    return c.json({ success: true });
  } catch (error) {
    console.log('Error deleting expense:', error);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// Get user goals
app.get('/make-server-6dbe7269/goals', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);

    if (!user?.id || authError) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const goals = await kv.getByPrefix(`user:${user.id}:goal:`);
    return c.json({ goals: goals || [] });
  } catch (error) {
    console.log('Error fetching goals:', error);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// Add goal
app.post('/make-server-6dbe7269/goals', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);

    if (!user?.id || authError) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const goal = await c.req.json();
    const goalId = goal.id || Date.now().toString();
    const key = `user:${user.id}:goal:${goalId}`;
    
    await kv.set(key, { ...goal, id: goalId });
    return c.json({ goal: { ...goal, id: goalId } });
  } catch (error) {
    console.log('Error adding goal:', error);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// Update goal
app.put('/make-server-6dbe7269/goals/:id', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);

    if (!user?.id || authError) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const goalId = c.req.param('id');
    const updates = await c.req.json();
    const key = `user:${user.id}:goal:${goalId}`;
    
    const existingGoal = await kv.get(key);
    if (!existingGoal) {
      return c.json({ error: 'Goal not found' }, 404);
    }

    const updatedGoal = { ...existingGoal, ...updates };
    await kv.set(key, updatedGoal);
    return c.json({ goal: updatedGoal });
  } catch (error) {
    console.log('Error updating goal:', error);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// Delete goal
app.delete('/make-server-6dbe7269/goals/:id', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);

    if (!user?.id || authError) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const goalId = c.req.param('id');
    const key = `user:${user.id}:goal:${goalId}`;
    
    await kv.del(key);
    return c.json({ success: true });
  } catch (error) {
    console.log('Error deleting goal:', error);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

Deno.serve(app.fetch);
