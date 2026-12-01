const ROOMS = [
	{ id: 'khach', name: 'Phòng khách' },
	{ id: 'ngu', name: 'Phòng ngủ' },
	{ id: 'bep', name: 'Bếp' },
	{ id: 'ban-cong', name: 'Ban công' }
];
const THEMES = ['light', 'dark', 'system'];
const STORAGE_KEY = 'bai-032-den-nha';

const app = document.querySelector('[data-app]');
const list = app.querySelector('[data-rooms]');
const roomTemplate = app.querySelector('[data-room-template]');
const summary = app.querySelector('[data-summary]');
const allOffButton = app.querySelector('[data-all-off]');
const themeButtons = app.querySelectorAll('[data-theme-choice]');
const darkQuery = window.matchMedia('(prefers-color-scheme: dark)');

function clampLevel(value) {
	return Math.min(100, Math.max(10, Number(value) || 60));
}

function createDefaultState() {
	return {
		theme: 'system',
		rooms: ROOMS.map(function (room, index) {
			return { id: room.id, on: index === 0, level: 60 };
		})
	};
}

function loadState() {
	const state = createDefaultState();
	try {
		const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
		if (!saved || !THEMES.includes(saved.theme) || !Array.isArray(saved.rooms)) {
			return state;
		}
		state.theme = saved.theme;
		state.rooms.forEach(function (room) {
			const found = saved.rooms.find(function (item) {
				return item.id === room.id;
			});
			if (found) {
				room.on = found.on === true;
				room.level = clampLevel(found.level);
			}
		});
	} catch (error) {
		return createDefaultState();
	}
	return state;
}

function saveState() {
	try {
		localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
	} catch (error) {
		return;
	}
}

function resolveTheme() {
	if (state.theme === 'system') {
		return darkQuery.matches ? 'dark' : 'light';
	}
	return state.theme;
}

const state = loadState();

const rows = ROOMS.map(function (room) {
	const row = roomTemplate.content.firstElementChild.cloneNode(true);
	row.dataset.id = room.id;
	row.querySelector('[data-name]').textContent = room.name;
	row.querySelector('[data-switch]').setAttribute('aria-label', 'Đèn ' + room.name);
	return row;
});
list.replaceChildren(...rows);

function render() {
	app.dataset.theme = resolveTheme();
	themeButtons.forEach(function (button) {
		button.setAttribute('aria-pressed', String(button.dataset.themeChoice === state.theme));
	});
	let onCount = 0;
	state.rooms.forEach(function (room, index) {
		const row = rows[index];
		const slider = row.querySelector('[data-level]');
		row.toggleAttribute('data-on', room.on);
		row.style.setProperty('--glow', room.level + '%');
		row.querySelector('[data-switch]').setAttribute('aria-checked', String(room.on));
		row.querySelector('[data-status]').textContent = room.on ? 'Đang bật' : 'Đang tắt';
		row.querySelector('[data-level-text]').textContent = room.level + '%';
		slider.valueAsNumber = room.level;
		slider.disabled = !room.on;
		if (room.on) {
			onCount += 1;
		}
	});
	summary.textContent = 'Đang bật ' + onCount + ' / ' + state.rooms.length + ' đèn';
	allOffButton.disabled = onCount === 0;
}

function commit() {
	saveState();
	render();
}

list.addEventListener('click', function (event) {
	const toggle = event.target.closest('[data-switch]');
	if (!toggle) {
		return;
	}
	const room = state.rooms[rows.indexOf(toggle.closest('[data-room]'))];
	room.on = !room.on;
	commit();
});

list.addEventListener('input', function (event) {
	const slider = event.target.closest('[data-level]');
	if (!slider) {
		return;
	}
	state.rooms[rows.indexOf(slider.closest('[data-room]'))].level = clampLevel(slider.valueAsNumber);
	commit();
});

app.addEventListener('click', function (event) {
	const choice = event.target.closest('[data-theme-choice]');
	if (!choice) {
		return;
	}
	state.theme = choice.dataset.themeChoice;
	commit();
});

allOffButton.addEventListener('click', function () {
	state.rooms.forEach(function (room) {
		room.on = false;
	});
	commit();
});

darkQuery.addEventListener('change', function () {
	if (state.theme === 'system') {
		render();
	}
});

render();
