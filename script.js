// get the display input element so we can change what it shows
const display = document.getElementById('display');

// this variable keeps the current math expression (like "5+8")
let currentExpression = '0';

// function that updates the screen with the current expression
function updateScreen() {
  display.value = currentExpression || '0';
}

// add click listeners to all number buttons (0-9 and .)
document.querySelectorAll('.digit').forEach(button => {
  button.addEventListener('click', () => {
    const value = button.dataset.value ?? button.textContent.trim();

    // Prevent multiple decimals in the current number segment
    const currentNumber = currentExpression.split(/[+\-*/]/).pop();
    if (value === '.' && currentNumber.includes('.')) return;

    // if screen shows 0 and we press a number → replace 0
    if (currentExpression === '0' && value !== '.') {
      currentExpression = value;
    } else {
      // otherwise just add the number/dot to the end
      currentExpression += value;
    }

    updateScreen();     // show the new value
  });
});

// add click listeners to operators (+ - × ÷)
document.querySelectorAll('.operator').forEach(button => {
  button.addEventListener('click', () => {
    const value = button.dataset.value ?? button.textContent.trim();

    // If user pressed percent (%) — convert the current number to percent
    if (value === '%') {
      const parts = currentExpression.split(/([+\-*/])/); // keep separators
      // find last numeric segment index
      let lastIndex = parts.length - 1;
      // if last element is an operator, nothing to percentify
      if (/^[+\-*/]$/.test(parts[lastIndex])) {
        // do nothing
      } else {
        const num = parseFloat(parts[lastIndex]);
        if (!Number.isNaN(num)) {
          parts[lastIndex] = (num / 100).toString();
          currentExpression = parts.join('');
        }
      }
      updateScreen();
      return;
    }

    // avoid two operators in a row (like 5++8)
    if (/[+\-*/]$/.test(currentExpression)) {
      // replace the last operator with the new one
      currentExpression = currentExpression.slice(0, -1) + value;
    } else {
      currentExpression += value;
    }

    updateScreen();
  });
});

// when someone clicks = button
document.querySelectorAll('[data-action="equals"]').forEach(button => {
  button.addEventListener('click', () => {
    try {
      // replace symbols so JavaScript can understand them
      const expr = currentExpression.replace(/÷/g, '/').replace(/×/g, '*');
      let result = eval(expr);

      // if result is a normal number, show it
      currentExpression = Number.isFinite(result) ? result.toString() : 'Error';
    } catch (error) {
      // if something wrong, show error
      currentExpression = 'Error';
    }

    updateScreen();
  });
});

// clear button (C)
document.querySelectorAll('[data-action="clear"]').forEach(button => {
  button.addEventListener('click', () => {
    currentExpression = '0';    // reset to zero
    updateScreen();
  });
});

// backspace button (←)
document.querySelectorAll('[data-action="backspace"]').forEach(button => {
  button.addEventListener('click', () => {
    // if more than one character → remove last one
    if (currentExpression.length > 1) {
      currentExpression = currentExpression.slice(0, -1);
    } else {
      // otherwise go back to 0
      currentExpression = '0';
    }
    updateScreen();
  });
});

// Keyboard support (safe optional chaining)
window.addEventListener('keydown', (e) => {
  if ((e.key >= '0' && e.key <= '9') || e.key === '.') {
    document.querySelector(`.digit[data-value="${e.key}"]`)?.click();
  }

  if (['+', '-', '*', '/', '%'].includes(e.key)) {
    document.querySelector(`.operator[data-value="${e.key}"]`)?.click();
    // If button has no data-value but shows symbol, try to click by text
    document.querySelector(`.operator:contains("${e.key}")`)?.click();
  }

  if (e.key === 'Enter' || e.key === '=') {
    document.querySelector('[data-action="equals"]')?.click();
  }

  if (e.key === 'Backspace') {
    document.querySelector('[data-action="backspace"]')?.click();
  }

  if (e.key === 'Escape' || e.key.toLowerCase() === 'c') {
    document.querySelector('[data-action="clear"]')?.click();
  }
});
