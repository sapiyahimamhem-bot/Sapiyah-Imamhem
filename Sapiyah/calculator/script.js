let angleMode = "DEG";

let lastAnswer = 0;

function addValue(value) {
    let display = document.getElementById("display");

    if (display.value === "0" && !isNaN(value)) {
        display.value = value;
    } else {
        display.value += value;
    }
}

function clearDisplay() {
    document.getElementById("display").value = "0";
}

function deleteValue() {
    let display = document.getElementById("display");
    display.value = display.value.slice(0, -1);
    // ถ้าลบจนไม่เหลืออะไร
    if (display.value === "") {
        display.value = "0";
    }
}

function changeMode() {
    let button = document.querySelector(".mode");
    let modeText = document.getElementById("mode");
    if (angleMode === "DEG") {
        angleMode = "RAD";
        button.innerText = "RAD";
        modeText.innerText = "RAD";
    } else {
        angleMode = "DEG";
        button.innerText = "DEG";
        modeText.innerText = "DEG";
    }
}

function factorial(number) {
    if (number < 0 || !Number.isInteger(number)) {
        throw new Error("Factorial error");
    }
    let result = 1;
    for (let i = 1; i <= number; i++) {
        result = result * i;
    }
    return result;
}


function prepareExpression(expression) {
  
    expression = expression.replaceAll("π", "Math.PI");

    expression = expression.replace(/\be\b/g, "Math.E");

    expression = expression.replaceAll("sqrt(", "Math.sqrt(");

    expression = expression.replaceAll("log(", "Math.log10(");

    expression = expression.replaceAll("ln(", "Math.log(");

    if (angleMode === "DEG") {
        expression = expression.replaceAll("sin(", "Math.sin((Math.PI / 180) * ");
        expression = expression.replaceAll("cos(", "Math.cos((Math.PI / 180) * ");
        expression = expression.replaceAll("tan(", "Math.tan((Math.PI / 180) * ");
    } else {
        expression = expression.replaceAll("sin(", "Math.sin(");
        expression = expression.replaceAll("cos(", "Math.cos(");
        expression = expression.replaceAll("tan(", "Math.tan(");
    }


    expression = expression.replaceAll("^2", "**2");

    expression = expression.replaceAll("^", "**");

    expression = expression.replace(/(\d+(?:\.\d+)?)%/g, "($1/100)");

    expression = expression.replace(/(\d+(?:\.\d+)?)!/g, "factorial($1)");

    expression = expression.replaceAll("Ans", "(" + lastAnswer + ")");

    return expression;
}


function calculate() {
    let display = document.getElementById("display");
    let expression = display.value;
    try {
     
        let prepared = prepareExpression(expression);
    
        let result = Function("factorial", "return " + prepared)(factorial);
  
        if (!Number.isFinite(result)) {
            throw new Error("Invalid result");
        }
  
        lastAnswer = result;

        display.value = Number(result.toFixed(10));
    } catch (error) {
        display.value = "Error";
    }
}