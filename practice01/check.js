// Функція повертає факторіал невід’ємного цілого числа n.
// Для від’ємного n кидає RangeError.
function factorial(n) {
  if (n < 0) {
    throw new RangeError("n має бути невід’ємним");
  }

  let result = 1;
  for (let i = 2; i <= n; i++) {
    result *= i;
  }

  return result;
}
console.log(factorial(5));
console.log(factorial(0));