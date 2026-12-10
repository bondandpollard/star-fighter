/* Original synthesised effects. No recorded audio or external dependencies. */
(function (root) {
    'use strict';
    const effects = {
        'docking-entry': [{type:'sine',from:440,to:660,duration:.25,volume:.06}],
        'docking-retry': [{type:'triangle',from:380,to:190,duration:.25,volume:.06}],
        'docking-captured': [{type:'sine',from:520,to:780,duration:.4,volume:.06}],
        'escape': [{noise:true,from:90,to:490,duration:1.4,volume:.09},{type:'triangle',from:55,to:160,duration:1.3,volume:.06}],
        'trench-entry': [{type:'triangle',from:250,to:700,duration:.4,volume:.06}],
        'gate-cleared': [{type:'sine',from:700,to:950,duration:.12,volume:.05}],
        'trench-shot': [{type:'triangle',from:180,to:820,duration:.45,volume:.08}],
        'trench-missed': [{type:'triangle',from:380,to:120,duration:.2,volume:.06}],
        'launch': [{noise:true, from:120, to:650, duration:1.5, volume:0.11},
                   {type:'triangle', from:45, to:150, duration:1.4, volume:0.075}],
        'station-detected': [{type:'sine', from:540, to:540, duration:0.15, volume:0.06},
                             {type:'sine', from:720, to:720, duration:0.2, delay:0.18, volume:0.05}],
        'enemy-hit': [{type:'triangle', from:220, to:85, duration:0.08, volume:0.07}],
        'incoming-fire': [{type:'sine', from:840, to:840, duration:0.12, volume:0.05}],
        'shield-hit': [{noise:true, from:600, to:110, duration:0.24, volume:0.13}],
        'laser-overheated': [{type:'triangle', from:400, to:160, duration:0.25, volume:0.08}],
        'game-over': [{noise:true, from:950, to:70, duration:1.1, volume:0.14}],
        'mission-complete': [{type:'triangle', from:440, to:660, duration:0.24, volume:0.07}, {type:'triangle', from:660, to:880, duration:0.45, delay:0.24, volume:0.07}],
        'player-laser': [{type:'square', from:1150, to:260, duration:0.10, volume:0.055}],
        'enemy-laser': [{type:'sawtooth', from:180, to:430, duration:0.16, volume:0.07}],
        'enemy-destroyed': [{noise:true, from:1800, to:180, duration:0.32, volume:0.12}],
        'hyperspace': [{type:'triangle', from:75, to:1500, duration:0.85, volume:0.08},
                      {type:'triangle', from:1500, to:95, duration:0.65, delay:0.85, volume:0.065}],
        'target-destroyed': [{noise:true, from:1200, to:65, duration:1.5, volume:0.18},
                             {type:'triangle', from:100, to:35, duration:1.1, volume:0.10}]
    };
    function createAudio(AudioContextClass) {
        let context, enabled = true, noiseBuffer;
        const active = new Set(), lastPlayed = new Map();
        // Call from a user gesture. Some mobile browsers require this to enable audio.
        function unlock() {
            if (!enabled || !AudioContextClass) return;
            try {
                if (!context) context = new AudioContextClass();
                if (context.state === 'suspended' || context.state === 'interrupted')
                    Promise.resolve(context.resume()).catch(() => {});
            } catch (_) { /* Audio failure must not interrupt the game. */ }
        }
        function stop() {
            for (const source of active) { try { source.stop(); } catch (_) {} }
            active.clear(); lastPlayed.clear();
        }
        function setEnabled(value) { enabled = Boolean(value); if (!enabled) stop(); }
        function play(name) {
            if (!enabled || !context || context.state !== 'running' || !effects[name]) return;
            const now = context.currentTime;
            // Limit repeated laser pulses when the fire button is held.
            if (name.endsWith('-laser') && now - (lastPlayed.get(name) ?? -Infinity) < 0.12) return;
            lastPlayed.set(name, now);
            try {
                for (const effect of effects[name]) {
                    const start = now + (effect.delay || 0), end = start + effect.duration;
                    const gain = context.createGain();
                    gain.gain.setValueAtTime(0.001, start);
                    gain.gain.linearRampToValueAtTime(effect.volume, start + 0.008);
                    gain.gain.exponentialRampToValueAtTime(0.001, end);
                    gain.connect(context.destination);
                    let source, filter;
                    if (effect.noise) {
                        if (!noiseBuffer) {
                            noiseBuffer = context.createBuffer(1, Math.ceil(context.sampleRate * 1.5), context.sampleRate);
                            const data = noiseBuffer.getChannelData(0);
                            for (let i = 0; i < data.length; ++i) data[i] = Math.random() * 2 - 1;
                        }
                        source = context.createBufferSource(); source.buffer = noiseBuffer;
                        filter = context.createBiquadFilter(); filter.type = 'lowpass';
                        filter.frequency.setValueAtTime(effect.from, start);
                        filter.frequency.exponentialRampToValueAtTime(effect.to, end);
                        source.connect(filter); filter.connect(gain);
                    } else {
                        source = context.createOscillator(); source.type = effect.type;
                        source.frequency.setValueAtTime(effect.from, start);
                        source.frequency.exponentialRampToValueAtTime(effect.to, end);
                        source.connect(gain);
                    }
                    active.add(source);
                    source.onended = () => { active.delete(source); source.disconnect(); if (filter) filter.disconnect(); gain.disconnect(); };
                    source.start(start); source.stop(end);
                }
            } catch (_) { /* Continue silently if audio is unavailable. */ }
        }
        return { unlock, play, stop, setEnabled, get enabled() { return enabled; }, available: Boolean(AudioContextClass) };
    }
    if (typeof module !== 'undefined' && module.exports) module.exports = {createAudio};
    else root.StarfighterAudio = {createAudio};
})(typeof window === 'undefined' ? globalThis : window);
