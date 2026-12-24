export const PIN_LENGTH = 4;
export const MAX_TRIES = 6;

/** Random digits, all different. */
export const newPin = () => {
  const digits = [...'0123456789'];
  return Array.from(
    { length: PIN_LENGTH },
    () => digits.splice(Math.floor(Math.random() * digits.length), 1)[0]
  ).join('');
};

export const isValidGuess = (guess) =>
  /^\d+$/.test(guess) && guess.length === PIN_LENGTH && new Set(guess).size === PIN_LENGTH;

/** For each digit: 'hit' in the right place, 'near' in the wrong place, 'miss' not in the PIN. */
export const checkGuess = (pin, guess) =>
  [...guess].map((digit, i) => {
    if (pin[i] === digit) return 'hit';
    return pin.includes(digit) ? 'near' : 'miss';
  });
