// 音频系统
class AudioSystem {
    constructor() {
        this.bgm = null; // 背景音乐
        this.soundEffects = {}; // 音效集合
        this.isMuted = localStorage.getItem('gameMuted') === 'true';
        this.bgmVolume = parseFloat(localStorage.getItem('bgmVolume') || '0.3');
        this.sfxVolume = parseFloat(localStorage.getItem('sfxVolume') || '0.6');
    }

    // 初始化音频系统
    init() {
        // 创建背景音乐
        this.bgm = this.createAudioElement('bgm_loop', this.generateBgmDataUri());
        this.bgm.loop = true;
        this.bgm.volume = this.bgmVolume;

        // 创建音效
        this.soundEffects['coin'] = this.createAudioElement('coin_collect', this.generateCoinSoundDataUri());
        this.soundEffects['hit'] = this.createAudioElement('hit_effect', this.generateHitSoundDataUri());
        this.soundEffects['jump'] = this.createAudioElement('jump_sound', this.generateJumpSoundDataUri());
        this.soundEffects['powerup'] = this.createAudioElement('powerup_sound', this.generatePowerupSoundDataUri());
        this.soundEffects['level_complete'] = this.createAudioElement('level_complete_sound', this.generateLevelCompleteSoundDataUri());

        // 应用音量设置
        Object.values(this.soundEffects).forEach(sound => {
            sound.volume = this.sfxVolume;
        });
    }

    // 创建音频元素
    createAudioElement(id, dataUri) {
        const audio = new Audio(dataUri);
        audio.id = id;
        return audio;
    }

    // 播放音效
    playSound(soundName) {
        if (this.isMuted) return;
        const sound = this.soundEffects[soundName];
        if (sound) {
            // 重置并播放音效
            sound.currentTime = 0;
            sound.play().catch(e => {
                console.log(`Error playing sound: ${e}`);
            });
        }
    }

    // 播放/暂停背景音乐
    toggleBgm(play) {
        if (this.isMuted) return;
        if (play && this.bgm && this.bgm.paused) {
            this.bgm.play().catch(e => {
                console.log(`Error playing BGM: ${e}`);
            });
        } else if (this.bgm && !this.bgm.paused) {
            this.bgm.pause();
        }
    }

    // 切换静音状态
    toggleMute() {
        this.isMuted = !this.isMuted;
        localStorage.setItem('gameMuted', this.isMuted.toString());
        
        if (this.isMuted) {
            if (this.bgm) this.bgm.pause();
        } else {
            if (this.bgm && !gameState.isMainMenu) {
                this.bgm.play().catch(e => console.log(`Error playing BGM: ${e}`));
            }
        }
    }

    // 设置背景音乐音量
    setBgmVolume(volume) {
        this.bgmVolume = volume;
        localStorage.setItem('bgmVolume', volume.toString());
        if (this.bgm) {
            this.bgm.volume = volume;
        }
    }

    // 设置音效音量
    setSfxVolume(volume) {
        this.sfxVolume = volume;
        localStorage.setItem('sfxVolume', volume.toString());
        Object.values(this.soundEffects).forEach(sound => {
            sound.volume = volume;
        });
    }

    // 使用Web Audio API生成背景音乐的Data URI
    generateBgmDataUri() {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        const analyser = audioContext.createAnalyser();
        const dataArray = new Float32Array(44100 * 2); // 2秒音频数据

        oscillator.type = 'sine';
        oscillator.frequency.value = 330; // A4
        gainNode.gain.value = 0.3;

        oscillator.connect(gainNode);
        gainNode.connect(analyser);
        analyser.connect(audioContext.destination);

        // 简单的旋律生成
        const duration = 2;
        const sampleRate = audioContext.sampleRate;
        const frameCount = sampleRate * duration;
        const buffer = audioContext.createBuffer(1, frameCount, sampleRate);
        const channelData = buffer.getChannelData(0);

        // 创建一个简单的循环旋律
        const notes = [330, 392, 440, 392, 330, 294, 330, 392]; // A4, G4, A4, G4, A4, D4, A4, G4
        const noteLength = frameCount / notes.length;

        for (let i = 0; i < frameCount; i++) {
            const noteIndex = Math.floor(i / noteLength);
            const frequency = notes[noteIndex];
            const time = i / sampleRate;
            channelData[i] = Math.sin(2 * Math.PI * frequency * time) * 0.3;
        }

        // 转换为WAV格式的Data URI
        return this.bufferToWaveDataUri(buffer);
    }

