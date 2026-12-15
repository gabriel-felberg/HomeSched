import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { clientSchema, clientUpdateSchema, schedSchema } from "../lib/validation";
import { cityFallbackQuery, citySearchQuery, neighborhoodFallbackQuery } from "../lib/geocoding";

test("client validation trims names and accepts optional contact fields", () => {
  const result = clientSchema.safeParse({ name: "  Ana Lima  ", email: "", phone: "", address: "", notes: "" });
  assert.equal(result.success, true);
  if (result.success) assert.equal(result.data.name, "Ana Lima");
});

test("client validation rejects short names and malformed email", () => {
  assert.equal(clientSchema.safeParse({ name: "A" }).success, false);
  assert.equal(clientSchema.safeParse({ name: "Ana", email: "not-an-email" }).success, false);
});

test("client update requires at least one valid field", () => {
  assert.equal(clientUpdateSchema.safeParse({}).success, false);
  assert.equal(clientUpdateSchema.safeParse({ name: "Ana Souza" }).success, true);
});

test("client validation accepts coordinate pairs only within geographic bounds", () => {
  const valid = clientSchema.safeParse({ name: "Ana Lima", latitude: "-20.67", longitude: "-40.50" });
  assert.equal(valid.success, true);
  if (valid.success) assert.equal(valid.data.latitude, -20.67);
  assert.equal(clientSchema.safeParse({ name: "Ana Lima", latitude: "91", longitude: "0" }).success, false);
});

test("schedule validation accepts a valid range and defaults status", () => {
  const result = schedSchema.safeParse({
    title: "Limpeza residencial",
    clientId: "client-1",
    startAt: "2026-12-15T12:00:00.000Z",
    endAt: "2026-12-15T14:00:00.000Z"
  });
  assert.equal(result.success, true);
  if (result.success) assert.equal(result.data.status, "PENDING");
});

test("schedule validation rejects an end before the start and invalid status", () => {
  const schedule = {
    title: "Limpeza residencial", clientId: "client-1",
    startAt: "2026-12-15T14:00:00.000Z", endAt: "2026-12-15T12:00:00.000Z"
  };
  assert.equal(schedSchema.safeParse(schedule).success, false);
  assert.equal(schedSchema.safeParse({ ...schedule, endAt: "2026-12-15T15:00:00.000Z", status: "UNKNOWN" }).success, false);
});

test("account ownership migration adds nullable ownership without deleting data", () => {
  const migration = readFileSync("prisma/migrations/20261214000001_account_ownership/migration.sql", "utf8");
  assert.match(migration, /ADD COLUMN "ownerId" TEXT;/);
  assert.match(migration, /ADD COLUMN "authId" TEXT;/);
  assert.doesNotMatch(migration, /\b(?:DROP|TRUNCATE)\s+(?:TABLE|COLUMN)\b|\bDELETE\s+FROM\b/i);
});

test("legacy records are assigned only when there is one internal account", () => {
  const migration = readFileSync("prisma/migrations/20261214000001_account_ownership/migration.sql", "utf8");
  assert.equal((migration.match(/SELECT COUNT\(\*\) FROM "User"\) = 1/g) ?? []).length, 2);
  assert.match(migration, /UPDATE "Client"[\s\S]*WHERE "ownerId" IS NULL/);
  assert.match(migration, /UPDATE "Sched"[\s\S]*WHERE "ownerId" IS NULL/);
});

test("city fallback extracts an explicit Brazilian city and state without the street", () => {
  assert.equal(cityFallbackQuery("Rua Exemplo, 100, Centro, Guarapari - ES, 29217000, Brasil"), "Guarapari, ES, Brasil");
  assert.equal(cityFallbackQuery("Rua Exemplo, 100 - Guarapari"), "Guarapari, Brasil");
  assert.equal(cityFallbackQuery("Rua Exemplo, Centro, Brasil"), null);
});

test("neighborhood fallback keeps the neighborhood and city but omits street and house number", () => {
  assert.equal(neighborhoodFallbackQuery("Rua Exemplo, 100, Santa Rosa, Guarapari - ES, 29217000, Brasil"), "Santa Rosa, Guarapari, ES, Brasil");
  assert.equal(neighborhoodFallbackQuery("Rua Exemplo, 100 - Guarapari"), null);
});

test("map centering accepts only city and state, not a full home address", () => {
  assert.equal(citySearchQuery("Guarapari - es"), "Guarapari, ES, Brasil");
  assert.equal(citySearchQuery("Guarapari, ES"), "Guarapari, ES, Brasil");
  assert.equal(citySearchQuery("Rua Exemplo, 100, Guarapari - ES"), null);
});
