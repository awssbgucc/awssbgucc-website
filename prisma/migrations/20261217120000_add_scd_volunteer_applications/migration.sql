-- CreateEnum
CREATE TYPE "ScdApplicationStatus" AS ENUM ('NEW', 'SELECTED', 'WAITLISTED', 'UNSUCCESSFUL');

-- CreateEnum
CREATE TYPE "MeetupMembership" AS ENUM ('MEMBER', 'JOINED', 'NOT_YET');

-- CreateEnum
CREATE TYPE "MeetupVerification" AS ENUM ('PENDING', 'VERIFIED', 'NOT_VERIFIED');

-- AlterTable
ALTER TABLE "SiteSettings" ADD COLUMN     "scdVolunteerFormOpen" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "scdVolunteerClosesAt" TIMESTAMP(3);

-- CreateTable
CREATE TABLE "ScdVolunteerApplication" (
    "id" TEXT NOT NULL,
    "submissionKey" TEXT NOT NULL,
    "fullName" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "whatsapp" TEXT NOT NULL,
    "programme" TEXT NOT NULL,
    "level" TEXT NOT NULL,
    "residence" TEXT,
    "linkedinUrl" TEXT NOT NULL,
    "otherSocial" TEXT,
    "meetup" "MeetupMembership" NOT NULL,
    "meetupSameName" BOOLEAN,
    "meetupName" TEXT,
    "meetupVerification" "MeetupVerification" NOT NULL DEFAULT 'PENDING',
    "volunteeredBefore" BOOLEAN NOT NULL,
    "volunteerDetail" TEXT,
    "inClub" BOOLEAN NOT NULL,
    "clubName" TEXT,
    "skills" TEXT[],
    "communityJoined" TEXT[],
    "firstChoiceId" TEXT NOT NULL,
    "secondChoiceId" TEXT NOT NULL,
    "motivation" TEXT NOT NULL,
    "wantsLead" BOOLEAN NOT NULL,
    "leadExperience" TEXT,
    "portfolio" TEXT[],
    "techAreas" TEXT[],
    "agreedConduct" BOOLEAN NOT NULL,
    "agreedPrivacy" BOOLEAN NOT NULL,
    "mediaConsent" BOOLEAN NOT NULL,
    "heardFrom" TEXT,
    "status" "ScdApplicationStatus" NOT NULL DEFAULT 'NEW',
    "assignedTeamId" TEXT,
    "notes" TEXT,
    "reviewedBy" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ScdVolunteerApplication_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "ScdVolunteerApplication_submissionKey_key" ON "ScdVolunteerApplication"("submissionKey");

-- CreateIndex
CREATE UNIQUE INDEX "ScdVolunteerApplication_email_key" ON "ScdVolunteerApplication"("email");

-- CreateIndex
CREATE INDEX "ScdVolunteerApplication_createdAt_idx" ON "ScdVolunteerApplication"("createdAt");

-- CreateIndex
CREATE INDEX "ScdVolunteerApplication_status_idx" ON "ScdVolunteerApplication"("status");

-- CreateIndex
CREATE INDEX "ScdVolunteerApplication_firstChoiceId_idx" ON "ScdVolunteerApplication"("firstChoiceId");

-- CreateIndex
CREATE INDEX "ScdVolunteerApplication_secondChoiceId_idx" ON "ScdVolunteerApplication"("secondChoiceId");

-- CreateIndex
CREATE INDEX "ScdVolunteerApplication_meetup_idx" ON "ScdVolunteerApplication"("meetup");

-- AddForeignKey
ALTER TABLE "ScdVolunteerApplication" ADD CONSTRAINT "ScdVolunteerApplication_firstChoiceId_fkey" FOREIGN KEY ("firstChoiceId") REFERENCES "VolunteerTeam"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ScdVolunteerApplication" ADD CONSTRAINT "ScdVolunteerApplication_secondChoiceId_fkey" FOREIGN KEY ("secondChoiceId") REFERENCES "VolunteerTeam"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ScdVolunteerApplication" ADD CONSTRAINT "ScdVolunteerApplication_assignedTeamId_fkey" FOREIGN KEY ("assignedTeamId") REFERENCES "VolunteerTeam"("id") ON DELETE SET NULL ON UPDATE CASCADE;

