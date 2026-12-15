-- Store a manually confirmed map point without replacing the written address.
ALTER TABLE "Client" ADD COLUMN "latitude" DOUBLE PRECISION;
ALTER TABLE "Client" ADD COLUMN "longitude" DOUBLE PRECISION;
