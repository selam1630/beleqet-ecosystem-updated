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
      <nav className="border-b border-gray-200 bg-white transition-colors duration-300 dark:border-gray-700 dark:bg-gray-800">
        <div className="container-page">
          <div className="flex h-16 items-center justify-between">
            <Link href="/" className="flex items-center space-x-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-purple-600">
                <span className="text-lg font-bold text-white">B</span>
              </div>
              <span className="text-xl font-bold text-gray-900 dark:text-white">Beleqet</span>
            </Link>
            <div className="flex items-center gap-4">
              <span className="text-gray-600 dark:text-gray-400">Speech-to-Text</span>
              <ThemeToggle />
            </div>
          </div>
        </div>
      </nav>

      <main className="min-h-screen bg-gradient-to-b from-blue-50 to-white py-12 transition-colors duration-300 dark:from-gray-800 dark:to-gray-900">
        <div className="container-page max-w-4xl">
          <div className="mb-12">
            <h1 className="mb-4 text-4xl font-bold text-gray-900 dark:text-white">
              Speech-to-Text
            </h1>
            <p className="text-lg text-gray-600 dark:text-gray-400">
              Record audio and convert it to text with AI
            </p>
          </div>

          {error && (
            <div className="mb-6 flex items-center justify-between rounded-lg border border-red-200 bg-red-50 p-4 text-red-700 dark:border-red-800 dark:bg-red-900/20 dark:text-red-400">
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

          <div className="stt-card mb-8">
            <h2 className="mb-6 text-2xl font-semibold text-gray-900 dark:text-white">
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
                  className="stt-input-field flex-1"
                  placeholder="Paste an existing conversation ID"
                  aria-describedby="conversation-id-help"
                />
                <button
                  type="button"
                  onClick={() => void createConversation()}
                  disabled={isRecording || isLoading}
                  className="stt-btn-secondary whitespace-nowrap"
                >
                  New Conversation
                </button>
              </div>
              <p id="conversation-id-help" className="mt-2 text-sm text-gray-600 dark:text-gray-400">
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
                className="stt-input-field"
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
                  className="stt-btn-primary px-8 py-3 text-lg"
                >
                  🎤 Start Recording
                </button>
              ) : (
                <button
                  id="btn-stop-recording"
                  onClick={handleStopRecording}
                  className="stt-btn-primary bg-red-600 px-8 py-3 text-lg hover:bg-red-700 active:bg-red-800"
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
              <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400">
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-blue-600 border-t-transparent dark:border-blue-400" />
                Processing audio...
              </div>
            )}
          </div>

          <div>
            <h2 className="mb-6 text-2xl font-semibold text-gray-900 dark:text-white">
              Transcripts ({transcripts.length})
            </h2>

            {transcripts.length === 0 ? (
              <div className="stt-card py-12 text-center">
                <p className="text-lg text-gray-600 dark:text-gray-400">
                  No transcripts yet. Start recording to create one!
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {transcripts.map((transcript) => (
                  <div key={transcript.id} className="stt-card transition-all duration-300 hover:shadow-lg">
                    <div className="mb-4 flex items-start justify-between">
                      <div className="flex-1">
                        <div className="mb-2 flex items-center gap-2">
                          <span className="rounded bg-green-100 px-2 py-1 text-sm font-medium text-green-700 dark:bg-green-900/30 dark:text-green-400">
                            {transcript.status}
                          </span>
                          <span className="text-sm text-gray-500 dark:text-gray-400">
                            {new Date(transcript.createdAt).toLocaleString()}
                          </span>
                          <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
                            [{transcript.language.toUpperCase()}]
                          </span>
                        </div>
                      </div>

                      <div className="flex gap-2">
                        <button
                          onClick={() => copyToClipboard(transcript.normalizedText ?? '')}
                          className="rounded-lg p-2 transition-colors hover:bg-gray-100 dark:hover:bg-gray-700"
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
                      <h4 className="mb-2 text-sm font-semibold text-gray-700 dark:text-gray-300">
                        Raw Text:
                      </h4>
                      <p className="rounded bg-gray-50 p-3 text-sm text-gray-600 dark:bg-gray-800 dark:text-gray-400">
                        {transcript.rawText ?? 'No raw text available.'}
                      </p>
                    </div>

                    <div>
                      <h4 className="mb-2 text-sm font-semibold text-gray-700 dark:text-gray-300">
                        Normalized Text:
                      </h4>
                      <p className="rounded bg-blue-50 p-3 text-sm text-gray-700 dark:bg-blue-900/20 dark:text-gray-200">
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
