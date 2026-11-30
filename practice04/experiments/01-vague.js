/**
 * Реєструє учасника на подію або додає його до черги очікування.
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

  const alreadyRegistered = registry.registered.some((p) => p.email === email)
    || registry.waitlist.some((p) => p.email === email);
  if (alreadyRegistered) {
    throw new Error("Учасник уже зареєстрований");
  }

  const normalized = {
    email,
    fullName: participant.fullName.trim(),
  };
  if (typeof participant.group === "string" && participant.group.trim() !== "") {
    normalized.group = participant.group.trim();
  }

  if (registry.registered.length < registry.event.capacity) {
    registry.registered.push(normalized);
    return { status: "registered" };
  }

  registry.waitlist.push(normalized);
  return { status: "waitlisted", position: registry.waitlist.length };
}

/**
 * Скасовує реєстрацію учасника.
 */
function cancelRegistration(registry, email) {
  const normalizedEmail = typeof email === "string"
    ? email.trim().toLowerCase()
    : "";

  const registeredIndex = registry.registered.findIndex((p) => p.email === normalizedEmail);
  if (registeredIndex !== -1) {
    registry.registered.splice(registeredIndex, 1);

    const promoted = registry.waitlist.shift() || null;
    if (promoted) {
      registry.registered.push(promoted);
    }

    return { promoted };
  }

  const waitlistIndex = registry.waitlist.findIndex((p) => p.email === normalizedEmail);
  if (waitlistIndex !== -1) {
    registry.waitlist.splice(waitlistIndex, 1);
    return { promoted: null };
  }

  throw new Error("Учасника не знайдено");
}

module.exports = { registerParticipant, cancelRegistration };