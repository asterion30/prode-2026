// ==============================================================================
// 🎵 SAPATE HUB // ASTERION30 AUDIO STREAMER (Barra 02: Header Streamer Ticker)
// DevSecOps Hardened: No inline scripts, CSP compliant, Mobile-Ready
// ==============================================================================

// Lista completa y verificada de las 52 canciones de Asterion30
const ASTERION_TRACKS = [
  'SK8bhuGcmmU', 'hN3Ey6pkvRU', 'xVBP3WpnPkA', 'Xio6N5rmYaE',
  'NDodkN0o_No', 'dem-zDhfqS8', 'Ghd66dTfEqY', '1VXSf0SUgFY',
  'wbSmtxjCxhE', 'QV453XFlwUE', 'MG-x3uUuS0g', '6JUFr70lhE0',
  '4vr1Ec4NtKM', 'xbPO9ispr4c', 'mHcox1NbVrI', 'lfIWaWnLdtM',
  'Pbxr78ibmdU', 'QheqVJWxiQ8', 'fYcMtAdAY9w', 'EQF1G7i56f0',
  'MU63QyOfSY4', 'DQuXCcHY-tc', 'lJyAYoSP3AM', '7gqne5_Yl58',
  '_yEtQ3j9BKg', 'UsHDlam4nR4', 'xJHSLzpnHdk', 'jTf9P6rnKgI',
  '_HTDcboOOV4', 'dXC1m4H0zOY', 'XJJsWsv_NC0', 'f0Ng09hZ0vI',
  'kxcJd-vyBJA', 'iHPfRQfaWm4', 'AoC4Ip0tG5I', 'KQ7_GC-Mwws',
  '_-VFWxVbFkE', '2bRfH2YNpYc', 'e3wBH7ByZ9U', 'ZqM7gRKBzFk',
  '2eVuWZcuqSY', 'I8z4D_EmctQ', 'LUvhQ5VFWNk', 'u1Hnz9gTOac',
  'NIUAkl1AHv4', 'nWDe6ey6tRo', 'fwBWMgO5lz4', '_llIEYG_Fr4',
  'VBn7rbR5bTg', 'Yz9x497hCUg', '8AYfbj4ZVRM', 'w8ygKXmP9ds'
];

const TRACK_TITLES = {
  'SK8bhuGcmmU': 'Terso',
  'hN3Ey6pkvRU': 'Claro',
  'xVBP3WpnPkA': 'Apacible',
  'Xio6N5rmYaE': 'Apretado',
  'NDodkN0o_No': 'Filo',
  'dem-zDhfqS8': 'Tu Cuchillo',
  'Ghd66dTfEqY': '-Hacha()',
  '1VXSf0SUgFY': 'Oxido y Dagas',
  'wbSmtxjCxhE': 'Barreras',
  'QV453XFlwUE': 'MelAnCoLíA',
  'MG-x3uUuS0g': 'Sobre La Libertad',
  '6JUFr70lhE0': 'Asinus',
  '4vr1Ec4NtKM': 'Entronizado',
  'xbPO9ispr4c': 'Gotico',
  'mHcox1NbVrI': 'Boxeo Barroco',
  'lfIWaWnLdtM': 'Destornillado',
  'Pbxr78ibmdU': 'Historia Cero',
  'QheqVJWxiQ8': 'Historia número 1000',
  'fYcMtAdAY9w': 'Guiones',
  'EQF1G7i56f0': 'Corchetes',
  'MU63QyOfSY4': 'Cuento de amor en Re',
  'DQuXCcHY-tc': 'Cuento de amor en Do',
  'lJyAYoSP3AM': 'Amarillo',
  '7gqne5_Yl58': 'Rojo',
  '_yEtQ3j9BKg': 'Mentira',
  'UsHDlam4nR4': 'Verdad',
  'xJHSLzpnHdk': 'Memoria',
  'jTf9P6rnKgI': 'Historia',
  '_HTDcboOOV4': 'Saltando',
  'dXC1m4H0zOY': 'Quietud',
  'XJJsWsv_NC0': 'Rotando',
  'f0Ng09hZ0vI': 'Rectilíneo',
  'kxcJd-vyBJA': 'Al costado',
  'iHPfRQfaWm4': 'En el centro',
  'AoC4Ip0tG5I': 'A la derecha',
  'KQ7_GC-Mwws': 'A la Izquierda',
  '_-VFWxVbFkE': 'Prado',
  '2bRfH2YNpYc': 'Presto',
  'e3wBH7ByZ9U': 'Danza',
  'ZqM7gRKBzFk': 'Paz',
  '2eVuWZcuqSY': 'Encanto del Infierno',
  'I8z4D_EmctQ': 'Sin título',
  'LUvhQ5VFWNk': 'Sin comienzo',
  'u1Hnz9gTOac': 'Repetido',
  'NIUAkl1AHv4': 'Veintidós',
  'nWDe6ey6tRo': 'Siete',
  'fwBWMgO5lz4': '6174',
  '_llIEYG_Fr4': 'Nine',
  'VBn7rbR5bTg': 'Golpe',
  'Yz9x497hCUg': 'Nublado',
  '8AYfbj4ZVRM': 'Canción de Amor',
  'w8ygKXmP9ds': 'Sabino'
};

