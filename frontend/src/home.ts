import './styles/home.css';

document.querySelector<HTMLSelectElement>('header')!.innerHTML = `
<h3>User</h3>
`;

document.querySelector<HTMLDivElement>('#home')!.innerHTML = `
<div class="Notes">
    <div class="Note1">
        <h3>Title</h3>
        <p>Description</p>
    </div>
</div>
`