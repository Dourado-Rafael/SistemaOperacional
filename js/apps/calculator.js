const CalculatorApp = {
    create() {
        const content = `
            <div class="app-calculator">
                <div class="calc-display">0</div>
                <div class="calc-buttons">
                    <button class="calc-btn" data-value="C">C</button>
                    <button class="calc-btn" data-value="±">±</button>
                    <button class="calc-btn" data-value="%">%</button>
                    <button class="calc-btn operator" data-value="/">÷</button>
                    <button class="calc-btn" data-value="7">7</button>
                    <button class="calc-btn" data-value="8">8</button>
                    <button class="calc-btn" data-value="9">9</button>
                    <button class="calc-btn operator" data-value="*">×</button>
                    <button class="calc-btn" data-value="4">4</button>
                    <button class="calc-btn" data-value="5">5</button>
                    <button class="calc-btn" data-value="6">6</button>
                    <button class="calc-btn operator" data-value="-">−</button>
                    <button class="calc-btn" data-value="1">1</button>
                    <button class="calc-btn" data-value="2">2</button>
                    <button class="calc-btn" data-value="3">3</button>
                    <button class="calc-btn operator" data-value="+">+</button>
                    <button class="calc-btn" data-value="0" style="grid-column: span 2;">0</button>
                    <button class="calc-btn" data-value=".">.</button>
                    <button class="calc-btn equals" data-value="=">=</button>
                </div>
            </div>
        `;

        const { win, pid } = Kernel.createWindow('calculator', 'Calculadora', content, {
            width: '320px',
            height: '450px'
        });

        const display = win.querySelector('.calc-display');
        const buttons = win.querySelectorAll('.calc-btn');

        let currentValue = '0';
        let previousValue = '';
        let operation = null;
        let shouldResetDisplay = false;

        const updateDisplay = () => {
            display.textContent = currentValue;
        };

        const handleNumber = (value) => {
            if (shouldResetDisplay) {
                currentValue = value;
                shouldResetDisplay = false;
            } else {
                currentValue = currentValue === '0' ? value : currentValue + value;
            }
        };

        const handleOperator = (op) => {
            if (operation && previousValue) {
                calculate();
            }
            previousValue = currentValue;
            operation = op;
            shouldResetDisplay = true;
        };

        const calculate = () => {
            const prev = parseFloat(previousValue);
            const curr = parseFloat(currentValue);
            let result;

            switch (operation) {
                case '+':
                    result = prev + curr;
                    break;
                case '-':
                    result = prev - curr;
                    break;
                case '*':
                    result = prev * curr;
                    break;
                case '/':
                    result = curr === 0 ? 'Erro' : prev / curr;
                    break;
                case '%':
                    result = prev % curr;
                    break;
                default:
                    return;
            }

            currentValue = result.toString();
            operation = null;
            previousValue = '';
        };

        buttons.forEach(btn => {
            btn.addEventListener('click', () => {
                const value = btn.dataset.value;

                if (!isNaN(value) || value === '.') {
                    handleNumber(value);
                } else if (value === 'C') {
                    currentValue = '0';
                    previousValue = '';
                    operation = null;
                } else if (value === '±') {
                    currentValue = (parseFloat(currentValue) * -1).toString();
                } else if (value === '=') {
                    if (operation) {
                        calculate();
                        shouldResetDisplay = true;
                    }
                } else {
                    handleOperator(value);
                }

                updateDisplay();
            });
        });

        return win;
    }
};