function shuffleArray(array) {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

let player = null;
let isPlaying = false;
let isPlayerReady = false;
let pendingPlay = false;
let currentVolume = 80;
let isMuted = false;
let playlistQueue = shuffleArray(ASTERION_TRACKS);

export function initAudioStreamer() {
  const tickerContainer = document.querySelector('.header-audio-ticker');
  if (!tickerContainer) return;

  // 1. Vincular eventos de UI
  const btnPrev = document.getElementById('btnTickerPrev');
  const btnPlay = document.getElementById('btnTickerPlay');
  const btnNext = document.getElementById('btnTickerNext');
  const btnShuffle = document.getElementById('btnTickerShuffle');
  const btnMute = document.getElementById('btnTickerMute');
  const volRange = document.getElementById('volRangeHeader');

  if (btnPrev) {
    btnPrev.addEventListener('click', () => {
      if (player && typeof player.previousVideo === 'function') {
        player.previousVideo();
      }
    });
  }

  if (btnPlay) {
    btnPlay.addEventListener('click', handlePlayClick);
  }

  if (btnNext) {
    btnNext.addEventListener('click', () => {
      if (player && typeof player.nextVideo === 'function') {
        player.nextVideo();
      }
    });
  }

  if (btnShuffle) {
    btnShuffle.addEventListener('click', () => {
      if (!player) return;
      playlistQueue = shuffleArray(ASTERION_TRACKS);
      if (typeof player.loadPlaylist === 'function') {
        try {
          player.loadPlaylist(playlistQueue, 0, 0);
          isPlaying = true;
          updateUIState(true);
        } catch(e) {}
      } else if (typeof player.nextVideo === 'function') {
        try { player.nextVideo(); } catch(e) {}
      }
    });
  }

  if (btnMute) {
    btnMute.addEventListener('click', () => {
      if (!player || !isPlayerReady) return;
      if (typeof player.isMuted === 'function' && player.isMuted()) {
        player.unMute();
        isMuted = false;
      } else if (typeof player.mute === 'function') {
        player.mute();
        isMuted = true;
      }
      syncVolumeUI(currentVolume, isMuted);
    });
  }

  if (volRange) {
    volRange.addEventListener('input', (e) => {
      const val = parseInt(e.target.value, 10);
      currentVolume = val;
      if (player && isPlayerReady && typeof player.setVolume === 'function') {
        player.setVolume(currentVolume);
        if (typeof player.isMuted === 'function' && player.isMuted()) {
          player.unMute();
          isMuted = false;
        }
      }
      syncVolumeUI(currentVolume, isMuted);
    });
  }

  // 2. Definir callback global de YouTube Iframe API
  window.onYouTubeIframeAPIReady = () => {
    try {
      player = new YT.Player('youtube-audio-player', {
        height: '200',
        width: '200',
        host: 'https://www.youtube.com',
        videoId: playlistQueue[0],
        playerVars: {
          origin: window.location.origin,
          enablejsapi: 1,
          autoplay: 0,
          controls: 0,
          loop: 1,
          playsinline: 1,
          rel: 0
        },
        events: {
          'onReady': onPlayerReady,
          'onStateChange': onPlayerStateChange,
          'onError': onPlayerError
        }
      });
    } catch (err) {
      console.warn('Error inicializando YouTube Player API:', err);
    }
  };

  // 3. Inyección dinámica del script de YouTube API (o ejecución inmediata si ya está cargado)
  if (window.YT && window.YT.Player) {
    window.onYouTubeIframeAPIReady();
  } else if (!document.getElementById('yt-iframe-api-script')) {
    const scriptTag = document.createElement('script');
    scriptTag.id = 'yt-iframe-api-script';
    scriptTag.src = 'https://www.youtube.com/iframe_api';
    scriptTag.async = true;
    document.head.appendChild(scriptTag);
  }
}

function handlePlayClick() {
  if (!player || !isPlayerReady) {
    pendingPlay = true;
    const trackLabel = document.getElementById('tickerTrackTitle');
    if (trackLabel) {
      trackLabel.textContent = 'Asterion30 — Conectando audio...';
    }
    return;
  }

  if (isPlaying) {
    if (typeof player.pauseVideo === 'function') {
      player.pauseVideo();
    }
  } else {
    try {
      if (typeof player.playVideo === 'function') {
        player.playVideo();
      }
    } catch (e) {
      console.warn('Error al iniciar reproducción:', e);
    }
  }
}

function onPlayerReady(event) {
  isPlayerReady = true;
  if (player) {
    try {
      // Cargar cola aleatoria completa de 52 pistas
      if (typeof player.cuePlaylist === 'function') {
        player.cuePlaylist(playlistQueue, 0, 0);
      }
      if (typeof player.setVolume === 'function') {
        player.setVolume(currentVolume);
      }
    } catch (e) {
      console.warn('Error al preparar playlist inicial:', e);
    }
    updateTrackInfo();
    if (pendingPlay) {
      pendingPlay = false;
      handlePlayClick();
    }
  }
}

function onPlayerStateChange(event) {
  if (event.data === YT.PlayerState.PLAYING) {
    isPlaying = true;
    updateUIState(true);
    updateTrackInfo();
  } else if (event.data === YT.PlayerState.PAUSED) {
    isPlaying = false;
    updateUIState(false);
  } else if (event.data === YT.PlayerState.ENDED) {
    isPlaying = false;
    updateUIState(false);
    if (player && typeof player.nextVideo === 'function') {
      try { player.nextVideo(); } catch (e) {}
    }
  } else if (event.data === YT.PlayerState.BUFFERING || event.data === 5 /* CUED */) {
    updateTrackInfo();
  }
}

function onPlayerError(event) {
  console.warn('YouTube Player Event Error Code:', event.data);
  // Si una pista falla o no está disponible, avanzar automáticamente a la siguiente
  if (player && typeof player.nextVideo === 'function') {
    setTimeout(() => {
      try { player.nextVideo(); } catch (e) {}
    }, 400);
  }
}

function updateTrackInfo() {
  if (!player) return;
  try {
    const videoData = typeof player.getVideoData === 'function' ? player.getVideoData() : null;
    let title = videoData && videoData.title ? videoData.title : '';
    const vid = videoData && videoData.video_id ? videoData.video_id : '';

    if ((!title || title === 'Audio Matrix Activo' || title.toLowerCase().includes('video')) && vid && TRACK_TITLES[vid]) {
      title = TRACK_TITLES[vid];
    } else if (!title && playlistQueue[0] && TRACK_TITLES[playlistQueue[0]]) {
      title = TRACK_TITLES[playlistQueue[0]];
    }

    const trackLabel = document.getElementById('tickerTrackTitle');
    if (trackLabel) {
      trackLabel.textContent = title ? `Asterion30 — ${title}` : 'Asterion30 — Audio Matrix Activo';
    }
  } catch (e) {
    // fallback
  }
}

function updateUIState(playing) {
  const iconPlay = document.getElementById('iconTickerPlay');
  const labelPlay = document.getElementById('labelTickerPlay');
  const eqBars = document.querySelectorAll('.header-audio-ticker .eq-bar');

  if (playing) {
    if (iconPlay) iconPlay.className = 'ph-bold ph-pause';
    if (labelPlay) labelPlay.textContent = 'PAUSA';
    eqBars.forEach(bar => { bar.style.animationPlayState = 'running'; });
  } else {
    if (iconPlay) iconPlay.className = 'ph-bold ph-play';
    if (labelPlay) labelPlay.textContent = 'PLAY';
    eqBars.forEach(bar => { bar.style.animationPlayState = 'paused'; });
  }
}

function syncVolumeUI(val, muted) {
  const volRange = document.getElementById('volRangeHeader');
  const volVal = document.getElementById('volValHeader');
  const iconVol = document.getElementById('iconVolHeader');

  if (volRange) volRange.value = val;
  if (volVal) volVal.textContent = muted ? 'MUTE' : val + '%';
  if (iconVol) {
    iconVol.className = muted
      ? 'ph-bold ph-speaker-slash'
      : (val < 40 ? 'ph-bold ph-speaker-low' : 'ph-bold ph-speaker-high');
  }
}

// Inicializar al cargar el DOM
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initAudioStreamer);
} else {
  initAudioStreamer();
}
