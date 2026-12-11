-- Aturan yang tidak bisa dinyatakan di schema.prisma. Angka batas harus sama
-- dengan src/lib/limits.ts. Aplikasi tetap memvalidasi dulu; ini jaring pengaman.

ALTER TABLE "users"
  ADD CONSTRAINT "users_username_format" CHECK ("username" ~ '^[a-z0-9_]{3,20}$'),
  ADD CONSTRAINT "users_email_lowercase" CHECK ("email" = lower("email"));

ALTER TABLE "posts"
  ADD CONSTRAINT "posts_quote_has_source" CHECK (
    "type" <> 'quote' OR ("source_note" IS NOT NULL AND btrim("source_note") <> '')
  ),
  ADD CONSTRAINT "posts_title_rule" CHECK (
    ("type" = 'quote' AND "title" IS NULL)
    OR ("type" <> 'quote' AND "title" IS NOT NULL AND btrim("title") <> '' AND char_length("title") <= 100)
  ),
  ADD CONSTRAINT "posts_body_length" CHECK (
    btrim("body") <> '' AND char_length("body") <= (
      CASE "type" WHEN 'quote' THEN 280 WHEN 'poem' THEN 3000 ELSE 10000 END
    )
  ),
  ADD CONSTRAINT "posts_source_length" CHECK ("source_note" IS NULL OR char_length("source_note") <= 120),
  ADD CONSTRAINT "posts_tags_limit" CHECK (cardinality("tags") <= 5);

ALTER TABLE "follows"
  ADD CONSTRAINT "follows_no_self" CHECK ("follower_id" <> "following_id");

ALTER TABLE "threads"
  ADD CONSTRAINT "threads_title_length" CHECK (btrim("title") <> '' AND char_length("title") <= 120),
  ADD CONSTRAINT "threads_body_length" CHECK (btrim("body") <> '' AND char_length("body") <= 3000);

-- Tepat satu target: tulisan atau topik.
ALTER TABLE "comments"
  ADD CONSTRAINT "comments_one_target" CHECK (("post_id" IS NOT NULL)::int + ("thread_id" IS NOT NULL)::int = 1),
  ADD CONSTRAINT "comments_body_length" CHECK (btrim("body") <> '' AND char_length("body") <= 1000);

-- Tepat satu target: tulisan, tanggapan, atau topik.
ALTER TABLE "reports"
  ADD CONSTRAINT "reports_one_target" CHECK (
    ("post_id" IS NOT NULL)::int + ("comment_id" IS NOT NULL)::int + ("thread_id" IS NOT NULL)::int = 1
  ),
  ADD CONSTRAINT "reports_note_length" CHECK (char_length("note") <= 300);
