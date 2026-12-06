(function () {
    function playSynthSweep(direction) {
        try {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (!AudioCtx) return;
            const ctx = new AudioCtx();
            const now = ctx.currentTime;

            if (direction === 'to-slop') {
                // Ascending cyber-slop riser + bright chime
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.type = 'sawtooth';
                osc.frequency.setValueAtTime(140, now);
                osc.frequency.exponentialRampToValueAtTime(880, now + 0.55);

                gain.gain.setValueAtTime(0.08, now);
                gain.gain.exponentialRampToValueAtTime(0.14, now + 0.45);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.65);

                osc.connect(gain);
                gain.connect(ctx.destination);
                osc.start(now);
                osc.stop(now + 0.66);
            } else {
                // Descending CRT power-down drop
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.type = 'sine';
                osc.frequency.setValueAtTime(520, now);
                osc.frequency.exponentialRampToValueAtTime(48, now + 0.42);

                gain.gain.setValueAtTime(0.12, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);

                osc.connect(gain);
                gain.connect(ctx.destination);
                osc.start(now);
                osc.stop(now + 0.46);
            }
        } catch (_) {
            // Never block navigation if Web Audio is unavailable
        }
    }

    function spawnSparks(x, y) {
        const colors = ['#a855f7', '#22d3ee', '#ec4899', '#facc15', '#34d399'];
        for (let i = 0; i < 24; i++) {
            const spark = document.createElement('div');
            spark.className = 'slop-spark';
            spark.style.left = x + 'px';
            spark.style.top = y + 'px';
            spark.style.backgroundColor = colors[i % colors.length];
            spark.style.boxShadow = `0 0 10px ${colors[i % colors.length]}`;
            const angle = (Math.PI * 2 * i) / 24 + (Math.random() - 0.5) * 0.3;
            const dist = 90 + Math.random() * 190;
            spark.style.setProperty('--tx', Math.cos(angle) * dist + 'px');
            spark.style.setProperty('--ty', Math.sin(angle) * dist + 'px');
            document.body.appendChild(spark);
            setTimeout(() => spark.remove(), 750);
        }
    }

    function runToSlopExit(href, originX, originY) {
        playSynthSweep('to-slop');

        const card = document.querySelector('.classic-card');
        if (card) card.classList.add('glitch-out');

        const bg = document.querySelector('.background-animated');
        if (bg) bg.classList.add('warp-speed');

        spawnSparks(originX, originY);

        const overlay = document.createElement('div');
        overlay.id = 'slop-transition-overlay';
        overlay.style.setProperty('--cx', originX + 'px');
        overlay.style.setProperty('--cy', originY + 'px');
        overlay.innerHTML = `
            <div class="slop-hud">
                <div class="slop-hud-badge" id="slop-hud-text">⚡ SLOPIFYING...</div>
                <div class="slop-progress-track">
                    <div class="slop-progress-fill"></div>
                </div>
            </div>
        `;
        document.body.appendChild(overlay);

        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                overlay.classList.add('expand');
            });
        });

        setTimeout(() => {
            const badge = document.getElementById('slop-hud-text');
            if (badge) badge.textContent = '1000% VIBE OVERDRIVE';
        }, 360);

        setTimeout(() => {
            sessionStorage.setItem('slop_transition', 'to-slop');
            window.location.href = href;
        }, 780);
    }

    function runToClassicExit(href) {
        playSynthSweep('to-classic');

        const overlay = document.createElement('div');
        overlay.id = 'crt-overlay';
        overlay.innerHTML = `<div class="crt-badge">🧹 PURGING AI SLOP...</div>`;
        document.body.appendChild(overlay);
        document.body.classList.add('crt-power-off');

        setTimeout(() => {
            sessionStorage.setItem('slop_transition', 'to-classic');
            window.location.href = href;
        }, 560);
    }

    document.addEventListener('click', (e) => {
        const link = e.target.closest('a[data-transition]');
        if (!link) return;
        if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;

        e.preventDefault();
        const mode = link.getAttribute('data-transition');
        const href = link.getAttribute('href');

        if (mode === 'to-slop') {
            const rect = link.getBoundingClientRect();
            const originX = e.clientX || rect.left + rect.width / 2;
            const originY = e.clientY || rect.top + rect.height / 2;
            runToSlopExit(href, originX, originY);
        } else if (mode === 'to-classic') {
            runToClassicExit(href);
        }
    });

    document.addEventListener('DOMContentLoaded', () => {
        const pending = sessionStorage.getItem('slop_transition');
        if (!pending) return;
        sessionStorage.removeItem('slop_transition');

        if (pending === 'to-slop') {
            const ring = document.createElement('div');
            ring.className = 'slop-shockwave';
            document.body.appendChild(ring);

            const card = document.querySelector('main.glow-card');
            if (card) card.classList.add('slop-slam-in');

            setTimeout(() => {
                document.documentElement.classList.remove('entering-slop');
                ring.remove();
                if (card) card.classList.remove('slop-slam-in');
            }, 650);
        } else if (pending === 'to-classic') {
            const card = document.querySelector('.classic-card');
            if (card) card.classList.add('classic-pop-in');

            setTimeout(() => {
                document.documentElement.classList.remove('entering-classic');
                if (card) card.classList.remove('classic-pop-in');
            }, 520);
        }
    });

    window.addEventListener('pageshow', () => {
        document.documentElement.classList.remove('entering-slop', 'entering-classic');
        document.body.classList.remove('crt-power-off');
        const slopOverlay = document.getElementById('slop-transition-overlay');
        if (slopOverlay) slopOverlay.remove();
        const crtOverlay = document.getElementById('crt-overlay');
        if (crtOverlay) crtOverlay.remove();
        const card = document.querySelector('.classic-card');
        if (card) card.classList.remove('glitch-out', 'classic-pop-in');
        const bg = document.querySelector('.background-animated');
        if (bg) bg.classList.remove('warp-speed');
    });
})();