    // 生成金币音效的Data URI
    generateCoinSoundDataUri() {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const duration = 0.3;
        const sampleRate = audioContext.sampleRate;
        const frameCount = sampleRate * duration;
        const buffer = audioContext.createBuffer(1, frameCount, sampleRate);
        const channelData = buffer.getChannelData(0);

        for (let i = 0; i < frameCount; i++) {
            const time = i / sampleRate;
            // 上升的音调效果
            const frequency = 660 + 660 * time / duration;
            // 衰减的音量
            const volume = Math.exp(-5 * time);
            channelData[i] = Math.sin(2 * Math.PI * frequency * time) * volume;
        }

        return this.bufferToWaveDataUri(buffer);
    }

    // 生成撞击音效的Data URI
    generateHitSoundDataUri() {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const duration = 0.5;
        const sampleRate = audioContext.sampleRate;
        const frameCount = sampleRate * duration;
        const buffer = audioContext.createBuffer(1, frameCount, sampleRate);
        const channelData = buffer.getChannelData(0);

        for (let i = 0; i < frameCount; i++) {
            const time = i / sampleRate;
            // 下降的音调效果
            const frequency = 440 - 220 * time / duration;
            // 快速衰减的音量
            const volume = Math.exp(-8 * time);
            // 添加一些噪声效果
            const noise = (Math.random() * 2 - 1) * 0.1 * volume;
            channelData[i] = Math.sin(2 * Math.PI * frequency * time) * volume + noise;
        }

        return this.bufferToWaveDataUri(buffer);
    }

    // 生成跳跃音效的Data URI
    generateJumpSoundDataUri() {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const duration = 0.3;
        const sampleRate = audioContext.sampleRate;
        const frameCount = sampleRate * duration;
        const buffer = audioContext.createBuffer(1, frameCount, sampleRate);
        const channelData = buffer.getChannelData(0);

        for (let i = 0; i < frameCount; i++) {
            const time = i / sampleRate;
            // 双音效果
            const freq1 = 440 + 220 * time / duration;
            const freq2 = 554 + 277 * time / duration;
            // 衰减的音量
            const volume = Math.exp(-6 * time);
            channelData[i] = (Math.sin(2 * Math.PI * freq1 * time) + Math.sin(2 * Math.PI * freq2 * time)) * volume * 0.5;
        }

        return this.bufferToWaveDataUri(buffer);
    }

    // 生成道具音效的Data URI
    generatePowerupSoundDataUri() {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const duration = 0.6;
        const sampleRate = audioContext.sampleRate;
        const frameCount = sampleRate * duration;
        const buffer = audioContext.createBuffer(1, frameCount, sampleRate);
        const channelData = buffer.getChannelData(0);

        for (let i = 0; i < frameCount; i++) {
            const time = i / sampleRate;
            // 三段式音效
            let frequency;
            if (time < 0.2) {
                frequency = 262 + 131 * time / 0.2; // C4 to C5
            } else if (time < 0.4) {
                frequency = 392 + 98 * (time - 0.2) / 0.2; // G4 to B4
            } else {
                frequency = 523 - 261 * (time - 0.4) / 0.2; // C5 to C4
            }
            // 衰减的音量
            const volume = Math.exp(-4 * time);
            channelData[i] = Math.sin(2 * Math.PI * frequency * time) * volume;
        }

        return this.bufferToWaveDataUri(buffer);
    }

