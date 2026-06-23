import { useState, useCallback } from 'react';
import { useNoteStore } from '../store/useNoteStore';
import { convertToNote, suggestLinks, type AILinkSuggestion } from '../lib/ai';
import type { AIConvertResult } from '../types';

interface UseAIResult {
  isLoading: boolean;
  error: string | null;
  convert: (rawText: string) => Promise<AIConvertResult | null>;
  findLinks: (
    source: { title: string; content: string },
    candidates: Array<{ id: string; title: string; content: string }>,
  ) => Promise<AILinkSuggestion[]>;
  clearError: () => void;
}

/** Claude API çağrılarını sarmalayan hook: yükleme/hata durumu yönetir. */
export function useAI(): UseAIResult {
  const apiKey = useNoteStore((s) => s.settings.apiKey);
  const model = useNoteStore((s) => s.settings.model);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const ensureKey = useCallback((): boolean => {
    if (!apiKey.trim()) {
      setError(
        'API anahtarı bulunamadı. Ayarlar bölümünden Anthropic API anahtarınızı girin.',
      );
      return false;
    }
    return true;
  }, [apiKey]);

  const convert = useCallback(
    async (rawText: string): Promise<AIConvertResult | null> => {
      setError(null);
      if (!ensureKey()) return null;
      if (!rawText.trim()) {
        setError('Dönüştürülecek metin boş.');
        return null;
      }
      setIsLoading(true);
      try {
        return await convertToNote(apiKey, model, rawText);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Bilinmeyen bir hata oluştu.');
        return null;
      } finally {
        setIsLoading(false);
      }
    },
    [apiKey, model, ensureKey],
  );

  const findLinks = useCallback(
    async (
      source: { title: string; content: string },
      candidates: Array<{ id: string; title: string; content: string }>,
    ): Promise<AILinkSuggestion[]> => {
      setError(null);
      if (!ensureKey()) return [];
      setIsLoading(true);
      try {
        return await suggestLinks(apiKey, model, source, candidates);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Bilinmeyen bir hata oluştu.');
        return [];
      } finally {
        setIsLoading(false);
      }
    },
    [apiKey, model, ensureKey],
  );

  const clearError = useCallback(() => setError(null), []);

  return { isLoading, error, convert, findLinks, clearError };
}
