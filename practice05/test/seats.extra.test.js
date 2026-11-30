const test = require("node:test");
const assert = require("node:assert/strict");
const { createEventRegistry } = require("../src/store");
const { availableSeats } = require("../src/seats");

const event = { id: "e", title: "Семінар", capacity: 4, registrationClosesAt: "2026-10-20T18:00:00Z" };

test("availableSeats: черга очікування не зменшує вільні місця", () => {
  const registry = createEventRegistry(event);
  registry.registered.push({ email: "a@kpefk.ua", fullName: "А А" });
  registry.waitlist.push(
    { email: "b@kpefk.ua", fullName: "Б Б" },
    { email: "c@kpefk.ua", fullName: "В В" },
  );

  assert.equal(availableSeats(registry), 3);
});

test("availableSeats: за кількості зареєстрованих понад місткість повертає 0", () => {
  const registry = createEventRegistry({ ...event, capacity: 2 });
  registry.registered.push(
    { email: "a@kpefk.ua", fullName: "А А" },
    { email: "b@kpefk.ua", fullName: "Б Б" },
    { email: "c@kpefk.ua", fullName: "В В" },
  );

  assert.equal(availableSeats(registry), 0);
});
