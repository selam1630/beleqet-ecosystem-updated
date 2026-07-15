'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { ThemeToggle } from '@/components/ThemeToggle';
import {
  useTranscriptionStore,
  hydrateConversationId,
} from '@/store/transcription.store';
import { useTranscription } from '@/hooks/useTranscription';
import { SUPPORTED_LANGUAGES, type Language } from '@/lib/chat-to-text-types';

export default function ChatToTextPage() {
  const {
    conversationId,
    selectedLanguage,
    transcripts,
    isLoading,
    error,
    setConversationId,
    setSelectedLanguage,
    clearError,
    fetchTranscripts,
    deleteTranscript,
    createConversation,
  } = useTranscriptionStore();

  const { startRecording, stopRecording } = useTranscription();
  const [isRecording, setIsRecording] = useState(false);
  const [deletingIds, setDeletingIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    hydrateConversationId();
  }, []);

  useEffect(() => {
    if (conversationId.trim()) {
      void fetchTranscripts();
    }
  }, [conversationId, fetchTranscripts]);

  const handleStartRecording = useCallback(async () => {
    await startRecording();
    setIsRecording(true);
  }, [startRecording]);

  const handleStopRecording = useCallback(() => {
    stopRecording();
    setIsRecording(false);
  }, [stopRecording]);

  const handleDeleteTranscript = useCallback(
    async (id: string) => {
      if (deletingIds.has(id)) return;
      setDeletingIds((prev) => new Set(prev).add(id));
      try {
        await deleteTranscript(id);
      } finally {
        setDeletingIds((prev) => {
          const next = new Set(prev);
          next.delete(id);
          return next;
        });
      }
    },
    [deleteTranscript, deletingIds],
  );

  const copyToClipboard = useCallback((text: string) => {
    void navigator.clipboard.writeText(text);
  }, []);

  return (
    <>
      <nav className="border-b border-primary/10 bg-[#fdfcf8] shadow-sm transition-colors duration-300 dark:border-slate-700 dark:bg-[#0b1220]">
        <div className="container-page">
          <div className="flex h-16 items-center justify-between">
            <Link href="/" className="flex items-center space-x-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-purple-600">
                <span className="text-lg font-bold text-white">B</span>
              </div>
              <span className="text-xl font-bold text-ink dark:text-white">Beleqet</span>
            </Link>
            <div className="flex items-center gap-4">
              <span className="text-muted dark:text-slate-400">Speech-to-Text</span>
              <ThemeToggle />
            </div>
          </div>
        </div>
      </nav>

      <main className="min-h-screen bg-[linear-gradient(135deg,_#f7f5ef_0%,_#ffffff_45%,_#f3efe8_100%)] py-12 transition-colors duration-300 dark:bg-[linear-gradient(135deg,_#07110b_0%,_#0f1720_45%,_#111827_100%)]">
        <div className="container-page max-w-4xl">
          <div className="mb-12">
            <h1 className="mb-4 text-4xl font-bold text-ink dark:text-white">
              Speech-to-Text
            </h1>
            <p className="text-lg text-muted dark:text-slate-400">
              Record audio and convert it to text with AI
            </p>
          </div>

          {error && (
            <div className="mb-6 flex items-center justify-between rounded-2xl border border-red-200 bg-red-50 p-4 text-red-700 shadow-sm dark:border-red-800/70 dark:bg-red-950/20 dark:text-red-400">
              <span>{error}</span>
              <button
                onClick={clearError}
                className="ml-4 font-bold text-red-500 hover:text-red-700 dark:hover:text-red-300"
                aria-label="Dismiss error"
              >
                ✕
              </button>
            </div>
          )}

          <div className="mb-8 rounded-[28px] border border-primary/10 bg-white/95 p-6 shadow-[0_12px_30px_rgba(4,22,3,0.06)] transition-colors duration-300 dark:border-slate-700 dark:bg-slate-900/95 dark:shadow-[0_12px_30px_rgba(0,0,0,0.25)]">
            <h2 className="mb-6 text-2xl font-semibold text-ink dark:text-white">
              Record Audio
            </h2>

            <div className="mb-6">
              <label
                htmlFor="conversation-id"
                className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300"
              >
                Conversation ID
              </label>
              <div className="flex flex-col gap-3 sm:flex-row">
                <input
                  id="conversation-id"
                  type="text"
                  value={conversationId}
                  onChange={(event) => setConversationId(event.target.value)}
                  disabled={isRecording || isLoading}
                  className="w-full flex-1 rounded-xl border border-primary/10 bg-[#fcfcfa] px-3.5 py-3 text-sm text-ink outline-none transition focus:border-brandGreen dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  placeholder="Paste an existing conversation ID"
                  aria-describedby="conversation-id-help"
                />
                <button
                  type="button"
                  onClick={() => void createConversation()}
                  disabled={isRecording || isLoading}
                  className="whitespace-nowrap rounded-xl border border-primary/10 bg-[#fcfcfa] px-4 py-3 text-sm font-semibold text-ink transition hover:border-brandGreen hover:text-brandGreen disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                >
                  New Conversation
                </button>
              </div>
              <p id="conversation-id-help" className="mt-2 text-sm text-muted dark:text-slate-400">
                Create a new conversation or use the seeded demo ID after running prisma seed.
              </p>
            </div>

            <div className="mb-6">
              <label
                htmlFor="language-select"
                className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300"
              >
                Language
              </label>
              <select
                id="language-select"
                value={selectedLanguage}
                onChange={(e) => setSelectedLanguage(e.target.value)}
                disabled={isRecording}
                className="w-full rounded-xl border border-primary/10 bg-[#fcfcfa] px-3.5 py-3 text-sm text-ink outline-none transition focus:border-brandGreen dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              >
                {(Object.entries(SUPPORTED_LANGUAGES) as [Language, string][]).map(
                  ([code, name]) => (
                    <option key={code} value={code}>
                      {name}
                    </option>
                  ),
                )}
              </select>
            </div>

            <div className="mb-6 flex gap-4">
              {!isRecording ? (
                <button
                  id="btn-start-recording"
                  onClick={handleStartRecording}
                  disabled={isLoading}
                  className="rounded-full bg-brandGreen px-8 py-3 text-lg font-semibold text-white transition hover:bg-darkGreen disabled:cursor-not-allowed disabled:opacity-60"
                >
                  Start Recording
                </button>
              ) : (
                <button
                  id="btn-stop-recording"
                  onClick={handleStopRecording}
                  className="rounded-full bg-red-600 px-8 py-3 text-lg font-semibold text-white transition hover:bg-red-700 active:bg-red-800"
                >
                  ⏹ Stop Recording
                </button>
              )}

              {isRecording && (
                <div className="flex items-center gap-2 font-semibold text-red-600 dark:text-red-400">
                  <div className="h-3 w-3 animate-pulse rounded-full bg-red-600 dark:bg-red-400" />
                  Recording...
                </div>
              )}
            </div>

            {isLoading && (
              <div className="flex items-center gap-2 text-brandGreen dark:text-green-400">
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-blue-600 border-t-transparent dark:border-blue-400" />
                Processing audio...
              </div>
            )}
          </div>

          <div>
            <h2 className="mb-6 text-2xl font-semibold text-ink dark:text-white">
              Transcripts ({transcripts.length})
            </h2>

            {transcripts.length === 0 ? (
              <div className="rounded-[24px] border border-primary/10 bg-white/95 py-12 text-center shadow-sm dark:border-slate-700 dark:bg-slate-900/90">
                <p className="text-lg text-muted dark:text-slate-400">
                  No transcripts yet. Start recording to create one!
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {transcripts.map((transcript) => (
                  <div key={transcript.id} className="rounded-[24px] border border-primary/10 bg-white/95 p-6 shadow-[0_10px_24px_rgba(4,22,3,0.06)] transition-all duration-300 hover:shadow-lg dark:border-slate-700 dark:bg-slate-900/95 dark:shadow-[0_10px_24px_rgba(0,0,0,0.25)]">
                    <div className="mb-4 flex items-start justify-between">
                      <div className="flex-1">
                        <div className="mb-2 flex items-center gap-2">
                          <span className="rounded-full bg-green-100 px-2.5 py-1 text-sm font-medium text-green-700 dark:bg-green-900/30 dark:text-green-400">
                            {transcript.status}
                          </span>
                          <span className="text-sm text-muted dark:text-slate-400">
                            {new Date(transcript.createdAt).toLocaleString()}
                          </span>
                          <span className="text-sm font-medium text-muted dark:text-slate-400">
                            [{transcript.language.toUpperCase()}]
                          </span>
                        </div>
                      </div>

                      <div className="flex gap-2">
                        <button
                          onClick={() => copyToClipboard(transcript.normalizedText ?? '')}
                          className="rounded-lg p-2 transition-colors hover:bg-slate-100 dark:hover:bg-slate-700"
                          title="Copy to clipboard"
                          aria-label="Copy transcript to clipboard"
                        >
                          📋
                        </button>
                        <button
                          onClick={() => void handleDeleteTranscript(transcript.id)}
                          disabled={deletingIds.has(transcript.id)}
                          className="rounded-lg p-2 text-red-600 transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40 dark:text-red-400 dark:hover:bg-red-900/20"
                          title="Delete transcript"
                          aria-label="Delete transcript"
                        >
                          {deletingIds.has(transcript.id) ? '⏳' : '🗑'}
                        </button>
                      </div>
                    </div>

                    <div className="mb-4">
                      <h4 className="mb-2 text-sm font-semibold text-ink dark:text-slate-300">
                        Raw Text:
                      </h4>
                      <p className="rounded-2xl bg-[#f8f7f2] p-3 text-sm text-ink dark:bg-slate-800 dark:text-slate-300">
                        {transcript.rawText ?? 'No raw text available.'}
                      </p>
                    </div>

                    <div>
                      <h4 className="mb-2 text-sm font-semibold text-ink dark:text-slate-300">
                        Normalized Text:
                      </h4>
                      <p className="rounded-2xl bg-[#eaf7ef] p-3 text-sm text-ink dark:bg-brandGreen/20 dark:text-slate-200">
                        {transcript.normalizedText ?? 'No normalized text available.'}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </>
  );
}
