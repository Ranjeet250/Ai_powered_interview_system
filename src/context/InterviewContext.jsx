import { createContext, useContext, useReducer } from 'react';

const InterviewContext = createContext(null);
const InterviewDispatchContext = createContext(null);

const initialState = {
  // Config
  apiKey: '',
  domain: '',
  personality: '',
  difficulty: 'moderate',

  // Interview state
  status: 'setup', // setup | interviewing | complete
  messages: [],
  conversationHistory: [], // Gemini API format
  systemPrompt: '',
  questionNumber: 0,
  scores: [],
  totalQuestions: 7,

  // Timer
  timerDuration: 300, // seconds (5 min default)
  timerRemaining: 300,
  timerRunning: false,

  // Voice
  isSpeaking: false,
  isListening: false,
  speakerEnabled: true,

  // Report
  report: null,

  // Loading
  isLoading: false,
  error: null,
};

function interviewReducer(state, action) {
  switch (action.type) {
    case 'SET_CONFIG':
      return { ...state, ...action.payload };

    case 'START_INTERVIEW':
      return {
        ...state,
        status: 'interviewing',
        messages: [],
        conversationHistory: action.payload.conversationHistory || [],
        systemPrompt: action.payload.systemPrompt || '',
        questionNumber: 1,
        scores: [],
        timerRemaining: state.timerDuration,
        timerRunning: true,
        error: null,
      };

    case 'ADD_MESSAGE':
      return {
        ...state,
        messages: [...state.messages, action.payload],
      };

    case 'UPDATE_CONVERSATION_HISTORY':
      return {
        ...state,
        conversationHistory: action.payload,
      };

    case 'ADD_SCORE':
      return {
        ...state,
        scores: [...state.scores, action.payload],
        questionNumber: state.questionNumber + 1,
      };

    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };

    case 'SET_ERROR':
      return { ...state, error: action.payload, isLoading: false };

    case 'SET_SPEAKING':
      return { ...state, isSpeaking: action.payload };

    case 'SET_LISTENING':
      return { ...state, isListening: action.payload };

    case 'TOGGLE_SPEAKER':
      return { ...state, speakerEnabled: !state.speakerEnabled };

    case 'TICK_TIMER':
      return {
        ...state,
        timerRemaining: Math.max(0, state.timerRemaining - 1),
      };

    case 'STOP_TIMER':
      return { ...state, timerRunning: false };

    case 'COMPLETE_INTERVIEW':
      return {
        ...state,
        status: 'complete',
        timerRunning: false,
        report: action.payload,
        isLoading: false,
      };

    case 'RESET':
      return { ...initialState };

    default:
      return state;
  }
}

export function InterviewProvider({ children }) {
  const [state, dispatch] = useReducer(interviewReducer, initialState);

  return (
    <InterviewContext.Provider value={state}>
      <InterviewDispatchContext.Provider value={dispatch}>
        {children}
      </InterviewDispatchContext.Provider>
    </InterviewContext.Provider>
  );
}

export function useInterview() {
  return useContext(InterviewContext);
}

export function useInterviewDispatch() {
  return useContext(InterviewDispatchContext);
}
