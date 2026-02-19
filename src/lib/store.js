'use client';
// Global state management using React context — loads data from API
import { createContext, useContext, useReducer, useEffect } from 'react';

const AppContext = createContext();

const emptyUser = {
  id: '',
  name: '',
  email: '',
  avatar: null,
  role: 'user',
  targetRole: '',
  experienceLevel: 'Mid-Level',
  xp: 0,
  level: 1,
  streak: 0,
  totalSessions: 0,
  avgScore: 0,
  joinedDate: '',
};

const initialState = {
  user: emptyUser,
  sessions: [],
  categoryScores: {},
  weeklyScores: [],
  unlockedAchievements: [],
  scheduledSessions: [],
  bookmarkedQuestions: [],
  chatHistory: [],
  currentInterview: null,
  notifications: [],
  sidebarOpen: true,
  theme: typeof window !== 'undefined' ? (localStorage.getItem('interviewai-theme') || 'dark') : 'dark',
  loading: true,
  authenticated: false,
};

function appReducer(state, action) {
  switch (action.type) {
    case 'LOAD_USER_DATA':
      return {
        ...state,
        user: { ...emptyUser, ...action.payload.user },
        sessions: action.payload.sessions || [],
        categoryScores: action.payload.user?.categoryScores || {},
        weeklyScores: action.payload.user?.weeklyScores || [],
        unlockedAchievements: action.payload.user?.unlockedAchievements || [],
        scheduledSessions: action.payload.user?.scheduledSessions || [],
        bookmarkedQuestions: action.payload.user?.bookmarkedQuestions || [],
        loading: false,
        authenticated: true,
      };
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    case 'SET_UNAUTHENTICATED':
      return { ...initialState, loading: false, authenticated: false };
    case 'SET_USER':
    case 'UPDATE_USER':
      return { ...state, user: { ...state.user, ...action.payload } };
    case 'ADD_SESSION':
      return {
        ...state,
        sessions: [action.payload, ...state.sessions],
        user: {
          ...state.user,
          totalSessions: state.user.totalSessions + 1,
        },
      };
    case 'UPDATE_STATS':
      return {
        ...state,
        user: { ...state.user, ...action.payload },
      };
    case 'UPDATE_XP':
      return { ...state, user: { ...state.user, xp: state.user.xp + action.payload } };
    case 'TOGGLE_BOOKMARK': {
      const q = action.payload;
      const bm = state.bookmarkedQuestions.includes(q)
        ? state.bookmarkedQuestions.filter(id => id !== q)
        : [...state.bookmarkedQuestions, q];
      return { ...state, bookmarkedQuestions: bm };
    }
    case 'ADD_CHAT_MESSAGE':
      return { ...state, chatHistory: [...state.chatHistory, action.payload] };
    case 'SET_CHAT_HISTORY':
      return { ...state, chatHistory: action.payload };
    case 'UNLOCK_ACHIEVEMENT': {
      if (state.unlockedAchievements.includes(action.payload)) return state;
      return { ...state, unlockedAchievements: [...state.unlockedAchievements, action.payload] };
    }
    case 'ADD_SCHEDULED_SESSION':
      return { ...state, scheduledSessions: [...state.scheduledSessions, action.payload] };
    case 'REMOVE_SCHEDULED_SESSION':
      return { ...state, scheduledSessions: state.scheduledSessions.filter(s => s.id !== action.payload) };
    case 'MARK_NOTIFICATION_READ':
      return { ...state, notifications: state.notifications.map(n => n.id === action.payload ? { ...n, read: true } : n) };
    case 'ADD_NOTIFICATION':
      return { ...state, notifications: [action.payload, ...state.notifications] };
    case 'TOGGLE_SIDEBAR':
      return { ...state, sidebarOpen: !state.sidebarOpen };
    case 'SET_CURRENT_INTERVIEW':
      return { ...state, currentInterview: action.payload };
    case 'SET_THEME': {
      const theme = action.payload;
      if (typeof window !== 'undefined') {
        localStorage.setItem('interviewai-theme', theme);
        document.documentElement.setAttribute('data-theme', theme);
      }
      return { ...state, theme };
    }
    case 'LOGOUT':
      return { ...initialState, loading: false, authenticated: false };
    default:
      return state;
  }
}

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  // Apply theme on mount
  useEffect(() => {
    const savedTheme = localStorage.getItem('interviewai-theme') || 'dark';
    document.documentElement.setAttribute('data-theme', savedTheme);
    if (state.theme !== savedTheme) {
      dispatch({ type: 'SET_THEME', payload: savedTheme });
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Load user data from API on mount
  useEffect(() => {
    async function loadUserData() {
      try {
        const res = await fetch('/api/auth/me');
        if (res.ok) {
          const data = await res.json();
          dispatch({ type: 'LOAD_USER_DATA', payload: data });
        } else {
          dispatch({ type: 'SET_UNAUTHENTICATED' });
        }
      } catch {
        dispatch({ type: 'SET_UNAUTHENTICATED' });
      }
    }
    loadUserData();
  }, []);

  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
}
