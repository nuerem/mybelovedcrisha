import { useCallback, useEffect, useRef, useState } from 'react';

export const MUSIC_VIDEO_ID = 'F16XBACTAoI';
export const MUSIC_TITLE = 'Silent Sanctuary – 14 (Instrumental Loop)';
export const MUSIC_SHORT_TITLE = 'Silent Sanctuary · 14';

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

      const script = document.createElement('script');
      script.src = 'https://www.youtube.com/iframe_api';
      script.async = true;
      script.onerror = () => finish(reject, new Error('Could not load the YouTube player.'));
      document.head.appendChild(script);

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
 * The player lives in a tiny hidden host; the visible pill toggles play/pause.
 */
export function useMusic() {
  const hostRef = useRef(null);
  const playerRef = useRef(null);
  const mountRef = useRef(null);
  const wantPlayRef = useRef(false);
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
          origin: window.location.origin,
        },
        events: {
          onReady: (event) => {
            if (cancelled) return;
            setStatus('ready');
            try {
              event.target.setVolume(70);
            } catch {
              /* ignore */
            }
            if (wantPlayRef.current) {
              try {
                event.target.playVideo();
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
                setStatus('playing');
              } else {
                // The user paused while the song was still starting — keep it paused.
                try {
                  event.target.pauseVideo();
                } catch {
                  /* ignore */
                }
                setStatus((s) => (s === 'error' ? s : 'paused'));
              }
            } else if (event.data === PAUSED) {
              setStatus((s) => (s === 'error' ? s : 'paused'));
            } else if (event.data === BUFFERING) {
              // Only show "on" while buffering if the user actually wants music.
              if (wantPlayRef.current) setStatus('buffering');
            } else if (event.data === ENDED) {
              // Safety net in case the loop parameter gets ignored: start the song over.
              if (wantPlayRef.current) {
                restartFromStart(event.target);
                window.setTimeout(() => {
                  if (cancelled || !wantPlayRef.current) return;
                  try {
                    if (event.target.getPlayerState?.() === ENDED) event.target.playVideo();
                  } catch {
                    /* ignore */
                  }
                }, 350);
              }
            }
          },
          onError: (event) => {
            if (cancelled) return;
            console.warn('[music] YouTube player error', event?.data);
            wantPlayRef.current = false;
            setStatus('error');
            setError('The background music could not be loaded.');
          },
        },
      });

      // Watchdog: if the player ever stops at the end while the music should be on,
      // loop it back to the beginning.
      const loopGuard = window.setInterval(() => {
        if (cancelled || !wantPlayRef.current) return;
        const player = playerRef.current;
        if (!player || typeof player.getPlayerState !== 'function') return;
        try {
          if (player.getPlayerState() === 0) restartFromStart(player);
        } catch {
          /* ignore */
        }
      }, 1000);
      mount.__loopGuard = loopGuard;
    };

    loadYouTubeApi()
      .then(boot)
      .catch((err) => {
        if (cancelled) return;
        console.warn('[music]', err);
        setStatus('error');
        setError(err.message || 'The background music could not be loaded.');
      });

    return () => {
      cancelled = true;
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
    wantPlayRef.current = true;
    const player = playerRef.current;
    if (!player || typeof player.playVideo !== 'function') return;
    try {
      player.playVideo();
    } catch {
      /* ignore */
    }
  }, []);

  const pause = useCallback(() => {
    wantPlayRef.current = false;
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
