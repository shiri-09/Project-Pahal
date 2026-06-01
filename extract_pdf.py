import PyPDF2

reader = PyPDF2.PdfReader(r'Project Pahal IEEE-ES.pdf')
output = []
for i, page in enumerate(reader.pages):
    text = page.extract_text()
    if text:
        # Join all the word-per-line text into continuous paragraphs
        words = text.split()
        paragraph = ' '.join(words)
        output.append(f'\n=== PAGE {i+1} ===\n')
        output.append(paragraph)

with open('extracted_final.txt', 'w', encoding='utf-8') as f:
    f.write('\n'.join(output))

print(f"Extracted {len(reader.pages)} pages to extracted_final.txt")
