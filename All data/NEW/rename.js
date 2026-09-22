const fs = require('fs').promises;

async function renameFile(){
    try{
        await fs.rename('Suryansh.txt', 'shreya.txt');
        console.log('File is renamed successfully');
    }catch(err){
        console.error('Error occurred while renaming file:', err);
    }
}

renameFile();


