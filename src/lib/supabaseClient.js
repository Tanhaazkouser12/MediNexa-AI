import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabasePublishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

// Demo mode: when env vars are absent the app runs on clearly-labeled mock data
// instead of crashing, so dashboard UIs remain reviewable. Full Supabase
// integration resumes as soon as the env vars are provided.
export const isDemoMode = !supabaseUrl || !supabasePublishableKey;

// Chainable no-op query builder: reads resolve with empty data, writes resolve
// with a soft error so demo-mode mutations fail gracefully instead of crashing.
const makeNoopQuery = () => {
  const result = Promise.resolve({
    data: null,
    error: { message: 'Demo mode: database writes are disabled.' }
  });
  return new Proxy(function () {}, {
    get(_target, prop) {
      if (prop === 'then') return (onFulfilled, onRejected) => result.then(onFulfilled, onRejected);
      if (prop === 'catch') return (onRejected) => result.catch(onRejected);
      if (prop === 'finally') return (onFinally) => result.finally(onFinally);
      return () => noopQueryChain;
    },
    apply() {
      return noopQueryChain;
    }
  });
};
const noopQueryChain = makeNoopQuery();

const noopClient = {
  auth: {
    getSession: async () => ({ data: { session: null }, error: null }),
    onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }),
    signInWithPassword: async () => ({ data: {}, error: null }),
    signUp: async () => ({ data: {}, error: null }),
    signOut: async () => ({ error: null })
  },
  from: () => noopQueryChain,
  channel: () => {
    const channel = { on() { return channel; }, subscribe() { return channel; } };
    return channel;
  }
};

export const supabase = isDemoMode ? noopClient : createClient(supabaseUrl, supabasePublishableKey);
