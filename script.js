const expressionEl = document.getElementById("expression");
const resultEl = document.getElementById("result");
const historyEl = document.getElementById("history");
const keypad = document.querySelector(".keypad");

let expression = "";
let result = "0";
let previousAnswer = "0";
let history = "";

const updateDisplay = () => {
  expressionEl.textContent = expression || "0";
  resultEl.textContent = result;
  historyEl.textContent = history;
};

const factorial = (value) => {
  if (!Number.isInteger(value) || value < 0) {
    throw new Error("Factorial only works for non-negative integers.");
  }

  let total = 1;
  for (let i = 2; i <= value; i += 1) {
    total *= i;
  }
  return total;
};

const toRadians = (value) => (value * Math.PI) / 180;
const toDegrees = (value) => (value * 180) / Math.PI;
const sinDeg = (value) => Math.sin(toRadians(value));
const cosDeg = (value) => Math.cos(toRadians(value));
const tanDeg = (value) => Math.tan(toRadians(value));
const asinDeg = (value) => toDegrees(Math.asin(value));
const acosDeg = (value) => toDegrees(Math.acos(value));
const atanDeg = (value) => toDegrees(Math.atan(value));

const evaluateExpression = (input) => {
  if (!input.trim()) {
    return "0";
  }

  const parsed = input
    .replace(/pi/g, "Math.PI")
    .replace(/\be\b/g, "Math.E")
    .replace(/(\d+(\.\d+)?)%/g, "($1/100)")
    .replace(/(\d+(\.\d+)?)!/g, "factorial($1)")
    .replace(/\^/g, "**")
    .replace(/sin\(/g, "sinDeg(")
    .replace(/cos\(/g, "cosDeg(")
    .replace(/tan\(/g, "tanDeg(")
    .replace(/asin\(/g, "asinDeg(")
    .replace(/acos\(/g, "acosDeg(")
    .replace(/atan\(/g, "atanDeg(")
    .replace(/sqrt\(/g, "Math.sqrt(")
    .replace(/log\(/g, "Math.log10(")
    .replace(/ln\(/g, "Math.log(")
    .replace(/abs\(/g, "Math.abs(")
    .replace(/exp\(/g, "Math.exp(");

  const fn = new Function(
    "factorial",
    "sinDeg",
    "cosDeg",
    "tanDeg",
    "asinDeg",
    "acosDeg",
    "atanDeg",
    `return ${parsed};`
  );
  const value = fn(factorial, sinDeg, cosDeg, tanDeg, asinDeg, acosDeg, atanDeg);

  if (!Number.isFinite(value)) {
    throw new Error("Result is not finite.");
  }

  return Number.isInteger(value) ? String(value) : String(Number(value.toFixed(10)));
};

const previewResult = () => {
  if (!expression) {
    result = "0";
    updateDisplay();
    return;
  }

  try {
    result = evaluateExpression(expression);
  } catch {
    result = "...";
  }
  updateDisplay();
};

const appendValue = (value) => {
  expression += value;
  previewResult();
};

const clearAll = () => {
  expression = "";
  result = "0";
  history = "";
  updateDisplay();
};

const deleteLast = () => {
  expression = expression.slice(0, -1);
  previewResult();
};

const toggleSign = () => {
  if (!expression) {
    expression = "-";
  } else {
    expression = expression.startsWith("-") ? expression.slice(1) : `-${expression}`;
  }
  previewResult();
};

const calculate = () => {
  try {
    const evaluated = evaluateExpression(expression);
    history = `${expression} =`;
    expression = evaluated;
    result = evaluated;
    previousAnswer = evaluated;
  } catch (error) {
    result = "Error";
    history = error.message;
  }
  updateDisplay();
};

keypad.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) {
    return;
  }

  const { action, value } = button.dataset;

  switch (action) {
    case "digit":
    case "operator":
    case "func":
    case "const":
      appendValue(value);
      break;
    case "decimal":
      appendValue(".");
      break;
    case "clear":
      clearAll();
      break;
    case "delete":
      deleteLast();
      break;
    case "toggle-sign":
      toggleSign();
      break;
    case "equals":
      calculate();
      break;
    case "ans":
      appendValue(previousAnswer);
      break;
    case "percent":
      appendValue("%");
      break;
  }
});

document.addEventListener("keydown", (event) => {
  const { key } = event;

  if (/^[0-9]$/.test(key)) {
    appendValue(key);
    return;
  }

  if (["+", "-", "*", "/", "(", ")", "^", "%", "."].includes(key)) {
    appendValue(key);
    return;
  }

  if (key === "Enter") {
    event.preventDefault();
    calculate();
    return;
  }

  if (key === "Backspace") {
    deleteLast();
    return;
  }

  if (key === "Escape") {
    clearAll();
  }
});

updateDisplay();
