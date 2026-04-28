import '../styles/add.css';
import { Note } from '../types/note';

let currentParagraphs: string[] = [];
let isSaved: boolean = false;

function updateSaveStatus(saved: boolean) {
    isSaved = saved;
    const status = document.querySelector<HTMLParagraphElement>('#SaveStatus');
    if (!status) return;

    status.textContent = saved ? 'Saved' : 'Not Saved';
    status.className = saved ? 'status-saved' : 'status-unsaved';
}

function renderEditor() {
    const addContainer = document.querySelector<HTMLDivElement>('#add');
    if (!addContainer) return;

    addContainer.innerHTML = `
        <div class="EditNote">

            <div class="EditHeader">
                <label>Title: </label>
                <textarea
                    id="EditTitle"
                    type="text"
                    placeholder="Title"
                ></textarea>
                <label>Description: </label>
                <textarea
                    id="EditDescription"
                    type="text"
                    placeholder="Description"
                ></textarea>
            </div>

            <div class="paragraphs-container">
                ${currentParagraphs.map((para, index) => `
                    <div class="paragraph-row" data-index="${index}">
                        <span class="row-number">${index + 1}</span>
                        <textarea
                            class="paragraph-input"
                            data-index="${index}"
                            placeholder="Paragraph ${index + 1}"
                        >${para}</textarea>
                    </div>
                `).join('')}
                <div class="paragraph-row" data-index="${currentParagraphs.length}">
                    <span class="row-number">${currentParagraphs.length + 1}</span>
                    <textarea
                        class="paragraph-input"
                        data-index="${currentParagraphs.length}"
                        placeholder="New paragraph..."
                    ></textarea>
                </div>
            </div>

            <div class="EditActions">
                <p id="SaveStatus" class="status-unsaved">Not Saved</p>
                <button id="SaveCloudButton">Save to Cloud</button>
                <button id="SaveLocalButton">Save Local</button>
            </div>

        </div>
    `;

    attachInputListeners();
    attachActionListeners();
}

function attachInputListeners() {
    document.querySelector<HTMLInputElement>('#EditTitle')?.addEventListener('input', () => {
        updateSaveStatus(false);
    });

    document.querySelector<HTMLInputElement>('#EditDescription')?.addEventListener('input', () => {
        updateSaveStatus(false);
    });

    const inputs = document.querySelectorAll<HTMLTextAreaElement>('.paragraph-input');

    inputs.forEach(input => {
        input.addEventListener('keydown', (e: KeyboardEvent) => {
            const index = parseInt(input.dataset.index || '0');
            const value = input.value;

            if (e.key === 'Enter') {
                e.preventDefault();

                if (index === currentParagraphs.length && value.trim() !== '') {
                    currentParagraphs.push('');
                    renderEditor();
                    updateSaveStatus(false);
                    setTimeout(() => {
                        document.querySelector<HTMLTextAreaElement>(`.paragraph-input[data-index="${index + 1}"]`)?.focus();
                    }, 0);
                } else if (value.trim() !== '') {
                    currentParagraphs.splice(index + 1, 0, '');
                    renderEditor();
                    updateSaveStatus(false);
                    setTimeout(() => {
                        document.querySelector<HTMLTextAreaElement>(`.paragraph-input[data-index="${index + 1}"]`)?.focus();
                    }, 0);
                }
            }

            if (e.key === 'Backspace' && value === '' && index > 0) {
                e.preventDefault();
                currentParagraphs.splice(index - 1, 1);
                renderEditor();
                updateSaveStatus(false);
                setTimeout(() => {
                    document.querySelector<HTMLTextAreaElement>(`.paragraph-input[data-index="${index - 1}"]`)?.focus();
                }, 0);
            }
        });

        input.addEventListener('input', (e) => {
            const target = e.target as HTMLTextAreaElement;
            const index = parseInt(target.dataset.index || '0');

            if (index < currentParagraphs.length) {
                currentParagraphs[index] = target.value;
            } else if (target.value.trim() !== '') {
                currentParagraphs.push(target.value);
            }

            updateSaveStatus(false);
        });
    });
}

function attachActionListeners() {
    document.querySelector<HTMLButtonElement>('#SaveCloudButton')?.addEventListener('click', () => {
        console.log('Save to cloud — not yet implemented.');
    });

    document.querySelector<HTMLButtonElement>('#SaveLocalButton')?.addEventListener('click', () => {
        saveLocal();
    });
}

function getCurrentNoteState(): Note {
    const title = document.querySelector<HTMLInputElement>('#EditTitle')?.value.trim() ?? '';
    const description = document.querySelector<HTMLInputElement>('#EditDescription')?.value.trim() ?? '';

    return {
        title,
        description,
        date: new Date().toISOString().split('T')[0],
        paragraphs: currentParagraphs.filter(p => p.trim() !== '')
    };
}

async function saveLocal() {
    try {
        const newNote = getCurrentNoteState();

        if (!newNote.title) {
            console.warn('Note must have a title before saving.');
            return;
        }

        const response = await fetch('/data/local/notes.json');
        if (!response.ok) throw new Error(`Failed to fetch notes: ${response.status}`);

        const notes = await response.json() as Note[];

        // Prevent duplicate titles
        const exists = notes.some(n => n.title === newNote.title);
        if (exists) {
            console.warn(`A note with the title "${newNote.title}" already exists.`);
            return;
        }

        notes.push(newNote);

        const saveResponse = await fetch('/data/local/notes.json', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(notes, null, 2)
        });

        if (!saveResponse.ok) throw new Error(`Failed to save notes: ${saveResponse.status}`);

        updateSaveStatus(true);
        console.log('Note saved locally.');

    } catch (err) {
        console.error(`Save error: ${err}`);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    renderEditor();
});