const LINES = [
	{ start: 0, end: 4, text: 'Sáng nay tàu rời ga khi sương còn phủ trắng cả con đường' },
	{ start: 4, end: 8, text: 'Tôi mang theo một chiếc ba lô và vài câu hát chưa kịp đặt tên' },
	{ start: 8, end: 12, text: 'Qua những cánh đồng lúa chín vàng, gió thổi bài ca không lời' },
	{ start: 12, end: 16, text: 'Mỗi nhà ga là một trang sách mở ra dưới ánh đèn vàng' },
	{ start: 16, end: 20, text: 'Có người vẫy tay chào, có người lặng lẽ nhìn theo' },
	{ start: 20, end: 24, text: 'Tôi hát cho chuyến đi này, cho những ngày chưa kịp gọi tên' },
	{ start: 24, end: 28, text: 'Rồi một mai khi trở về, con đường vẫn còn sương trắng' },
	{ start: 28, end: 32, text: 'Và bài ca ấy sẽ ngân lên thêm một lần nữa thôi' }
];
const DURATION = LINES[LINES.length - 1].end;

const app = document.querySelector('[data-app]');
const list = app.querySelector('[data-lines]');
const lineTemplate = app.querySelector('[data-line-template]');
const toggleButton = app.querySelector('[data-toggle]');
const seekInput = app.querySelector('[data-seek]');
const clock = app.querySelector('[data-clock]');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

const state = { time: 0, playing: false, scrubbing: false, startedAt: 0, frameId: 0, activeIndex: 0 };

function formatTime(seconds) {
	const minutes = Math.floor(seconds / 60);
	const rest = Math.floor(seconds % 60);
	return minutes + ':' + String(rest).padStart(2, '0');
}

function createRow(line, index) {
	const row = lineTemplate.content.firstElementChild.cloneNode(true);
	row.dataset.index = index;
	row.querySelector('[data-fill]').textContent = line.text;
	return row;
}

const rows = LINES.map(createRow);
list.replaceChildren(...rows);

function getProgress(line, time) {
	return Math.min(1, Math.max(0, (time - line.start) / (line.end - line.start)));
}

function render() {
	let active = -1;
	rows.forEach(function (row, index) {
		const line = LINES[index];
		const progress = getProgress(line, state.time);
		const done = state.time >= line.end;
		const current = state.time >= line.start && !done;
		const fill = row.querySelector('[data-fill]');
		row.toggleAttribute('data-done', done);
		row.toggleAttribute('data-active', current);
		if (progress === 0) {
			fill.style.removeProperty('--pct');
		} else {
			fill.style.setProperty('--pct', progress * 100 + '%');
		}
		if (current) {
			active = index;
		}
	});
	if (active !== state.activeIndex) {
		state.activeIndex = active;
		if (active !== -1) {
			rows[active].scrollIntoView({ block: 'center', behavior: reduceMotion.matches ? 'auto' : 'smooth' });
		}
	}
	clock.textContent = formatTime(state.time) + ' / ' + formatTime(DURATION);
	seekInput.setAttribute('aria-valuetext', formatTime(state.time));
}

function tick(now) {
	if (state.scrubbing) {
		state.startedAt = now - state.time * 1000;
	} else {
		state.time = Math.min(DURATION, (now - state.startedAt) / 1000);
		seekInput.valueAsNumber = state.time;
	}
	render();
	if (state.time >= DURATION) {
		setPlaying(false);
		return;
	}
	state.frameId = requestAnimationFrame(tick);
}

function setPlaying(playing) {
	state.playing = playing;
	toggleButton.setAttribute('aria-pressed', String(playing));
	toggleButton.textContent = playing ? 'Tạm dừng' : 'Phát';
	cancelAnimationFrame(state.frameId);
	if (playing) {
		if (state.time >= DURATION) {
			state.time = 0;
		}
		state.startedAt = performance.now() - state.time * 1000;
		state.frameId = requestAnimationFrame(tick);
	}
}

function seekTo(seconds) {
	state.time = Math.min(DURATION, Math.max(0, seconds));
	state.startedAt = performance.now() - state.time * 1000;
	seekInput.valueAsNumber = state.time;
	render();
}

function handleListClick(event) {
	const jump = event.target.closest('[data-jump]');
	if (jump === null) {
		return;
	}
	const index = Number(jump.closest('[data-line]').dataset.index);
	seekTo(LINES[index].start);
}

function handleKeydown(event) {
	if (event.code !== 'Space' || event.target.closest('button, input') !== null) {
		return;
	}
	event.preventDefault();
	setPlaying(!state.playing);
}

function endScrub() {
	state.scrubbing = false;
}

toggleButton.addEventListener('click', function () {
	setPlaying(!state.playing);
});
seekInput.addEventListener('input', function () {
	seekTo(seekInput.valueAsNumber);
});
seekInput.addEventListener('pointerdown', function () {
	state.scrubbing = true;
});
window.addEventListener('pointerup', endScrub);
window.addEventListener('pointercancel', endScrub);
list.addEventListener('click', handleListClick);
document.addEventListener('keydown', handleKeydown);

render();
