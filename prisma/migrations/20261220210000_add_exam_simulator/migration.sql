-- CreateEnum
CREATE TYPE "ExamQuestionType" AS ENUM ('SINGLE_CHOICE', 'MULTIPLE_RESPONSE');

-- CreateEnum
CREATE TYPE "ExamMode" AS ENUM ('PRACTICE', 'EXAM');

-- CreateEnum
CREATE TYPE "ExamAttemptStatus" AS ENUM ('IN_PROGRESS', 'SUBMITTED', 'EXPIRED', 'TERMINATED');

-- CreateEnum
CREATE TYPE "ExamIntegrityEventType" AS ENUM ('TAB_SWITCH', 'WINDOW_BLUR', 'FULLSCREEN_EXIT', 'COPY_ATTEMPT', 'CONTEXT_MENU', 'DEVTOOLS_SHORTCUT', 'PRINT_ATTEMPT');

-- CreateTable
CREATE TABLE "ExamTrack" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "certLevel" "CertLevel" NOT NULL DEFAULT 'FOUNDATIONAL',
    "description" TEXT,
    "defaultDurationMinutes" INTEGER NOT NULL DEFAULT 90,
    "defaultPassingScorePct" INTEGER NOT NULL DEFAULT 70,
    "defaultQuestionCount" INTEGER NOT NULL DEFAULT 65,
    "order" INTEGER NOT NULL DEFAULT 0,
    "updatedBy" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ExamTrack_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ExamDomain" (
    "id" TEXT NOT NULL,
    "trackId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "weightPct" INTEGER NOT NULL DEFAULT 25,
    "order" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "ExamDomain_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ExamSet" (
    "id" TEXT NOT NULL,
    "trackId" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "durationMinutes" INTEGER NOT NULL DEFAULT 90,
    "passingScorePct" INTEGER NOT NULL DEFAULT 70,
    "questionCount" INTEGER NOT NULL DEFAULT 65,
    "allowPracticeMode" BOOLEAN NOT NULL DEFAULT true,
    "shuffleQuestions" BOOLEAN NOT NULL DEFAULT true,
    "shuffleOptions" BOOLEAN NOT NULL DEFAULT true,
    "maxIntegrityStrikes" INTEGER,
    "status" "Status" NOT NULL DEFAULT 'DRAFT',
    "order" INTEGER NOT NULL DEFAULT 0,
    "updatedBy" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ExamSet_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ExamQuestion" (
    "id" TEXT NOT NULL,
    "examSetId" TEXT NOT NULL,
    "domainId" TEXT NOT NULL,
    "prompt" TEXT NOT NULL,
    "type" "ExamQuestionType" NOT NULL DEFAULT 'SINGLE_CHOICE',
    "selectCount" INTEGER NOT NULL DEFAULT 1,
    "explanation" TEXT NOT NULL,
    "referenceUrl" TEXT,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "order" INTEGER NOT NULL DEFAULT 0,
    "updatedBy" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ExamQuestion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ExamOption" (
    "id" TEXT NOT NULL,
    "questionId" TEXT NOT NULL,
    "text" TEXT NOT NULL,
    "isCorrect" BOOLEAN NOT NULL DEFAULT false,
    "explanation" TEXT,
    "order" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "ExamOption_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ExamTrackAccess" (
    "id" TEXT NOT NULL,
    "trackId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "grantedBy" TEXT NOT NULL,
    "note" TEXT,
    "expiresAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ExamTrackAccess_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ExamAttempt" (
    "id" TEXT NOT NULL,
    "examSetId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "mode" "ExamMode" NOT NULL,
    "status" "ExamAttemptStatus" NOT NULL DEFAULT 'IN_PROGRESS',
    "domainFilterId" TEXT,
    "questionOrder" TEXT[],
    "optionOrder" JSONB NOT NULL,
    "totalQuestions" INTEGER NOT NULL,
    "answeredCount" INTEGER NOT NULL DEFAULT 0,
    "correctCount" INTEGER,
    "scorePct" INTEGER,
    "scaledScore" INTEGER,
    "passed" BOOLEAN,
    "integrityFlagsCount" INTEGER NOT NULL DEFAULT 0,
    "majorStrikesCount" INTEGER NOT NULL DEFAULT 0,
    "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiresAt" TIMESTAMP(3),
    "submittedAt" TIMESTAMP(3),
    "durationSec" INTEGER,

    CONSTRAINT "ExamAttempt_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ExamResponse" (
    "id" TEXT NOT NULL,
    "attemptId" TEXT NOT NULL,
    "questionId" TEXT NOT NULL,
    "selectedOptionIds" TEXT[],
    "struckOptionIds" TEXT[],
    "flagged" BOOLEAN NOT NULL DEFAULT false,
    "isCorrect" BOOLEAN,
    "checkedAt" TIMESTAMP(3),
    "timeSpentSec" INTEGER NOT NULL DEFAULT 0,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ExamResponse_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ExamIntegrityEvent" (
    "id" TEXT NOT NULL,
    "attemptId" TEXT NOT NULL,
    "type" "ExamIntegrityEventType" NOT NULL,
    "questionIndex" INTEGER,
    "detail" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ExamIntegrityEvent_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "ExamTrack_slug_key" ON "ExamTrack"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "ExamTrack_code_key" ON "ExamTrack"("code");

-- CreateIndex
CREATE INDEX "ExamDomain_trackId_order_idx" ON "ExamDomain"("trackId", "order");

-- CreateIndex
CREATE UNIQUE INDEX "ExamDomain_trackId_name_key" ON "ExamDomain"("trackId", "name");

-- CreateIndex
CREATE UNIQUE INDEX "ExamSet_slug_key" ON "ExamSet"("slug");

-- CreateIndex
CREATE INDEX "ExamSet_trackId_status_idx" ON "ExamSet"("trackId", "status");

-- CreateIndex
CREATE INDEX "ExamQuestion_examSetId_active_idx" ON "ExamQuestion"("examSetId", "active");

-- CreateIndex
CREATE INDEX "ExamQuestion_domainId_idx" ON "ExamQuestion"("domainId");

-- CreateIndex
CREATE INDEX "ExamOption_questionId_order_idx" ON "ExamOption"("questionId", "order");

-- CreateIndex
CREATE INDEX "ExamTrackAccess_userId_idx" ON "ExamTrackAccess"("userId");

-- CreateIndex
CREATE INDEX "ExamTrackAccess_trackId_idx" ON "ExamTrackAccess"("trackId");

-- CreateIndex
CREATE UNIQUE INDEX "ExamTrackAccess_trackId_userId_key" ON "ExamTrackAccess"("trackId", "userId");

-- CreateIndex
CREATE INDEX "ExamAttempt_userId_startedAt_idx" ON "ExamAttempt"("userId", "startedAt");

-- CreateIndex
CREATE INDEX "ExamAttempt_examSetId_status_idx" ON "ExamAttempt"("examSetId", "status");

-- CreateIndex
CREATE INDEX "ExamAttempt_userId_examSetId_idx" ON "ExamAttempt"("userId", "examSetId");

-- CreateIndex
CREATE INDEX "ExamResponse_attemptId_idx" ON "ExamResponse"("attemptId");

-- CreateIndex
CREATE INDEX "ExamResponse_questionId_idx" ON "ExamResponse"("questionId");

-- CreateIndex
CREATE UNIQUE INDEX "ExamResponse_attemptId_questionId_key" ON "ExamResponse"("attemptId", "questionId");

-- CreateIndex
CREATE INDEX "ExamIntegrityEvent_attemptId_createdAt_idx" ON "ExamIntegrityEvent"("attemptId", "createdAt");

-- AddForeignKey
ALTER TABLE "ExamDomain" ADD CONSTRAINT "ExamDomain_trackId_fkey" FOREIGN KEY ("trackId") REFERENCES "ExamTrack"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ExamSet" ADD CONSTRAINT "ExamSet_trackId_fkey" FOREIGN KEY ("trackId") REFERENCES "ExamTrack"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ExamQuestion" ADD CONSTRAINT "ExamQuestion_examSetId_fkey" FOREIGN KEY ("examSetId") REFERENCES "ExamSet"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ExamQuestion" ADD CONSTRAINT "ExamQuestion_domainId_fkey" FOREIGN KEY ("domainId") REFERENCES "ExamDomain"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ExamOption" ADD CONSTRAINT "ExamOption_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES "ExamQuestion"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ExamTrackAccess" ADD CONSTRAINT "ExamTrackAccess_trackId_fkey" FOREIGN KEY ("trackId") REFERENCES "ExamTrack"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ExamTrackAccess" ADD CONSTRAINT "ExamTrackAccess_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ExamAttempt" ADD CONSTRAINT "ExamAttempt_examSetId_fkey" FOREIGN KEY ("examSetId") REFERENCES "ExamSet"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ExamAttempt" ADD CONSTRAINT "ExamAttempt_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ExamResponse" ADD CONSTRAINT "ExamResponse_attemptId_fkey" FOREIGN KEY ("attemptId") REFERENCES "ExamAttempt"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ExamResponse" ADD CONSTRAINT "ExamResponse_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES "ExamQuestion"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ExamIntegrityEvent" ADD CONSTRAINT "ExamIntegrityEvent_attemptId_fkey" FOREIGN KEY ("attemptId") REFERENCES "ExamAttempt"("id") ON DELETE CASCADE ON UPDATE CASCADE;
