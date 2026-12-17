-- CreateEnum
CREATE TYPE "ScdSpeakerKind" AS ENUM ('KEYNOTE', 'SESSION', 'PANELLIST', 'MODERATOR', 'JUDGE', 'HOST');

-- CreateEnum
CREATE TYPE "VolunteerScope" AS ENUM ('GROUP', 'SCD');

-- AlterTable
ALTER TABLE "SiteSettings" ADD COLUMN     "scdTheme" TEXT;

-- AlterTable
ALTER TABLE "ScdSpeaker" ADD COLUMN     "bio" TEXT,
ADD COLUMN     "kind" "ScdSpeakerKind" NOT NULL DEFAULT 'SESSION',
ADD COLUMN     "photoUrl" TEXT,
ADD COLUMN     "sessionTitle" TEXT;

-- AlterTable
ALTER TABLE "VolunteerTeam" ADD COLUMN     "headcount" INTEGER,
ADD COLUMN     "scope" "VolunteerScope" NOT NULL DEFAULT 'GROUP';
