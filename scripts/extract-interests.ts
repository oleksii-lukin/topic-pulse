import * as fs from 'fs';
import * as readline from 'readline';
import * as path from 'path';

const CSV_FILE_PATH = path.join(process.cwd(), 'spec/topics/SocialMediaUsersDataset.csv');
const OUTPUT_FILE_PATH = path.join(process.cwd(), 'unique-interests.txt');

async function extractUniqueInterests() {
  const fileStream = fs.createReadStream(CSV_FILE_PATH);
  const rl = readline.createInterface({
    input: fileStream,
    crlfDelay: Infinity
  });

  const uniqueInterests = new Set<string>();
  let isFirstLine = true;

  for await (const line of rl) {
    if (isFirstLine) {
      isFirstLine = false;
      continue;
    }

    // CSV structure: UserID,Name,Gender,DOB,Interests,City,Country
    // Interests can be: "'Interest1', 'Interest2'" or "'Interest1'"
    // We need to handle quoted fields that might contain commas.
    // However, looking at the data, the Interests field is usually the one with quotes.

    // Simple parser for this specific format
    const matches = line.match(/"([^"]+)"|'([^']+)'|([^,]+)/g);
    if (!matches) continue;

    // The 5th column is Interests. Indices: 0:UserID, 1:Name, 2:Gender, 3:DOB, 4:Interests
    // Note: line.split(',') won't work due to commas inside quotes.
    // Let's use a slightly more robust regex or manual index based approach.

    // Finding the content between the 4th and 5th comma (or first quote after 4th comma)
    // Actually, let's just find the part between quotes if it exists, or the 5th element.

    // Looking at the data samples:
    // 00001,Jesse Lawhorn,Female,1958-10-15,"'Movies', 'Fashion', 'Fashion', 'Books'",Sibolga,Indonesia
    // 00006,Diane Jara,Male,1967-06-18,'Travel',Belton,United States

    const parts = line.split(',');
    // If the 5th element starts with ", then the interests field is quoted and might contain commas.
    // UserID[0], Name[1], Gender[2], DOB[3], Interests...

    let interestsRaw = '';
    if (line.includes('"\'')) {
      // It's like: ...,"'Movies', 'Fashion'",...
      const startQuote = line.indexOf('"\'');
      const endQuote = line.indexOf('"', startQuote + 1);
      interestsRaw = line.substring(startQuote + 1, endQuote);
    } else {
      // It's like: ..., 'Travel', ...
      // We need the 5th column.
      let commaCount = 0;
      let startIdx = 0;
      for (let i = 0; i < line.length; i++) {
        if (line[i] === ',') {
          commaCount++;
          if (commaCount === 4) {
            startIdx = i + 1;
          } else if (commaCount === 5) {
            interestsRaw = line.substring(startIdx, i);
            break;
          }
        }
      }
    }

    if (interestsRaw) {
      // interestsRaw is like "'Movies', 'Fashion', 'Fashion', 'Books'" or "'Travel'"
      const interests = interestsRaw.split(',').map(i => i.trim().replace(/^'|'$/g, ''));
      for (const interest of interests) {
        if (interest) {
          uniqueInterests.add(interest);
        }
      }
    }
  }

  const sortedInterests = Array.from(uniqueInterests).sort();
  fs.writeFileSync(OUTPUT_FILE_PATH, sortedInterests.join('\n'));

  console.log(`Extracted ${uniqueInterests.size} unique interests.`);
  console.log(`Results saved to ${OUTPUT_FILE_PATH}`);
}

extractUniqueInterests().catch(err => {
  console.error('Error extracting interests:', err);
  process.exit(1);
});
