-- Testimonial trust rule: verified => evidence; public => verified + evidence + consent.
-- Preflight (§1.1B) পাস না করলে এই migration চালাবেন না — আগে conflicting রো ঠিক করুন।
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'testimonial_trust'
  ) THEN
    ALTER TABLE "Testimonial" ADD CONSTRAINT testimonial_trust CHECK (
      ("isVerified" = false OR length(btrim(coalesce("evidenceNote", ''))) > 0)
      AND ("showOnSite" = false OR (
        "isVerified" = true
        AND length(btrim(coalesce("evidenceNote", ''))) > 0
        AND "consentAt" IS NOT NULL
      ))
    );
  END IF;
END $$;
