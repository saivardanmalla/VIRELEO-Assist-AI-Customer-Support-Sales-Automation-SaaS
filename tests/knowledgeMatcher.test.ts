import assert from 'node:assert/strict';
import { INITIAL_KNOWLEDGE_SOURCES, INITIAL_CHATBOT_CONFIG } from '../src/data/mockDataset';
import { matchSimulatedKnowledge } from '../src/lib/utils';

// Test 1: Matches active shipping FAQ and returns citation
const shippingResult = matchSimulatedKnowledge(
  'How long does shipping and delivery take?',
  INITIAL_KNOWLEDGE_SOURCES,
  INITIAL_CHATBOT_CONFIG.fallbackMessage
);
assert.equal(shippingResult.isFallback, false, 'Expected shipping query to match published FAQ');
assert.equal(shippingResult.citations.length, 1, 'Expected 1 source citation');
assert.equal(shippingResult.citations[0].title, 'Shipping & Delivery Timelines');

// Test 2: Matches returns & exchange FAQ
const exchangeResult = matchSimulatedKnowledge(
  'What is your exchange policy for unworn garments?',
  INITIAL_KNOWLEDGE_SOURCES,
  INITIAL_CHATBOT_CONFIG.fallbackMessage
);
assert.equal(exchangeResult.isFallback, false, 'Expected exchange query to match');
assert.equal(exchangeResult.citations[0].title, 'Returns & Exchange Policy');

// Test 3: Triggers transparent fallback when no active source matches
const unknownResult = matchSimulatedKnowledge(
  'Do you manufacture custom aviation seat covers?',
  INITIAL_KNOWLEDGE_SOURCES,
  INITIAL_CHATBOT_CONFIG.fallbackMessage
);
assert.equal(unknownResult.isFallback, true, 'Expected unknown query to trigger transparent fallback');
assert.equal(unknownResult.citations.length, 0, 'Expected zero citations on fallback');
assert.equal(unknownResult.reply, INITIAL_CHATBOT_CONFIG.fallbackMessage);

// Test 4: Ignores inactive sources (Holiday Expedited Cutoff Dates is inactive by default)
const inactiveResult = matchSimulatedKnowledge(
  'holiday expedited cutoff dates december 18',
  INITIAL_KNOWLEDGE_SOURCES,
  INITIAL_CHATBOT_CONFIG.fallbackMessage
);
assert.notEqual(
  inactiveResult.citations[0]?.title,
  'Holiday Expedited Cutoff Dates',
  'Inactive sources must not be cited'
);

console.log('All VIRELEO Assist frontend tests passed (4/4).');
