import { useCallback, useEffect, useRef, useState } from 'react';

export const MUSIC_VIDEO_ID = 'F16XBACTAoI';
export const MUSIC_TITLE = 'Silent Sanctuary – 14 (Instrumental Loop)';
export const MUSIC_SHORT_TITLE = 'Silent Sanctuary · 14';

const MUSIC_VOLUME = 70;
const START_FALLBACK_MS = 4000;

let apiPromise = null;

function restartFromStart(player) {
  if (!player) return;
  try {
    player.seekTo(0, true);
    player.playVideo();
  } catch {
    /* ignore */
  }
}

function readPlayerState(player) {
  try {
    return typeof player?.getPlayerState === 'function' ? player.getPlayerState() : -1;
  } catch {
    return -1;
  }
}

function readMuted(player) {
  try {
    return typeof player?.isMuted === 'function' ? Boolean(player.isMuted()) : false;
  } catch {
    return false;
  }
}

function loadYouTubeApi() {
  if (typeof window === 'undefined') return Promise.reject(new Error('No browser window'));
  if (window.YT && typeof window.YT.Player === 'function') return Promise.resolve(window.YT);
  if (!apiPromise) {
    apiPromise = new Promise((resolve, reject) => {
      let settled = false;
      const finish = (fn, value) => {
        if (settled) return;
        settled = true;
        fn(value);
      };

      const previous = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        if (typeof previous === 'function') {
          try {
            previous();
          } catch {
            /* ignore someone else's broken callback */
          }
        }
        if (window.YT && typeof window.YT.Player === 'function') finish(resolve, window.YT);
      };

      // index.html already starts fetching the IFrame API in <head>; reuse that script.
      const existing = document.querySelector('script[src*="youtube.com/iframe_api"]');
      if (existing) {
        existing.addEventListener('error', () => finish(reject, new Error('Could not load the YouTube player.')), {
          once: true,
        });
      } else {
        const script = document.createElement('script');
        script.src = 'https://www.youtube.com/iframe_api';
        script.async = true;
        script.onerror = () => finish(reject, new Error('Could not load the YouTube player.'));
        document.head.appendChild(script);
      }

      window.setTimeout(() => {
        if (window.YT && typeof window.YT.Player === 'function') finish(resolve, window.YT);
        else finish(reject, new Error('The YouTube player took too long to load.'));
      }, 12000);
    }).catch((err) => {
      apiPromise = null;
      throw err;
    });
  }
  return apiPromise;
}

/**
 * Background music via the official YouTube IFrame Player API.
 * The player lives in a tiny hidden host and starts warming up silently while
 * the cover is on screen, so the song is already buffered and unmutes the
 * instant "Read the letter" is tapped. The visible pill toggles play/pause.
 */
