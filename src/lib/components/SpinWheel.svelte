<script lang="ts">
  export interface WheelCandidate {
    id: number;
    fullName: string;
    institution: string;
  }

  let {
    candidates = [],
    spinning = false,
    targetWinnerId = null,
    onSpinComplete = () => {}
  }: {
    candidates: WheelCandidate[];
    spinning: boolean;
    targetWinnerId: number | null;
    onSpinComplete: () => void;
  } = $props();

  let canvasEl: HTMLCanvasElement | undefined = $state();
  let currentAngle = 0;
  let rafId = 0;
  let lastTimestamp = 0;

  // Spin & deceleration state
  let decelerating = false;
  let spinStartTime = 0;
  let decelStartAngle = 0;
  let decelTargetAngle = 0;
  let decelStartTime = 0;
  const FAST_SPIN_MS = 2200;
  const FAST_SPIN_SPEED = Math.PI * 10; // ~5 rotations per second
  const DECEL_DURATION_MS = 6000;
  const EXTRA_ROTATIONS = 8;

  const PALETTE = [
    '#1d4ed8', // blue-700
    '#0f172a', // slate-900
    '#2563eb', // blue-600
    '#334155', // slate-700
    '#0284c7', // sky-600
    '#1e40af', // blue-800
    '#475569', // slate-600
    '#0369a1'  // sky-700
  ];

  function drawWheel(angle: number, list: WheelCandidate[]) {
    if (!canvasEl) return;
    const ctx = canvasEl.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = canvasEl.getBoundingClientRect();
    const size = Math.max(260, Math.min(rect.width || 420, 480));

    if (canvasEl.width !== Math.round(size * dpr) || canvasEl.height !== Math.round(size * dpr)) {
      canvasEl.width = Math.round(size * dpr);
      canvasEl.height = Math.round(size * dpr);
    }

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, size, size);

    const cx = size / 2;
    const cy = size / 2;
    const radius = size / 2 - 14;

    // Outer ring
    ctx.beginPath();
    ctx.arc(cx, cy, radius + 6, 0, Math.PI * 2);
    ctx.fillStyle = '#e2e8f0';
    ctx.fill();

    if (list.length === 0) {
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fillStyle = '#f8fafc';
      ctx.fill();
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = '#64748b';
      ctx.font = '600 14px system-ui, -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('Tidak ada kandidat', cx, cy);
      ctx.restore();
      return;
    }

    const sliceAngle = (Math.PI * 2) / list.length;
    const fontSize = list.length > 36 ? 9 : list.length > 18 ? 11 : 13;

    for (let i = 0; i < list.length; i++) {
      const start = angle + i * sliceAngle;
      const end = start + sliceAngle;

      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, radius, start, end);
      ctx.closePath();
      ctx.fillStyle = PALETTE[i % PALETTE.length];
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.35)';
      ctx.lineWidth = list.length > 40 ? 0.75 : 1.5;
      ctx.stroke();

      // Label
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(start + sliceAngle / 2);
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#ffffff';
      ctx.font = `600 ${fontSize}px system-ui, -apple-system, sans-serif`;

      const rawName = list[i].fullName;
      const maxChars = list.length > 24 ? 12 : 18;
      const label =
        rawName.length > maxChars ? rawName.slice(0, maxChars - 1) + '…' : rawName;
      ctx.fillText(label, radius - 14, 0);
      ctx.restore();
    }

    // Center hub
    ctx.beginPath();
    ctx.arc(cx, cy, 22, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.strokeStyle = '#1d4ed8';
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, cy, 7, 0, Math.PI * 2);
    ctx.fillStyle = '#1d4ed8';
    ctx.fill();

    // Top pointer triangle
    ctx.beginPath();
    ctx.moveTo(cx - 12, 2);
    ctx.lineTo(cx + 12, 2);
    ctx.lineTo(cx, 24);
    ctx.closePath();
    ctx.fillStyle = '#e11d48';
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.restore();
  }

  function startDeceleration(winnerId: number, list: WheelCandidate[]) {
    const index = list.findIndex((c) => c.id === winnerId);
    if (index === -1 || list.length === 0) {
      decelerating = false;
      onSpinComplete();
      return;
    }

    const sliceAngle = (Math.PI * 2) / list.length;
    // Pointer is at -Math.PI / 2 (12 o'clock)
    const desiredMod = -Math.PI / 2 - (index + 0.5) * sliceAngle;
    const twoPi = Math.PI * 2;
    const currentMod = ((currentAngle % twoPi) + twoPi) % twoPi;
    const desiredPositiveMod = ((desiredMod % twoPi) + twoPi) % twoPi;
    let delta = desiredPositiveMod - currentMod;
    if (delta <= 0) delta += twoPi;

    decelStartAngle = currentAngle;
    decelTargetAngle = currentAngle + delta + twoPi * EXTRA_ROTATIONS;
    decelStartTime = performance.now();
    decelerating = true;
  }

  $effect(() => {
    const list = candidates;
    const isSpinning = spinning;
    const winnerId = targetWinnerId;

    if (!isSpinning && !decelerating) {
      spinStartTime = 0;
      drawWheel(currentAngle, list);
      return;
    }

    const nowInit = performance.now();
    if (isSpinning && spinStartTime === 0) {
      spinStartTime = nowInit;
    }

    lastTimestamp = nowInit;

    function tick(now: number) {
      const dt = Math.min(0.05, (now - lastTimestamp) / 1000);
      lastTimestamp = now;

      if (decelerating) {
        const elapsed = now - decelStartTime;
        const t = Math.min(1, elapsed / DECEL_DURATION_MS);
        const eased = 1 - Math.pow(1 - t, 4);
        currentAngle = decelStartAngle + (decelTargetAngle - decelStartAngle) * eased;
        drawWheel(currentAngle, list);

        if (t >= 1) {
          decelerating = false;
          spinStartTime = 0;
          onSpinComplete();
          return;
        }
      } else if (isSpinning) {
        // Fast spin phase first for smooth suspense before decelerating
        currentAngle += dt * FAST_SPIN_SPEED;
        drawWheel(currentAngle, list);

        if (winnerId !== null && now - spinStartTime >= FAST_SPIN_MS) {
          startDeceleration(winnerId, list);
        }
      }

      rafId = requestAnimationFrame(tick);
    }

    rafId = requestAnimationFrame(tick);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  });
</script>

<div class="flex flex-col items-center justify-center">
  <canvas
    bind:this={canvasEl}
    class="aspect-square w-full max-w-[440px] select-none"
    aria-label="Roda undian peserta"
  ></canvas>
</div>
