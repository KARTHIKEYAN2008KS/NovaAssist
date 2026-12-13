import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { faqApi } from '../services/api';

const FaqContext = createContext(null);

export function FaqProvider({ children }) {
  const [categories, setCategories] = useState([]);
  const [faqs, setFaqs] = useState([]);
  const [adminData, setAdminData] = useState({
    unanswered: [],
    tickets: [],
    stats: null
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [dataMode, setDataMode] = useState('api');

  // Global UI states for Chatbot & Contact Support Modal
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [queuedChatQuestion, setQueuedChatQuestion] = useState(null);
  const [isSupportOpen, setIsSupportOpen] = useState(false);
  const [supportPrefill, setSupportPrefill] = useState('');

  const refreshPublic = useCallback(async () => {
    try {
      setError(null);
      const { data, mode } = await faqApi.fetchAll();
      setCategories(data.categories || []);
      setFaqs(data.faqs || []);
      setDataMode(mode);
    } catch (err) {
      setError(err.message || 'Failed to load FAQ data.');
    } finally {
      setLoading(false);
    }
  }, []);

  const refreshAdmin = useCallback(async () => {
    try {
      const { data, mode } = await faqApi.fetchAdminData();
      setAdminData(data);
      setDataMode(mode);
    } catch (err) {
      setError(err.message || 'Failed to load admin analytics.');
    }
  }, []);

  useEffect(() => {
    refreshPublic();
  }, [refreshPublic]);

  const askInChat = useCallback((question) => {
    setIsChatOpen(true);
    if (question && question.trim()) {
      setQueuedChatQuestion({ text: question.trim(), id: Date.now() });
    }
  }, []);

  const clearQueuedQuestion = useCallback(() => {
    setQueuedChatQuestion(null);
  }, []);

  const openSupport = useCallback((prefillMessage = '') => {
    setSupportPrefill(prefillMessage);
    setIsSupportOpen(true);
  }, []);

  const closeSupport = useCallback(() => {
    setIsSupportOpen(false);
    setSupportPrefill('');
  }, []);

  return (
    <FaqContext.Provider
      value={{
        categories,
        faqs,
        adminData,
        loading,
        error,
        dataMode,
        refreshPublic,
        refreshAdmin,
        isChatOpen,
        setIsChatOpen,
        queuedChatQuestion,
        askInChat,
        clearQueuedQuestion,
        isSupportOpen,
        supportPrefill,
        openSupport,
        closeSupport
      }}
    >
      {children}
    </FaqContext.Provider>
  );
}

export function useFaq() {
  const ctx = useContext(FaqContext);
  if (!ctx) throw new Error('useFaq must be used within FaqProvider');
  return ctx;
}
