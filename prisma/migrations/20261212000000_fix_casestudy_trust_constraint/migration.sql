-- Align casestudy_trust DB constraint with ProjectsService.publicWhere() and projects.visibility.ts:
-- clientApprovedAt is required only when a clientId is linked.
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'casestudy_trust') THEN
    ALTER TABLE "CaseStudy" DROP CONSTRAINT casestudy_trust;
  END IF;
  ALTER TABLE "CaseStudy" ADD CONSTRAINT casestudy_trust CHECK (
    "publishedAt" IS NULL OR (
      "isVerified" = true
      AND length(btrim(coalesce("evidenceNote", ''))) > 0
      AND ("clientId" IS NULL OR "clientApprovedAt" IS NOT NULL)
    )
  );
END $$;
