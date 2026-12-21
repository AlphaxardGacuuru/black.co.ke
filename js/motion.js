(function () {
	'use strict';

	if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
		return;
	}

	var root = document.documentElement;
	var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
	var burstColors = ['#ffd700', '#f06020', '#80f0d0', '#c0f030', '#0062cc', '#ffffff'];
	var tiles = Array.prototype.slice.call(document.querySelectorAll('.tile'));

	// :: Cursor
	if (finePointer) {
		var dot = document.createElement('div');
		var ring = document.createElement('div');
		var label = document.createElement('span');

		dot.className = 'cursor-dot';
		ring.className = 'cursor-ring';
		label.textContent = 'Visit';
		ring.appendChild(label);
		document.body.appendChild(dot);
		document.body.appendChild(ring);
		root.classList.add('has-cursor');

		var mouse = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
		var trail = { x: mouse.x, y: mouse.y };

		document.addEventListener('mousemove', function (e) {
			mouse.x = e.clientX;
			mouse.y = e.clientY;
			dot.style.transform = 'translate(' + mouse.x + 'px, ' + mouse.y + 'px)';
			root.classList.add('cursor-visible');
		});

		document.addEventListener('mouseleave', function () {
			root.classList.remove('cursor-visible');
		});

		document.addEventListener('mousedown', function () {
			root.classList.add('cursor-down');
		});

		document.addEventListener('mouseup', function () {
			root.classList.remove('cursor-down');
		});

		document.addEventListener('mouseover', function (e) {
			var tile = e.target.closest('.tile');

			if (tile) {
				var style = getComputedStyle(tile);

				root.style.setProperty('--cursor-bg', style.getPropertyValue('--tile-fg'));
				root.style.setProperty('--cursor-fg', style.getPropertyValue('--tile-bg'));
			}

			root.classList.toggle('cursor-card', !!tile);
			root.classList.toggle('cursor-hover', !tile && !!e.target.closest('a, button, .hero-logo'));
		});

		(function follow() {
			trail.x += (mouse.x - trail.x) * 0.18;
			trail.y += (mouse.y - trail.y) * 0.18;
			ring.style.transform = 'translate(' + trail.x + 'px, ' + trail.y + 'px)';
			requestAnimationFrame(follow);
		})();
	}

	// :: Click burst
	document.addEventListener('pointerdown', function (e) {
		var burstRing = document.createElement('div');

		burstRing.className = 'burst-ring';
		burstRing.style.left = e.clientX + 'px';
		burstRing.style.top = e.clientY + 'px';
		document.body.appendChild(burstRing);
		burstRing.animate([
			{ transform: 'scale(1)', opacity: 1 },
			{ transform: 'scale(5)', opacity: 0 }
		], { duration: 600, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' }).onfinish = function () {
			burstRing.remove();
		};

		for (var i = 0; i < 12; i++) {
			var particle = document.createElement('div');
			var angle = (Math.PI * 2 * i) / 12 + Math.random() * 0.5;
			var distance = 40 + Math.random() * 50;

			particle.className = 'burst-particle';
			particle.style.left = e.clientX + 'px';
			particle.style.top = e.clientY + 'px';
			particle.style.background = burstColors[i % burstColors.length];
			document.body.appendChild(particle);
			particle.animate([
				{ transform: 'translate(0, 0) scale(1)', opacity: 1 },
				{ transform: 'translate(' + Math.cos(angle) * distance + 'px, ' + Math.sin(angle) * distance + 'px) scale(0)', opacity: 0 }
			], { duration: 700 + Math.random() * 300, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' }).onfinish = (function (el) {
				return function () {
					el.remove();
				};
			})(particle);
		}
	});

	// :: Hero letters and parallax
	var heroWord = document.querySelector('.hero-word');
	var heroLetters = document.querySelector('.hero-word span');

	if (heroLetters) {
		var letters = heroLetters.textContent.split('');

		heroLetters.textContent = '';
		letters.forEach(function (letter, index) {
			var span = document.createElement('span');

			span.className = 'hero-letter' + (letter === ' ' ? ' hero-letter-space' : '');
			span.style.setProperty('--i', index);
			span.textContent = letter;
			heroLetters.appendChild(span);
		});
	}

	if (heroWord && finePointer) {
		document.addEventListener('mousemove', function (e) {
			var x = e.clientX / window.innerWidth - 0.5;
			var y = e.clientY / window.innerHeight - 0.5;

			heroWord.style.translate = (x * -60) + 'px ' + (y * -30) + 'px';
		});
	}

	// :: Logo
	var logo = document.querySelector('.hero-logo');

	if (logo) {
		logo.classList.add('motion-logo');
		logo.addEventListener('click', function () {
			logo.classList.remove('is-spinning');
			void logo.offsetWidth;
			logo.classList.add('is-spinning');
		});
		logo.addEventListener('animationend', function (e) {
			if (e.animationName === 'logo-spin') {
				logo.classList.remove('is-spinning');
			}
		});
	}

	// :: Tiles: tilt, spotlight and magnetic icon
	tiles.forEach(function (tile) {
		var icon = tile.querySelector('.tile-icon');
		var tilt = tile.classList.contains('tile--featured') ? 6 : 10;

		if (finePointer) {
			tile.addEventListener('mousemove', function (e) {
				var rect = tile.getBoundingClientRect();
				var x = (e.clientX - rect.left) / rect.width;
				var y = (e.clientY - rect.top) / rect.height;

				tile.classList.add('is-hovered');
				tile.style.setProperty('--mx', x * 100 + '%');
				tile.style.setProperty('--my', y * 100 + '%');
				tile.style.transform = 'perspective(1000px) rotateX(' + (0.5 - y) * tilt + 'deg) rotateY(' + (x - 0.5) * tilt + 'deg) translateY(-6px)';

				if (icon) {
					icon.style.transform = 'translate(' + (x - 0.5) * 16 + 'px, ' + (y - 0.5) * 16 + 'px) scale(1.08)';
				}
			});

			tile.addEventListener('mouseleave', function () {
				tile.classList.remove('is-hovered', 'is-pressed');
				tile.style.transform = '';

				if (icon) {
					icon.style.transform = '';
				}
			});
		}

		tile.addEventListener('pointerdown', function () {
			tile.classList.add('is-pressed');
		});

		tile.addEventListener('pointerup', function () {
			tile.classList.remove('is-pressed');
		});
	});

	// :: Scroll reveal
	if ('IntersectionObserver' in window) {
		var observer = new IntersectionObserver(function (entries) {
			entries.forEach(function (entry) {
				if (entry.isIntersecting) {
					entry.target.classList.add('is-visible');
					observer.unobserve(entry.target);
				}
			});
		}, { threshold: 0.15 });

		tiles.forEach(function (tile, index) {
			tile.classList.add('reveal');
			tile.style.setProperty('--reveal-delay', (index % 4) * 0.1 + 's');
			observer.observe(tile);
		});
	}
})();
