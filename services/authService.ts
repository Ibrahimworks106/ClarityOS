
// Mock database keys
const DB_USERS_KEY = 'clarity_users_db';
const TOKEN_KEY = 'clarity_auth_token';

interface UserRecord {
  id: string;
  email: string;
  passwordHash: string; // In real app, use bcrypt. Here, we simulate hashing.
  name: string;
  createdAt: number;
}

interface AuthResponse {
  user: {
    name: string;
    email: string;
  };
  token: string;
}

// Helper to simulate network delay
const delay = (ms: number) => new Promise(res => setTimeout(res, ms));

// Flag to toggle between Real API and Mock Implementation
// Set to true only when a real backend server (Node/Express) is running on /auth endpoints
const USE_REAL_API = false;

export const authService = {
  async signup(email: string, password: string, name: string): Promise<AuthResponse> {
    if (USE_REAL_API) {
        const res = await fetch('/auth/signup', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password, name })
        });
        if (!res.ok) {
            const error = await res.json();
            throw new Error(error.message || 'Signup failed');
        }
        return res.json();
    }

    // MOCK BACKEND IMPLEMENTATION
    await delay(1200); // Simulate network
    const users: UserRecord[] = JSON.parse(localStorage.getItem(DB_USERS_KEY) || '[]');
    
    // 1. Check if user exists
    if (users.find(u => u.email.toLowerCase() === email.toLowerCase())) {
        throw new Error('This email is already registered.');
    }

    // 2. Create User
    const newUser: UserRecord = {
        id: crypto.randomUUID(),
        email: email.toLowerCase(),
        passwordHash: btoa(password), // Simple mock hashing (base64)
        name,
        createdAt: Date.now()
    };

    // 3. Save to "DB"
    users.push(newUser);
    localStorage.setItem(DB_USERS_KEY, JSON.stringify(users));

    // 4. Generate Session
    const token = `jwt_${newUser.id}_${Date.now()}`;
    localStorage.setItem(TOKEN_KEY, token);

    return { 
        user: { email: newUser.email, name: newUser.name }, 
        token 
    };
  },

  async login(email: string, password: string): Promise<AuthResponse> {
    if (USE_REAL_API) {
        const res = await fetch('/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });
        if (!res.ok) {
            const error = await res.json();
            throw new Error(error.message || 'Login failed');
        }
        return res.json();
    }

    // MOCK BACKEND IMPLEMENTATION
    await delay(1000);
    const users: UserRecord[] = JSON.parse(localStorage.getItem(DB_USERS_KEY) || '[]');
    
    // 1. Find User
    const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (!user) {
        throw new Error('Account not found. Please sign up.');
    }

    // 2. Validate Password
    if (user.passwordHash !== btoa(password)) {
        throw new Error('Incorrect password. Please try again.');
    }

    // 3. Generate Session
    const token = `jwt_${user.id}_${Date.now()}`;
    localStorage.setItem(TOKEN_KEY, token);

    return { 
        user: { email: user.email, name: user.name }, 
        token 
    };
  },

  logout() {
      localStorage.removeItem(TOKEN_KEY);
  },

  getToken() {
      return localStorage.getItem(TOKEN_KEY);
  }
};
