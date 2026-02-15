import { User, BusinessProfile, ActionCardData } from '../types';

const USERS_KEY = 'ecopulse_users';
const CURRENT_USER_KEY = 'ecopulse_current_user';
const DATA_PREFIX = 'ecopulse_data_';

// Helper to simulate network delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const authService = {
    async login(email: string, password: string): Promise<User> {
        await delay(500); // Simulate API call
        const usersRaw = localStorage.getItem(USERS_KEY);
        const users = usersRaw ? JSON.parse(usersRaw) : [];
        
        // Mock password check (in real app, never store plain text passwords)
        const user = users.find((u: any) => u.email === email && u.password === password);
        
        if (!user) {
            throw new Error('Invalid email or password');
        }

        const safeUser: User = { id: user.id, email: user.email, name: user.name };
        localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(safeUser));
        return safeUser;
    },

    async signup(email: string, password: string, name: string): Promise<User> {
        await delay(500);
        const usersRaw = localStorage.getItem(USERS_KEY);
        const users = usersRaw ? JSON.parse(usersRaw) : [];

        if (users.find((u: any) => u.email === email)) {
            throw new Error('User already exists');
        }

        const newUser = {
            id: Date.now().toString(),
            email,
            password, // Mock storage
            name
        };

        users.push(newUser);
        localStorage.setItem(USERS_KEY, JSON.stringify(users));
        
        const safeUser: User = { id: newUser.id, email: newUser.email, name: newUser.name };
        localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(safeUser));
        return safeUser;
    },

    async logout(): Promise<void> {
        localStorage.removeItem(CURRENT_USER_KEY);
    },

    getCurrentUser(): User | null {
        const userRaw = localStorage.getItem(CURRENT_USER_KEY);
        return userRaw ? JSON.parse(userRaw) : null;
    },

    async saveUserData(userId: string, profile: BusinessProfile, cards: ActionCardData[]): Promise<void> {
        await delay(300);
        const data = { profile, cards, updatedAt: new Date().toISOString() };
        localStorage.setItem(`${DATA_PREFIX}${userId}`, JSON.stringify(data));
    },

    async getUserData(userId: string): Promise<{ profile: BusinessProfile, cards: ActionCardData[] } | null> {
        await delay(300);
        const dataRaw = localStorage.getItem(`${DATA_PREFIX}${userId}`);
        return dataRaw ? JSON.parse(dataRaw) : null;
    }
};