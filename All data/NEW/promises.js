const fs= require("fs").promises;

async function writeFile(){
    try{
        await fs.writeFile("promise.txt", "Hello my name is Suryansh");
        console.log("File is written successfully");
    }catch(err){
        console.error("Error occurred while writing file:", err);
    }
}

writeFile();