    // 生成关卡完成音效的Data URI
    generateLevelCompleteSoundDataUri() {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const duration = 1;
        const sampleRate = audioContext.sampleRate;
        const frameCount = sampleRate * duration;
        const buffer = audioContext.createBuffer(1, frameCount, sampleRate);
        const channelData = buffer.getChannelData(0);

        // 简单的胜利旋律
        const notes = [262, 330, 392, 523]; // C4, A4, G4, C5
        const noteLength = frameCount / notes.length;

        for (let i = 0; i < frameCount; i++) {
            const noteIndex = Math.floor(i / noteLength);
            const frequency = notes[noteIndex];
            const timeInNote = (i % noteLength) / noteLength;
            const time = i / sampleRate;
            // 每个音符的音量包络
            const envelope = Math.sin(timeInNote * Math.PI) * 0.8;
            // 整体衰减
            const volume = envelope * Math.exp(-3 * time);
            channelData[i] = Math.sin(2 * Math.PI * frequency * time) * volume;
        }

        return this.bufferToWaveDataUri(buffer);
    }

    // 将AudioBuffer转换为WAV格式的Data URI
    bufferToWaveDataUri(buffer) {
        const numberOfChannels = buffer.numberOfChannels;
        const length = buffer.length * numberOfChannels * 2 + 44;
        const arrayBuffer = new ArrayBuffer(length);
        const view = new DataView(arrayBuffer);
        
        let offset = 0;
        
        // RIFF chunk descriptor
        this.writeString(view, offset, 'RIFF');
        offset += 4;
        view.setUint32(offset, length - 8, true);
        offset += 4;
        this.writeString(view, offset, 'WAVE');
        offset += 4;
        
        // FMT sub-chunk
        this.writeString(view, offset, 'fmt ');
        offset += 4;
        view.setUint32(offset, 16, true);
        offset += 4;
        view.setUint16(offset, 1, true);
        offset += 2;
        view.setUint16(offset, numberOfChannels, true);
        offset += 2;
        view.setUint32(offset, buffer.sampleRate, true);
        offset += 4;
        view.setUint32(offset, buffer.sampleRate * 2 * numberOfChannels, true);
        offset += 4;
        view.setUint16(offset, numberOfChannels * 2, true);
        offset += 2;
        view.setUint16(offset, 16, true);
        offset += 2;
        
        // DATA sub-chunk
        this.writeString(view, offset, 'data');
        offset += 4;
        view.setUint32(offset, buffer.length * numberOfChannels * 2, true);
        offset += 4;
        
        // 写入音频数据
        for (let i = 0; i < buffer.length; i++) {
            for (let channel = 0; channel < numberOfChannels; channel++) {
                const sample = Math.max(-1, Math.min(1, buffer.getChannelData(channel)[i]));
                view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7FFF, true);
                offset += 2;
            }
        }
        
        return 'data:audio/wav;base64,' + this.arrayBufferToBase64(arrayBuffer);
    }

    // 辅助函数：写入字符串到DataView
    writeString(view, offset, string) {
        for (let i = 0; i < string.length; i++) {
            view.setUint8(offset + i, string.charCodeAt(i));
        }
    }

    // 辅助函数：ArrayBuffer转Base64
    arrayBufferToBase64(buffer) {
        let binary = '';
        const bytes = new Uint8Array(buffer);
        const len = bytes.byteLength;
        for (let i = 0; i < len; i++) {
            binary += String.fromCharCode(bytes[i]);
        }
        return window.btoa(binary);
    }
}

// 创建音频系统实例并添加到window对象
window.audioSystem = new AudioSystem();

// 等待用户交互后初始化音频（浏览器限制）
function initAudioOnUserInteraction() {
    function initAndRemoveListener() {
        if (window.audioSystem) {
            window.audioSystem.init();
            document.removeEventListener('click', initAndRemoveListener);
            document.removeEventListener('keydown', initAndRemoveListener);
        }
    }
    
    document.addEventListener('click', initAndRemoveListener);
    document.addEventListener('keydown', initAndRemoveListener);
}

// 在页面加载时设置用户交互监听器
window.addEventListener('load', initAudioOnUserInteraction);