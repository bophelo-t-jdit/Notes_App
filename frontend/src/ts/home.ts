import '../styles/home.css';
import EditNote from './edit';
import { Note } from '../types/note';

const notesMap = new Map<string, Note>();

async function fetchNotesCloud() {}

async function fetchNotesLocal() {
    try {
        const response = await fetch('/data/local/notes.json');

        if (!response.ok) {
            throw new Error(`Failed to fetch! HTTP status: ${response.status}`);
        }

        const notes = await response.json() as Note[];

        displayNotes(notes);
    } catch (err) {
        console.error(`Error: ${err}`);
    } finally {
        console.log('Fetch note process finished.');
    }
}

function displayNotes(notes: Note[]) {
    const notesContainer = document.querySelector<HTMLDivElement>('.Notes');
    if (!notesContainer) return;

    notes.forEach(note => notesMap.set(note.title, note));

    // Filter out empty notes (no title, no description, and no paragraphs)
    const validNotes = notes.filter(note => 
        note.title?.trim() || note.description?.trim() || (note.paragraphs && note.paragraphs.length > 0)
    );

    if (validNotes.length === 0) {
        notesContainer.innerHTML = `<p id="No-notes">No notes</p>`;
        return;
    }

    notesContainer.innerHTML = validNotes
        .map(note => `
            <div class="Note" role="button" data-title="${encodeURIComponent(note.title)}">
                <h3 id="Title">${note.title}</h3>
                <p id="Description">Description: ${note.description}</p>
                <p id="Date">${new Date(note.date).toLocaleDateString()}</p>
                <p id="Paragraphs">${note.paragraphs[0] ?? 'No content'}</p>
                <img class="DeleteButton" src="/delete-black.png" alt="Delete" />
            </div>
        `)
        .join('');

    notesContainer.querySelectorAll<HTMLDivElement>('.Note').forEach(el => {
        // Edit on card click
        el.addEventListener('click', () => {
            const key = decodeURIComponent(el.dataset.title!);
            const note = notesMap.get(key);
            if (note) EditNote(note);
        });

        // Delete on icon click — stops propagation so card click doesn't also fire
        el.querySelector<HTMLImageElement>('.DeleteButton')?.addEventListener('click', (e) => {
            e.stopPropagation();
            deleteNote(el.dataset.title!);
        });
    });
}

function deleteNote(encodedTitle: string) {
    const key = decodeURIComponent(encodedTitle);
    notesMap.delete(key);

    const el = document.querySelector<HTMLDivElement>(`.Note[data-title="${encodedTitle}"]`);
    el?.remove();

    // Show empty state if no valid notes remain
    if (notesMap.size === 0) {
        const notesContainer = document.querySelector<HTMLDivElement>('.Notes');
        if (notesContainer) notesContainer.innerHTML = `<p id="No-notes">No notes</p>`;
    }
}

document.querySelector('#AddButton')?.addEventListener("click", () => {
    window.location.href = "../../pages/add.html";
});

fetchNotesLocal();