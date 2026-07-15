-- Chat-to-Text module: speech conversation, transcript, and message tables

CREATE TYPE "SpeechTranscriptStatus" AS ENUM ('PENDING', 'PROCESSING', 'COMPLETED', 'FAILED');
CREATE TYPE "SpeechMessageType" AS ENUM ('USER', 'ASSISTANT', 'SYSTEM', 'NOTIFICATION');

CREATE TABLE "speech_conversations" (
    "id" TEXT NOT NULL,
    "userId" TEXT,
    "title" TEXT,
    "description" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "speech_conversations_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "speech_transcripts" (
    "id" TEXT NOT NULL,
    "conversationId" TEXT NOT NULL,
    "audioUrl" TEXT,
    "videoUrl" TEXT,
    "duration" INTEGER,
    "rawText" TEXT,
    "normalizedText" TEXT,
    "language" TEXT NOT NULL DEFAULT 'en',
    "confidence" DOUBLE PRECISION,
    "provider" TEXT,
    "processingTime" INTEGER,
    "status" "SpeechTranscriptStatus" NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "speech_transcripts_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "speech_messages" (
    "id" TEXT NOT NULL,
    "conversationId" TEXT NOT NULL,
    "transcriptId" TEXT,
    "content" TEXT NOT NULL,
    "type" "SpeechMessageType" NOT NULL DEFAULT 'USER',
    "sender" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "speech_messages_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "speech_conversations_userId_idx" ON "speech_conversations"("userId");
CREATE INDEX "speech_transcripts_conversationId_idx" ON "speech_transcripts"("conversationId");
CREATE INDEX "speech_transcripts_status_idx" ON "speech_transcripts"("status");
CREATE INDEX "speech_messages_conversationId_idx" ON "speech_messages"("conversationId");
CREATE INDEX "speech_messages_transcriptId_idx" ON "speech_messages"("transcriptId");

ALTER TABLE "speech_conversations" ADD CONSTRAINT "speech_conversations_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "speech_transcripts" ADD CONSTRAINT "speech_transcripts_conversationId_fkey" FOREIGN KEY ("conversationId") REFERENCES "speech_conversations"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "speech_messages" ADD CONSTRAINT "speech_messages_conversationId_fkey" FOREIGN KEY ("conversationId") REFERENCES "speech_conversations"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "speech_messages" ADD CONSTRAINT "speech_messages_transcriptId_fkey" FOREIGN KEY ("transcriptId") REFERENCES "speech_transcripts"("id") ON DELETE SET NULL ON UPDATE CASCADE;
