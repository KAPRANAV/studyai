import { useState, useCallback } from 'react';
import api from '@/lib/api';
import toast from 'react-hot-toast';

export function useAI() {
  const [loading, setLoading] = useState(false);

  const generateNotes = useCallback(async (docId) => {
    setLoading(true);
    try {
      const res = await api.post(`/ai/notes/${docId}`, null, { timeout: 60000 });
      return res.data.smartNote || res.data.notes;
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to generate notes');
      throw error;
    } finally {
      setLoading(false);
    }
  }, []);

  const generateQuiz = useCallback(async (docId, numQuestions = 10) => {
    setLoading(true);
    try {
      const res = await api.post(`/ai/quiz/${docId}`, { numQuestions }, { timeout: 60000 });
      return res.data.quiz;
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to generate quiz');
      throw error;
    } finally {
      setLoading(false);
    }
  }, []);

  const chat = useCallback(async (docId, message) => {
    try {
      const res = await api.post(`/ai/chat/${docId}`, { message }, { timeout: 60000 });
      return res.data;
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to get response');
      throw error;
    }
  }, []);

  const generateFlashcards = useCallback(async (docId) => {
    setLoading(true);
    try {
      const res = await api.post(`/ai/flashcards/${docId}`, null, { timeout: 60000 });
      return res.data.flashcards;
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to generate flashcards');
      throw error;
    } finally {
      setLoading(false);
    }
  }, []);

  return { loading, generateNotes, generateQuiz, chat, generateFlashcards };
}