export function useMusic() {
  const hostRef = useRef(null);
  const playerRef = useRef(null);
  const mountRef = useRef(null);
  const wantPlayRef = useRef(false);
  const primedRef = useRef(false);
  const primedPlayingRef = useRef(false);
  const failedRef = useRef(false);
  const attemptRef = useRef(0);
  const startTimerRef = useRef(null);
  const [status, setStatus] = useState('loading'); // loading | ready | playing | buffering | paused | error
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;

    const boot = (YT) => {
      if (cancelled || !hostRef.current) return;
      const mount = document.createElement('div');
      hostRef.current.appendChild(mount);
      mountRef.current = mount;

      playerRef.current = new YT.Player(mount, {
        videoId: MUSIC_VIDEO_ID,
        playerVars: {
          autoplay: 0,
          controls: 0,
          disablekb: 1,
          fs: 0,
          iv_load_policy: 3,
          loop: 1,
          playlist: MUSIC_VIDEO_ID,
          modestbranding: 1,
          playsinline: 1,
          rel: 0,
          mute: 1,
          origin: window.location.origin,
        },
        events: {
          onReady: (event) => {
            if (cancelled) return;
            const player = event.target;
            setStatus((s) => (s === 'error' ? s : wantPlayRef.current ? 'buffering' : 'ready'));
            try {
              player.setVolume(MUSIC_VOLUME);
            } catch {
              /* ignore */
            }
            if (wantPlayRef.current) {
              // A tap happened while the player was still loading — start with sound.
              try {
                player.unMute();
                player.setVolume(MUSIC_VOLUME);
                player.playVideo();
              } catch {
                /* ignore */
              }
            } else {
              // Warm up silently: buffer the song now so playback is instant on tap.
              primedRef.current = true;
              primedPlayingRef.current = false;
              try {
                player.mute();
                player.playVideo();
              } catch {
                /* ignore */
              }
            }
          },
          onStateChange: (event) => {
            if (cancelled) return;
            const YTState = window.YT?.PlayerState || {};
            const PLAYING = YTState.PLAYING ?? 1;
            const PAUSED = YTState.PAUSED ?? 2;
            const ENDED = YTState.ENDED ?? 0;
            const BUFFERING = YTState.BUFFERING ?? 3;
            if (event.data === PLAYING) {
              if (wantPlayRef.current) {
                if (readMuted(event.target)) {
                  // Autoplay policy kept it silent (e.g. the tap came in before the player was ready).
                  // Leave it warming up muted so the next tap unmutes it instantly.
                  wantPlayRef.current = false;
                  primedRef.current = true;
                  primedPlayingRef.current = true;
                  setStatus((s) => (s === 'error' ? s : 'ready'));
                } else {
                  primedRef.current = false;
                  primedPlayingRef.current = false;
                  setStatus('playing');
                }
              } else if (primedRef.current) {
                // Silent warm-up is playing: stay quietly "ready" until she taps.
                primedPlayingRef.current = true;
                setStatus((s) => (s === 'error' || s === 'playing' || s === 'buffering' ? s : 'ready'));
              } else {
                // The user paused while the song was still starting — keep it paused.
                primedPlayingRef.current = false;
                try {
                  event.target.pauseVideo();
                } catch {
                  /* ignore */
                }
                setStatus((s) => (s === 'error' ? s : 'paused'));
              }
            } else if (event.data === PAUSED) {
              primedPlayingRef.current = false;
              if (!wantPlayRef.current) setStatus((s) => (s === 'error' ? s : 'paused'));
            } else if (event.data === BUFFERING) {
              // Only show "on" while buffering if the user actually wants music.
              if (wantPlayRef.current) setStatus('buffering');
            } else if (event.data === ENDED) {
              if (wantPlayRef.current) {
                // Safety net in case the loop parameter gets ignored: start the song over.
                restartFromStart(event.target);
                window.setTimeout(() => {
                  if (cancelled || !wantPlayRef.current) return;
                  if (readPlayerState(event.target) === ENDED) {
                    try {
                      event.target.playVideo();
                    } catch {
                      /* ignore */
                    }
                  }
                }, 350);
              } else if (primedRef.current) {
                // Keep the silent warm-up looping on the cover too.
                try {
                  event.target.mute();
                } catch {
                  /* ignore */
                }
                restartFromStart(event.target);
              }
            }
          },
          onError: (event) => {
            if (cancelled) return;
            console.warn('[music] YouTube player error', event?.data);
            failedRef.current = true;
            wantPlayRef.current = false;
            primedRef.current = false;
            primedPlayingRef.current = false;
            setStatus('error');
            setError('The background music could not be loaded.');
          },
        },
      });

      // Watchdog: if the player ever stops at the end, loop it back to the beginning.
      const loopGuard = window.setInterval(() => {
        if (cancelled || readPlayerState(playerRef.current) !== 0) return;
        const player = playerRef.current;
        if (!player) return;
        if (wantPlayRef.current) {
          restartFromStart(player);
        } else if (primedRef.current) {
          try {
            player.mute();
          } catch {
            /* ignore */
          }
          restartFromStart(player);
        }
      }, 1000);
      mount.__loopGuard = loopGuard;
    };

    loadYouTubeApi()
      .then(boot)
      .catch((err) => {
        if (cancelled) return;
        console.warn('[music]', err);
        failedRef.current = true;
        setStatus('error');
        setError(err.message || 'The background music could not be loaded.');
      });

    return () => {
      cancelled = true;
      attemptRef.current += 1;
      if (startTimerRef.current) {
        window.clearTimeout(startTimerRef.current);
        startTimerRef.current = null;
      }
      const player = playerRef.current;
      playerRef.current = null;
      if (player) {
        try {
          player.destroy();
        } catch {
          /* ignore */
        }
      }
      if (mountRef.current) {
        if (mountRef.current.__loopGuard) window.clearInterval(mountRef.current.__loopGuard);
        try {
          mountRef.current.remove();
        } catch {
          /* ignore */
        }
        mountRef.current = null;
      }
    };
  }, []);

  const play = useCallback(() => {
    if (failedRef.current) return;
    const player = playerRef.current;
    const wasWarm =
      primedPlayingRef.current ||
      (wantPlayRef.current && readPlayerState(player) === 1 && !readMuted(player));
    wantPlayRef.current = true;
    primedRef.current = false;
    primedPlayingRef.current = false;
    // React instantly: warm player = already on, cold player = buffering.
    setStatus((s) => (s === 'error' ? s : wasWarm || s === 'playing' ? 'playing' : 'buffering'));

    if (player) {
      try {
        if (typeof player.unMute === 'function') player.unMute();
        if (typeof player.setVolume === 'function') player.setVolume(MUSIC_VOLUME);
        if (typeof player.playVideo === 'function') player.playVideo();
      } catch {
        /* ignore */
      }
    }

    // If a browser's autoplay policy refused the start, fall back to "tap again"
    // instead of leaving the pill spinning forever.
    const attempt = ++attemptRef.current;
    if (startTimerRef.current) window.clearTimeout(startTimerRef.current);
    startTimerRef.current = window.setTimeout(() => {
      startTimerRef.current = null;
      if (attempt !== attemptRef.current || !wantPlayRef.current) return;
      const current = playerRef.current;
      if (!current) return;
      const state = readPlayerState(current);
      if (state === 3) return; // still buffering normally
      if (state === 1 || readMuted(current)) {
        if (readMuted(current)) {
          // Still muted: keep it warm and let the next tap supply a fresh gesture.
          wantPlayRef.current = false;
          primedRef.current = true;
          primedPlayingRef.current = state === 1;
          setStatus((s) => (s === 'error' ? s : 'ready'));
        }
        return;
      }
      wantPlayRef.current = false;
      setStatus((s) => (s === 'error' ? s : 'paused'));
    }, START_FALLBACK_MS);
  }, []);

  const pause = useCallback(() => {
    wantPlayRef.current = false;
    primedRef.current = false;
    primedPlayingRef.current = false;
    attemptRef.current += 1;
    if (startTimerRef.current) {
      window.clearTimeout(startTimerRef.current);
      startTimerRef.current = null;
    }
    // Flip the pill right away so a tap during buffering always feels responsive.
    setStatus((s) => (s === 'error' ? s : 'paused'));
    const player = playerRef.current;
    if (!player || typeof player.pauseVideo !== 'function') return;
    try {
      player.pauseVideo();
    } catch {
      /* ignore */
    }
  }, []);

  const toggle = useCallback(() => {
    if (status === 'error') return;
    if (status === 'playing' || status === 'buffering') pause();
    else play();
  }, [status, play, pause]);

  const isPlaying = status === 'playing' || status === 'buffering';
  const isReady = status !== 'loading' && status !== 'error';

  return { hostRef, status, error, isPlaying, isReady, play, pause, toggle };
}
