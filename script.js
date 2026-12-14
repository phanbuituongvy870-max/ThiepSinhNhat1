document.addEventListener("DOMContentLoaded", () => {
    const canvas = document.getElementById("mainCanvas");
    const ctx = canvas.getContext("2d", { alpha: true });

    const envelopeStage = document.getElementById("envelopeStage");
    const envelopeWrapper = document.getElementById("envelopeWrapper");
    const closeBtn = document.getElementById("closeBtn");

    let width, height, dpr, isMobile;
    function resize() {
        dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        width = window.innerWidth;
        height = window.innerHeight;
        isMobile = width < 640;
        canvas.width = width * dpr;
        canvas.height = height * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();

    // ================= 1. NỀN SAO & SAO BĂNG CHẬM =================
    const bgStars = [];
    const shootingStars = [];

    function initStars() {
        bgStars.length = 0;
        const count = isMobile ? 70 : 120;
        for (let i = 0; i < count; i++) {
            bgStars.push({
                x: Math.random() * width,
                y: Math.random() * height,
                r: Math.random() * 1.5 + 0.4,
                phase: Math.random() * Math.PI * 2,
                speed: Math.random() * 0.018 + 0.008,
                vy: -(Math.random() * 0.14 + 0.03)
            });
        }
    }
    initStars();

    function spawnShootingStar() {
        if (shootingStars.length >= 2) return;
        shootingStars.push({
            x: Math.random() * width * 0.8,
            y: Math.random() * height * 0.28,
            vx: Math.random() * 5.2 + 3.8,
            vy: Math.random() * 2 + 1.4,
            alpha: 0.85
        });
    }
    const meteorTimer = setInterval(spawnShootingStar, 3800);

    // ================= 2. VÒNG SÓNG ÁNH SÁNG =================
    const shockwaves = [];
    function spawnShockwave(color = "rgba(255, 36, 85, 0.5)") {
        if (shockwaves.length >= 3) return;
        shockwaves.push({
            x: width * 0.5,
            y: height * 0.5,
            r: 40,
            maxR: Math.max(width, height) * 0.46,
            alpha: 0.65,
            color
        });
    }

    // ================= 3. PHÁO HOA NHẸ MƯỢT =================
    const fireworks = [];
    const palette = [
        "#ff2a5f", "#ffbe0b", "#00f5d4", "#4cc9f0",
        "#f72585", "#a855f7", "#ffffff"
    ];

    class FireworkParticle {
        constructor(x, y, vx, vy, color, size, decay) {
            this.x = x;
            this.y = y;
            this.vx = vx;
            this.vy = vy;
            this.color = color;
            this.size = size;
            this.alpha = 1;
            this.decay = decay;
            this.gravity = 0.035;
        }

        update() {
            this.vx *= 0.985;
            this.vy = this.vy * 0.985 + this.gravity;
            this.x += this.vx;
            this.y += this.vy;
            this.alpha -= this.decay;
        }

        draw() {
            ctx.globalAlpha = this.alpha > 0 ? this.alpha : 0;
            ctx.fillStyle = this.color;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    function launchFirework(x, y, count) {
        const total = count || (isMobile ? 38 : 58);
        if (fireworks.length > 240) return;
        const mainColor = palette[(Math.random() * palette.length) | 0];
        const secondColor = palette[(Math.random() * palette.length) | 0];
        for (let i = 0; i < total; i++) {
            const angle = (Math.PI * 2 * i) / total;
            const ring = (i & 1) === 0 ? 1 : 0.65;
            const speed = (Math.random() * 3.4 + 1.5) * ring;
            const color = i % 3 === 0 ? secondColor : mainColor;
            fireworks.push(
                new FireworkParticle(
                    x,
                    y,
                    Math.cos(angle) * speed,
                    Math.sin(angle) * speed,
                    color,
                    Math.random() * 2 + 1.2,
                    0.011
                )
            );
        }
    }

    // ================= 4. TẠO HÌNH BÁNH SINH NHẬT 3 TẦNG + NẾN + NGỌN LỬA =================
    function buildCakePoints(count) {
        const cx = width * 0.5;
        const scale = Math.min(width * 0.78, height * 0.68, 410);

        const tier1W = scale * 0.86; // Tầng 1 (dưới cùng - rộng nhất)
        const tier1H = scale * 0.18;
        const tier2W = scale * 0.66; // Tầng 2 (giữa)
        const tier2H = scale * 0.16;
        const tier3W = scale * 0.46; // Tầng 3 (trên cùng)
        const tier3H = scale * 0.15;

        const totalCakeH = tier1H + tier2H + tier3H;
        const baseY = height * 0.5 + totalCakeH * 0.52;

        const tier1Top = baseY - tier1H;
        const tier2Top = tier1Top - tier2H;
        const tier3Top = tier2Top - tier3H;

        const candleOffsets = [-tier3W * 0.28, 0, tier3W * 0.28];
        const candleH = scale * 0.13;
        const candleW = Math.max(5, scale * 0.022);

        const points = [];

        for (let i = 0; i < count; i++) {
            const ratio = i / count;

            if (ratio < 0.28) {
                // Tầng 1: hồng dâu + viền kem trắng
                const px = cx + (Math.random() - 0.5) * tier1W;
                const py = tier1Top + Math.random() * tier1H;
                const isCream = Math.abs(py - tier1Top) < tier1H * 0.18;
                points.push({
                    x: px,
                    y: py,
                    color: isCream ? "#fff0f5" : (Math.random() < 0.72 ? "#ff4d6d" : "#ff8fab"),
                    role: "cake"
                });
            } else if (ratio < 0.52) {
                // Tầng 2: tím hồng + viền kem vàng nhạt
                const px = cx + (Math.random() - 0.5) * tier2W;
                const py = tier2Top + Math.random() * tier2H;
                const isCream = Math.abs(py - tier2Top) < tier2H * 0.18;
                points.push({
                    x: px,
                    y: py,
                    color: isCream ? "#fff8d6" : (Math.random() < 0.72 ? "#c77dff" : "#f72585"),
                    role: "cake"
                });
            } else if (ratio < 0.72) {
                // Tầng 3: xanh ngọc + viền kem trắng
                const px = cx + (Math.random() - 0.5) * tier3W;
                const py = tier3Top + Math.random() * tier3H;
                const isCream = Math.abs(py - tier3Top) < tier3H * 0.2;
                points.push({
                    x: px,
                    y: py,
                    color: isCream ? "#ffffff" : (Math.random() < 0.72 ? "#4cc9f0" : "#00f5d4"),
                    role: "cake"
                });
            } else if (ratio < 0.84) {
                // 3 cây nến trên đỉnh tầng 3
                const cIdx = i % candleOffsets.length;
                const candleX = cx + candleOffsets[cIdx];
                const px = candleX + (Math.random() - 0.5) * candleW;
                const py = tier3Top - Math.random() * candleH;
                points.push({
                    x: px,
                    y: py,
                    color: Math.random() < 0.5 ? "#ffffff" : "#ffbe0b",
                    role: "candle"
                });
            } else {
                // Ngọn lửa bập bùng trên đầu nến
                const cIdx = i % candleOffsets.length;
                const flameBaseX = cx + candleOffsets[cIdx];
                const flameBaseY = tier3Top - candleH;
                const t = Math.random();
                const spread = (1 - t) * (candleW * 1.45) + 1.5;
                const px = flameBaseX + (Math.random() - 0.5) * spread;
                const py = flameBaseY - t * (scale * 0.095);
                const flameColor = t > 0.65 ? "#fff3b0" : (t > 0.3 ? "#ffbe0b" : "#ff4d00");

                points.push({
                    x: px,
                    y: py,
                    baseX: flameBaseX,
                    baseY: flameBaseY,
                    t,
                    color: flameColor,
                    role: "flame"
                });
            }
        }
        return points;
    }

    // ================= 5. HẠT TRÁI TIM -> BÁNH 3 TẦNG & NẾN & LỬA -> QUANH CHỮ =================
    class MorphParticle {
        constructor(heartX, heartY, cakePt, orbitAngle, orbitRadiusX, orbitRadiusY, isRim) {
            const angle = Math.random() * Math.PI * 2;
            const dist = Math.max(width, height) * 0.65;
            this.x = width * 0.5 + Math.cos(angle) * dist;
            this.y = height * 0.5 + Math.sin(angle) * dist;

            this.baseHeartX = heartX;
            this.baseHeartY = heartY;
            this.cakePt = cakePt;

            this.orbitAngle = orbitAngle;
            this.orbitRadiusX = orbitRadiusX;
            this.orbitRadiusY = orbitRadiusY;

            this.vx = 0;
            this.vy = 0;
            this.size = isRim ? Math.random() * 2 + 1.4 : Math.random() * 1.6 + 1;
            this.alpha = 1;
            this.mode = "heart";
            this.heartColor = isRim ? "#ff1e56" : "#ff5c8a";
            this.color = this.heartColor;
            this.sparkleColor = palette[(Math.random() * palette.length) | 0];
            this.phase = Math.random() * Math.PI * 2;
        }

        triggerCake() {
            this.mode = "cake";
            this.color = this.cakePt.color;
        }

        triggerExplode() {
            this.mode = "explode";
            const dx = this.x - width * 0.5;
            const dy = this.y - height * 0.5;
            const angle = Math.atan2(dy, dx) + (Math.random() - 0.5) * 0.7;
            const speed = Math.random() * 5 + 1.5;
            this.vx = Math.cos(angle) * speed;
            this.vy = Math.sin(angle) * speed;
            this.color = this.sparkleColor;
        }

        triggerSparkleAroundText() {
            this.mode = "sparkle";
            this.color = this.sparkleColor;
        }

        triggerFadeOut() {
            this.mode = "fade";
            this.vx = (Math.random() - 0.5) * 1.4;
            this.vy = -(Math.random() * 1.4 + 0.4);
        }

        update(time, beatScale) {
            if (this.mode === "heart") {
                const cx = width * 0.5;
                const cy = height * 0.5;
                const tx = cx + (this.baseHeartX - cx) * beatScale;
                const ty = cy + (this.baseHeartY - cy) * beatScale;
                this.x += (tx - this.x) * 0.045;
                this.y += (ty - this.y) * 0.045;
            } else if (this.mode === "cake") {
                let tx = this.cakePt.x;
                let ty = this.cakePt.y;
                if (this.cakePt.role === "flame") {
                    const sway = Math.sin(time * 0.011 + this.phase) * 4.5 * this.cakePt.t;
                    const flicker = 0.82 + 0.25 * Math.sin(time * 0.017 + this.phase * 2);
                    const dyFromBase = (this.cakePt.baseY - this.cakePt.y) * flicker;
                    tx = this.cakePt.x + sway;
                    ty = this.cakePt.baseY - dyFromBase;
                }
                this.x += (tx - this.x) * 0.042;
                this.y += (ty - this.y) * 0.042;
            } else if (this.mode === "explode") {
                this.vx *= 0.945;
                this.vy *= 0.945;
                this.x += this.vx;
                this.y += this.vy;
            } else if (this.mode === "sparkle") {
                const ang = this.orbitAngle + time * 0.0005;
                const tx = width * 0.5 + Math.cos(ang) * this.orbitRadiusX;
                const ty = height * 0.5 + Math.sin(ang) * this.orbitRadiusY;
                this.x += (tx - this.x) * 0.035;
                this.y += (ty - this.y) * 0.035;
            } else if (this.mode === "fade") {
                this.x += this.vx;
                this.y += this.vy;
                this.alpha -= 0.015;
            }
        }

        draw(time) {
            if (this.alpha <= 0) return;
            const pulse = 0.78 + 0.22 * Math.sin(time * 0.006 + this.phase);
            ctx.globalAlpha = this.alpha * pulse;
            ctx.fillStyle = this.color;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    let morphParticles = [];

    function setupParticles() {
        morphParticles = [];
        const total = isMobile ? 680 : 1020;
        const cakePoints = buildCakePoints(total);

        const cx = width * 0.5;
        const cy = height * 0.5;
        const heartScale = Math.min(width, height) * 0.021;
        const rx = Math.min(width * 0.44, 420);
        const ry = Math.min(height * 0.28, 170);

        for (let i = 0; i < total; i++) {
            const t = (Math.PI * 2 * i) / total + (Math.random() - 0.5) * 0.04;
            const isRim = (i & 1) === 0;
            const r = isRim ? 0.94 + Math.random() * 0.08 : Math.pow(Math.random(), 0.55) * 0.92;
            const sinT = Math.sin(t);
            const hx = cx + 16 * sinT * sinT * sinT * heartScale * r;
            const hy = cy - (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * heartScale * r;

            const orbitAngle = (Math.PI * 2 * i) / total;
            const spread = 0.45 + Math.random() * 0.65;

            morphParticles.push(
                new MorphParticle(
                    hx,
                    hy,
                    cakePoints[i],
                    orbitAngle,
                    rx * spread,
                    ry * spread,
                    isRim
                )
            );
        }
    }
    setupParticles();

    window.addEventListener("resize", () => {
        resize();
        initStars();
        setupParticles();
    });

    // ================= 6. VẼ CHỮ "Happy Birthday" RÕ NÉT =================
    let titleAlpha = 0;
    let titleTargetAlpha = 0;

    function drawHappyBirthdayText(time) {
        titleAlpha += (titleTargetAlpha - titleAlpha) * 0.045;
        if (titleAlpha <= 0.01) return;

        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, titleAlpha));

        let fontSize = Math.min(width * 0.135, 118);
        if (isMobile) {
            fontSize = Math.min(width * 0.175, 76);
        }

        const grad = ctx.createLinearGradient(width * 0.15, 0, width * 0.85, 0);
        grad.addColorStop(0, "#ff2a5f");
        grad.addColorStop(0.25, "#ffbe0b");
        grad.addColorStop(0.5, "#00f5d4");
        grad.addColorStop(0.75, "#4cc9f0");
        grad.addColorStop(1, "#ff4da6");

        ctx.font = `700 ${fontSize}px 'Dancing Script', cursive`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = grad;

        const floatY = Math.sin(time * 0.0022) * 5;
        const scalePop = 0.94 + 0.06 * titleAlpha;

        ctx.translate(width * 0.5, height * 0.5 + floatY);
        ctx.scale(scalePop, scalePop);

        if (isMobile) {
            ctx.fillText("Happy", 0, -fontSize * 0.58);
            ctx.fillText("Birthday", 0, fontSize * 0.58);
        } else {
            ctx.fillText("Happy Birthday", 0, 0);
        }

        ctx.restore();
    }

    // ================= 7. VÒNG LẶP CHÍNH =================
    let phase = "heart";
    let lastWaveTime = 0;
    let stopCanvasWhenDone = false;

    function render(time) {
        ctx.globalAlpha = 1;
        ctx.fillStyle = "rgba(4, 2, 10, 0.28)";
        ctx.fillRect(0, 0, width, height);

        for (let i = 0; i < bgStars.length; i++) {
            const s = bgStars[i];
            s.phase += s.speed;
            s.y += s.vy;
            if (s.y < 0) s.y = height;
            ctx.globalAlpha = 0.28 + 0.55 * Math.abs(Math.sin(s.phase));
            ctx.fillStyle = "#fff";
            ctx.beginPath();
            ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
            ctx.fill();
        }

        for (let i = shootingStars.length - 1; i >= 0; i--) {
            const st = shootingStars[i];
            st.x += st.vx;
            st.y += st.vy;
            st.alpha -= 0.015;
            ctx.globalAlpha = st.alpha > 0 ? st.alpha : 0;
            ctx.strokeStyle = "#fff";
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.moveTo(st.x, st.y);
            ctx.lineTo(st.x - st.vx * 5, st.y - st.vy * 5);
            ctx.stroke();
            if (st.alpha <= 0) shootingStars.splice(i, 1);
        }

        for (let i = shockwaves.length - 1; i >= 0; i--) {
            const sw = shockwaves[i];
            sw.r += 5;
            sw.alpha -= 0.012;
            ctx.globalAlpha = sw.alpha > 0 ? sw.alpha : 0;
            ctx.strokeStyle = sw.color;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
            ctx.stroke();
            if (sw.alpha <= 0 || sw.r >= sw.maxR) shockwaves.splice(i, 1);
        }

        let beatScale = 1;
        if (phase === "heart") {
            const beat = Math.sin(time * 0.0045);
            beatScale = 1 + Math.max(0, beat) * 0.075;
            if (beat > 0.96 && time - lastWaveTime > 1200) {
                lastWaveTime = time;
                spawnShockwave("rgba(255, 30, 75, 0.5)");
            }
        }

        for (let i = morphParticles.length - 1; i >= 0; i--) {
            morphParticles[i].update(time, beatScale);
            morphParticles[i].draw(time);
            if (morphParticles[i].alpha <= 0) morphParticles.splice(i, 1);
        }

        drawHappyBirthdayText(time);

        for (let i = fireworks.length - 1; i >= 0; i--) {
            fireworks[i].update();
            fireworks[i].draw();
            if (fireworks[i].alpha <= 0) fireworks.splice(i, 1);
        }

        if (
            stopCanvasWhenDone &&
            titleAlpha <= 0.02 &&
            morphParticles.length === 0 &&
            fireworks.length === 0 &&
            shockwaves.length === 0
        ) {
            ctx.clearRect(0, 0, width, height);
            return;
        }

        requestAnimationFrame(render);
    }
    requestAnimationFrame(render);

    // ================= 8. KỊCH BẢN CHẬM RÃI (~7.5s BÁNH 3 TẦNG -> HAPPY BIRTHDAY -> LÁ THƯ) =================
    setTimeout(() => spawnShockwave("rgba(255, 30, 75, 0.55)"), 1100);

    setTimeout(() => {
        phase = "cake";
        morphParticles.forEach(p => p.triggerCake());
        spawnShockwave("rgba(255, 190, 11, 0.55)");
    }, 3600);

    setTimeout(() => {
        phase = "explode";
        morphParticles.forEach(p => p.triggerExplode());
        launchFirework(width * 0.25, height * 0.28);
        setTimeout(() => launchFirework(width * 0.75, height * 0.28), 500);
    }, 11100);

    setTimeout(() => {
        phase = "sparkle";
        titleTargetAlpha = 1;
        morphParticles.forEach(p => p.triggerSparkleAroundText());
        launchFirework(width * 0.5, height * 0.22);
    }, 12100);

    setTimeout(() => {
        phase = "fade";
        titleTargetAlpha = 0;
        morphParticles.forEach(p => p.triggerFadeOut());
        clearInterval(meteorTimer);
    }, 16600);

    setTimeout(() => {
        envelopeStage.classList.add("active");
        launchFirework(width * 0.3, height * 0.25);
        setTimeout(() => launchFirework(width * 0.7, height * 0.25), 600);
        stopCanvasWhenDone = true;
    }, 18200);

    // ================= 9. CLICK PHONG THƯ TRẮNG -> LÁ THƯ TRƯỢT LÊN =================
    envelopeWrapper.addEventListener("click", () => {
        if (envelopeWrapper.classList.contains("sliding") || envelopeWrapper.classList.contains("open")) {
            return;
        }
        envelopeWrapper.classList.add("sliding");
        setTimeout(() => {
            envelopeWrapper.classList.remove("sliding");
            envelopeWrapper.classList.add("open");
        }, 750);
    });

    closeBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        envelopeWrapper.classList.remove("open", "sliding");
    });
});
