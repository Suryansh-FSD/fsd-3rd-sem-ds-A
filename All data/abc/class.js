function multiply(a, b) {
    return a * b;
}
let result = multiply(5, 10);
console.log(result); 
let num1=prompt("Enter the first number:");
let num2=prompt("Enter the second number:");
num1=Number(num1);
num2=Number(num2);
let product = multiply(num1, num2);
document.write("The result is"+ result+"<br>");