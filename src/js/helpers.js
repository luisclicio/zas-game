'use strict';
// Small helpers with no knowledge of the game.

const FULL_TURN = Math.PI * 2;

const byId = (id) => document.getElementById(id);
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const toRadians = (degrees) => (degrees * Math.PI) / 180;
const distance = (a, b) => Math.hypot(b.x - a.x, b.y - a.y);

/** How far a moment is into a span of time, from 0 to 1. */
const progress = (elapsed, duration) => clamp(elapsed / duration, 0, 1);

// `random` is Math.random, or a generator made by seededRandom.
const randomBetween = (min, max, random = Math.random) => min + random() * (max - min);
const pickFrom = (list, random = Math.random) => list[Math.floor(random() * list.length)];

function shuffle(list, random = Math.random) {
  for (let last = list.length - 1; last > 0; last--) {
    const other = Math.floor(random() * (last + 1));

    [list[last], list[other]] = [list[other], list[last]];
  }

  return list;
}

/**
 * A generator that gives the same numbers for the same text, on any device.
 * FNV-1a turns the text into a number, and mulberry32 draws from it.
 */
function seededRandom(text) {
  let state = 2166136261;

  for (const character of text) {
    state = Math.imul(state ^ character.charCodeAt(0), 16777619);
  }

  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state);

    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;

    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
}

/** Today's date on this device, as 2026-12-25. */
function today() {
  const now = new Date();
  const twoDigits = (number) => String(number).padStart(2, '0');

  return [now.getFullYear(), twoDigits(now.getMonth() + 1), twoDigits(now.getDate())].join('-');
}

const formatNumber = (number) => number.toLocaleString('pt-BR');

/** 2026-12-25 becomes "25 de dezembro", with the year only when it is not this one. */
function formatDay(isoDay) {
  const [year, month, day] = isoDay.split('-').map(Number);
  const monthName = new Date(year, month - 1, day).toLocaleString('pt-BR', { month: 'long' });
  const label = `${day === 1 ? '1º' : day} de ${monthName}`;

  return year === new Date().getFullYear() ? label : `${label} de ${year}`;
}
