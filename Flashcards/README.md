# IGCSE 0547 Chinese Flashcards 

## Run it 
1. Unzip this folder.
2. Open the folder in VS Code.
3. Open `index.html` in a browser (double-click it), or use the VS Code Live Server extension.
4. Your progress is saved locally in that browser.

## How the app works
- English meaning appears as the prompt.
- Choose the matching Hanzi; pinyin is shown under each Hanzi.
- Correct: card moves up one box (maximum Box 5).
- Wrong or timeout: card returns to Box 1.
- Distractors are selected from the same box; if a box has fewer than three other cards, fewer options are shown rather than borrowing from another box.
- The default timer is 3 seconds. You can turn it off or change it.
- Progress is stored in browser localStorage.

## Vocabulary coverage and accuracy note
This is a curated starter set, not a claim that every character/word from every 0547 paper variant in 2022–2025 has been extracted. It combines vocabulary visible in accessible May/June 2022–2025 paper/transcript/speaking extracts with high-utility words from the official 0547 syllabus and speaking examiner guidance. The source label is attached to each entry in `data/vocab.js`.

To make the deck genuinely exhaustive, the remaining variants and sessions (including 12, 22, 42 and other session variants) need to be processed against their full question papers, listening transcripts, and speaking materials. Add verified words to `data/vocab.js` using the same fields:
`{"id": 111, "hanzi": "中文", "pinyin": "zhōngwén", "english": "Chinese language", "source": "Paper 0547/xx/..."}`

## Files
- `index.html` — page layout
- `style.css` — styling
- `app.js` — flashcard logic, timer, box progression, local progress
- `data/vocab.js` — vocabulary dataset
