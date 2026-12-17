-- AlterTable
ALTER TABLE "Recipe" ADD COLUMN     "bakeTime" INTEGER,
ADD COLUMN     "chillTime" INTEGER,
ADD COLUMN     "contentUpdatedAt" TIMESTAMP(3),
ADD COLUMN     "freezeTime" INTEGER,
ADD COLUMN     "marinateTime" INTEGER,
ADD COLUMN     "proofTime" INTEGER,
ADD COLUMN     "restTime" INTEGER,
ADD COLUMN     "servingsUnit" TEXT,
ADD COLUMN     "timeNote" TEXT,
ADD COLUMN     "timesEstimated" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "timesReviewed" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "totalTimeMinutes" INTEGER;

-- CreateTable
CREATE TABLE "BlogCategory" (
    "id" SERIAL NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "BlogCategory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BlogPost" (
    "id" SERIAL NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "excerpt" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "imageUrl" TEXT,
    "imageAlt" TEXT,
    "categoryId" INTEGER,
    "seoTitle" TEXT,
    "metaDescription" TEXT,
    "authorName" TEXT NOT NULL DEFAULT 'Seyhan',
    "status" TEXT NOT NULL DEFAULT 'draft',
    "publishedAt" TIMESTAMP(3),
    "sources" TEXT,
    "relatedRecipes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "BlogPost_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "BlogCategory_slug_key" ON "BlogCategory"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "BlogPost_slug_key" ON "BlogPost"("slug");

-- CreateIndex
CREATE INDEX "BlogPost_status_publishedAt_idx" ON "BlogPost"("status", "publishedAt");

-- AddForeignKey
ALTER TABLE "BlogPost" ADD CONSTRAINT "BlogPost_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "BlogCategory"("id") ON DELETE SET NULL ON UPDATE CASCADE;


-- Row Level Security wie bei den anderen Tabellen (Supabase-Data-API darf die neuen Tabellen nicht öffentlich lesen).
ALTER TABLE "public"."BlogCategory" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."BlogPost" ENABLE ROW LEVEL SECURITY;
