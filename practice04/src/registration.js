/**
 * Реєструє учасника на подію або додає його до черги очікування.
 * @param {import("./store").EventRegistry} registry
 * @param {import("./store").Participant} participant
 * @param {Date} [now]
 * @returns {{ status: "registered" } | { status: "waitlisted", position: number }}
 */
function registerParticipant(registry, participant, now = new Date()) {
  if (!participant || typeof participant.email !== "string") {
    throw new TypeError("Некоректна електронна пошта");
  }

  const email = participant.email.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new TypeError("Некоректна електронна пошта");
  }

  if (typeof participant.fullName !== "string" || participant.fullName.trim() === "") {
    throw new TypeError("Вкажіть ПІБ");
  }

  if (now >= new Date(registry.event.registrationClosesAt)) {
    throw new Error("Реєстрацію закрито");
  }

  const alreadyRegistered = registry.registered.some((item) => item.email === email)
    || registry.waitlist.some((item) => item.email === email);

  if (alreadyRegistered) {
    throw new Error("Учасник уже зареєстрований");
  }

  const normalizedParticipant = {
    email,
    fullName: participant.fullName.trim(),
  };

  if (typeof participant.group === "string" && participant.group.trim() !== "") {
    normalizedParticipant.group = participant.group.trim();
  }

  if (registry.registered.length < registry.event.capacity) {
    registry.registered.push(normalizedParticipant);
    return { status: "registered" };
  }

  registry.waitlist.push(normalizedParticipant);
  return { status: "waitlisted", position: registry.waitlist.length };
}

/**
 * Скасовує реєстрацію учасника.
 * @param {import("./store").EventRegistry} registry
 * @param {string} email
 * @returns {{ promoted: import("./store").Participant | null }}
 */
function cancelRegistration(registry, email) {
  const normalizedEmail = typeof email === "string"
    ? email.trim().toLowerCase()
    : "";

  const registeredIndex = registry.registered.findIndex(
    (participant) => participant.email === normalizedEmail
  );

  if (registeredIndex !== -1) {
    registry.registered.splice(registeredIndex, 1);

    const promoted = registry.waitlist.shift() || null;
    if (promoted !== null) {
      registry.registered.push(promoted);
    }

    return { promoted };
  }

  const waitlistIndex = registry.waitlist.findIndex(
    (participant) => participant.email === normalizedEmail
  );

  if (waitlistIndex !== -1) {
    registry.waitlist.splice(waitlistIndex, 1);
    return { promoted: null };
  }

  throw new Error("Учасника не знайдено");
}

module.exports = { registerParticipant, cancelRegistration };
