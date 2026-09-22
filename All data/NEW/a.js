const fs = require("fs");
const path = require("path");

const filePath = path.join("new.txt", 'utf8');

fs.writeFileSync(filePath, "Hello, World!");
console.log("File written successfully.");

console.log(
  "File content is given as:",
  fs.readFileSync(filePath, "utf8")
);

fs.appendFileSync(filePath, "\nThis is appended data.");
console.log("Data appended successfully.");

fs.unlinkSync(filePath);
console.log("File deleted successfully.");