import * as fs from 'fs';
import * as path from 'path';
import { execSync } from 'child_process';

const PARQUET_FILE_PATH = path.join(process.cwd(), 'spec/topics/0000.parquet');
const INTERESTS_FILE_PATH = path.join(process.cwd(), 'unique-interests.txt');

async function extractParquetTopics() {
  console.log('Extracting topics from Parquet using Python/Pandas...');

  // Python snippet to extract unique topics, lowercase them
  const pythonSnippet = `
import pandas as pd
import sys

try:
    df = pd.read_parquet('${PARQUET_FILE_PATH}')
    all_topics = []
    for topics_list in df['topics']:
        if topics_list is None:
            continue
        # Handle numpy arrays, lists, or any iterable except plain strings
        if hasattr(topics_list, '__iter__') and not isinstance(topics_list, (str, bytes)):
            all_topics.extend([str(t).lower().strip() for t in topics_list if t is not None and str(t).strip()])
        else:
            t = str(topics_list).lower().strip()
            if t:
                all_topics.append(t)

    unique_topics = sorted(list(set(all_topics)))
    for topic in unique_topics:
        if topic:
            print(topic)
except Exception as e:
    print(f"Error: {e}", file=sys.stderr)
    sys.exit(1)
  `.trim();

  const tempPyFile = path.join(process.cwd(), 'temp_extract.py');
  fs.writeFileSync(tempPyFile, pythonSnippet);

  let parquetTopics: string[] = [];
  try {
    const output = execSync(`python3 ${tempPyFile}`, { encoding: 'utf8' });
    parquetTopics = output.split('\n').map(t => t.trim()).filter(t => t.length > 0);
  } catch (error) {
    console.error('Error running Python script:', error);
    if (fs.existsSync(tempPyFile)) fs.unlinkSync(tempPyFile);
    process.exit(1);
  } finally {
    if (fs.existsSync(tempPyFile)) fs.unlinkSync(tempPyFile);
  }

  console.log(`Extracted ${parquetTopics.length} unique topics from Parquet.`);

  const uniqueInterests = new Set<string>();

  // Load existing interests if the file exists
  if (fs.existsSync(INTERESTS_FILE_PATH)) {
    const existingContent = fs.readFileSync(INTERESTS_FILE_PATH, 'utf8');
    existingContent.split('\n').map(t => t.trim().toLowerCase()).filter(t => t).forEach(t => uniqueInterests.add(t));
    console.log(`Loaded ${uniqueInterests.size} existing interests from ${INTERESTS_FILE_PATH}.`);
  }

  // Add new topics
  for (const topic of parquetTopics) {
    uniqueInterests.add(topic);
  }

  const sortedInterests = Array.from(uniqueInterests).sort();
  fs.writeFileSync(INTERESTS_FILE_PATH, sortedInterests.join('\n'));

  console.log(`Total unique interests/topics: ${uniqueInterests.size}`);
  console.log(`Updated results saved to ${INTERESTS_FILE_PATH}`);
}

extractParquetTopics().catch(err => {
  console.error('Execution failed:', err);
  process.exit(1);
});
