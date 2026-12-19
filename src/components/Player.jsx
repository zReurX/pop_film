"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import "@vidstack/react/player/styles/default/theme.css";
import "@vidstack/react/player/styles/default/layouts/video.css";
import {
  Menu,
  MediaPlayer,
  MediaProvider,
  Poster,
  SeekButton,
  Track,
  useMediaState,
} from "@vidstack/react";
import {
  defaultLayoutIcons,
  DefaultMenuButton,
  DefaultMenuRadioGroup,
  DefaultTooltip,
  DefaultVideoLayout,
} from "@vidstack/react/player/layouts/default";
import { ArrowLeft, RotateCw, Server, SkipForward, WifiOff } from "lucide-react";
import { Button } from "./ui/button";
import EpisodePanel, { EpisodesButton } from "./player/EpisodePanel";
import { isTV } from "@/lib/isTV";

const IT = {
  Announcements: "Annunci",
  Accessibility: "Accessibilità",
  Audio: "Audio",
  Auto: "Auto",
  Boost: "Amplifica",
  Captions: "Sottotitoli",
  "Caption Styles": "Stile sottotitoli",
  "Captions look like this": "I sottotitoli appariranno così",
  Chapters: "Capitoli",
  "Closed-Captions Off": "Sottotitoli disattivati",
  "Closed-Captions On": "Sottotitoli attivi",
  Connected: "Connesso",
  Connecting: "Connessione…",
  Continue: "Continua",
  Default: "Predefinito",
  Disabled: "Disattivati",
  Disconnected: "Disconnesso",
  "Display Background": "Sfondo",
  Download: "Scarica",
  "Enter Fullscreen": "Schermo intero",
  "Exit Fullscreen": "Esci da schermo intero",
  "Enter PiP": "Picture-in-picture",
  "Exit PiP": "Esci da picture-in-picture",
  Font: "Carattere",
  Family: "Famiglia",
  Fullscreen: "Schermo intero",
  "Keyboard Animations": "Animazioni tastiera",
  Loop: "Ripeti",
  Mute: "Disattiva audio",
  Normal: "Normale",
  Off: "Off",
  Pause: "Pausa",
  Play: "Riproduci",
  Playback: "Riproduzione",
  Quality: "Qualità",
  Replay: "Riguarda",
  Reset: "Ripristina",
  "Seek Backward": "Indietro 10 s",
  "Seek Forward": "Avanti 10 s",
  Seek: "Vai a",
  Settings: "Impostazioni",
  Speed: "Velocità",
  Size: "Dimensione",
  Color: "Colore",
  Opacity: "Opacità",
  Shadow: "Ombra",
  Text: "Testo",
  "Text Background": "Sfondo testo",
  Track: "Traccia",
  Unmute: "Attiva audio",
  Volume: "Volume",
};

const fmt = (t) => {
  const s = Math.floor(t % 60).toString().padStart(2, "0");
  const m = Math.floor(t / 60) % 60;
  const h = Math.floor(t / 3600);
  return h ? `${h}:${m.toString().padStart(2, "0")}:${s}` : `${m}:${s}`;
};

function useBack(backHref) {
  const router = useRouter();
  return () =>
    window.history.length > 1 ? router.back() : router.push(backHref);
}

function Unavailable({ title, poster, backHref, onRetry }) {
  const back = useBack(backHref);
  const router = useRouter();
  return (
    <div className="relative grid h-dvh w-full place-items-center overflow-hidden bg-black px-4 text-white">
      {poster && (
        <img
          src={poster}
          alt=""
          className="absolute inset-0 size-full scale-110 object-cover opacity-30 blur-xl"
        />
      )}
      <div className="relative flex max-w-md flex-col items-center gap-3 text-center animate-in fade-in zoom-in-95 duration-500">
        {title && <p className="text-sm text-white/60">{title}</p>}
        <span className="mb-2 grid size-14 place-items-center rounded-full bg-white/10 ring-1 ring-white/15">
          <WifiOff className="size-6 text-white/80" />
        </span>
        <h1 className="text-3xl font-bold tracking-tight">Contenuto non disponibile</h1>
        <p className="text-white/70">
          Lo stream non risponde in questo momento. Riprova tra poco.
        </p>
        <div className="mt-4 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={onRetry ?? (() => router.refresh())}
            className="pop-press inline-flex h-12 items-center gap-2 rounded-full bg-white px-6 font-semibold text-black transition-colors hover:bg-white/85"
          >
            <RotateCw className="size-4" /> Riprova
          </button>
          <button
            type="button"
            onClick={back}
            className="pop-press inline-flex h-12 items-center gap-2 rounded-full bg-white/10 px-6 font-semibold ring-1 ring-white/20 backdrop-blur transition-colors hover:bg-white/20"
          >
            <ArrowLeft className="size-4" /> Torna indietro
          </button>
        </div>
      </div>
    </div>
  );
}

function TopBar({ backHref }) {
  const back = useBack(backHref);
  return (
    <DefaultTooltip content="Indietro" placement="bottom start">
      <button className="vds-button" onClick={back} aria-label="Indietro">
        <ArrowLeft className="vds-icon" />
      </button>
    </DefaultTooltip>
  );
}

function ServerMenu({ servers, value, onChange }) {
  if (servers.length < 2) return null;
  return (
    <Menu.Root className="vds-server-menu vds-menu">
      <DefaultMenuButton label="Server" hint={servers[value].name} Icon={Server} />
      <Menu.Items className="vds-menu-items">
        <DefaultMenuRadioGroup
          value={String(value)}
          options={servers.map((s, i) => ({ label: s.name, value: String(i) }))}
          onChange={(v) => onChange(Number(v))}
        />
      </Menu.Items>
    </Menu.Root>
  );
}

const COUNTDOWN = 10;

function NextEpisode({ next, creditsAt }) {
  const router = useRouter();
  const currentTime = useMediaState("currentTime");
  const duration = useMediaState("duration");
  const paused = useMediaState("paused");
  const ended = useMediaState("ended");
  const [dismissed, setDismissed] = useState(false);
  const [cancelled, setCancelled] = useState(false);
  const [count, setCount] = useState(COUNTDOWN);
  const card = useRef(null);

  // creditsAt comes from the subtitles; without it, fall back to the last 30 s
  const start = creditsAt && creditsAt < duration ? creditsAt : duration - 30;
  const inCredits = duration > 60 && currentTime >= start;
  // "Guarda i titoli" hides the card until the episode really ends
  const show = ended || (inCredits && !dismissed);
  const ticking = show && !cancelled && (ended || !paused);

  // seeking back before the credits re-arms the card
  useEffect(() => {
    if (!inCredits && !ended) {
      setCount(COUNTDOWN);
      setDismissed(false);
      setCancelled(false);
    }
  }, [inCredits, ended]);

  const watchCredits = () => {
    setDismissed(true);
    setCount(COUNTDOWN); // a fresh countdown when the episode ends
  };

  useEffect(() => {
    if (!ticking) return;
    if (count === 0) return router.replace(next.href);
    const t = setTimeout(() => setCount((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [ticking, count, next.href, router]);

  // TV: the card takes the focus, so OK starts the next episode
  useEffect(() => {
    if (isTV && show) card.current?.querySelector("a")?.focus({ preventScroll: true });
  }, [show]);

  if (!show) return null;
  return (
    <div ref={card} data-tv-keep className="pop-next absolute right-4 bottom-24 z-20 w-72 overflow-hidden rounded-2xl border border-white/10 bg-neutral-900/85 text-white shadow-2xl backdrop-blur animate-in fade-in slide-in-from-right-6 duration-500 max-sm:right-3 max-sm:bottom-20 max-sm:w-60">
      {next.image && (
        <img src={next.image} alt="" className="aspect-video w-full object-cover" />
      )}
      <div className="flex flex-col gap-3 p-3">
        <div>
          <p className="text-xs tracking-wide text-white/60 uppercase">
            Prossimo episodio
          </p>
          <p className="line-clamp-2 font-medium">{next.label}</p>
        </div>
        <div className="flex gap-2">
          <Button asChild className="pop-press relative flex-1 overflow-hidden bg-[var(--pop-red)] text-white hover:bg-[var(--pop-red)]/90">
            <Link href={next.href} replace>
              {!cancelled && (
                <span
                  key={ended ? "end" : "credits"}
                  className="pop-countdown absolute inset-y-0 left-0 bg-white/20"
                  style={{
                    animationDuration: `${COUNTDOWN}s`,
                    animationPlayState: ticking ? "running" : "paused",
                  }}
                />
              )}
              <SkipForward className="relative" />
              <span className="relative">
                {cancelled ? "Riproduci" : `Avvio tra ${count}`}
              </span>
            </Link>
          </Button>
          {ended ? (
            !cancelled && (
              <Button variant="secondary" className="pop-press" onClick={() => setCancelled(true)}>
                Annulla
              </Button>
            )
          ) : (
            <Button variant="secondary" className="pop-press" onClick={watchCredits}>
              Guarda i titoli
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

const SAVE_EVERY_MS = 15000;

// Saves the position for logged-in users: every 15 s while playing, on pause
// and when leaving. From the credits on the title counts as watched: a series
// moves on to the next episode, a movie leaves "continue watching".
function ProgressSaver({ media, next, creditsAt }) {
  const currentTime = useMediaState("currentTime");
  const duration = useMediaState("duration");
  const paused = useMediaState("paused");
  const last = useRef({ time: 0, duration: 0 });
  const finished = useRef(false);
  last.current = { time: currentTime, duration };

  const send = (body, beacon) => {
    const payload = JSON.stringify({ ...media, ...body });
    if (beacon && navigator.sendBeacon) navigator.sendBeacon("/api/progress", payload);
    else fetch("/api/progress", { method: "POST", body: payload, keepalive: true }).catch(() => {});
  };
  const save = (beacon) => {
    const { time, duration: d } = last.current;
    if (!finished.current && d > 0) send({ time, duration: d }, beacon);
  };

  const end = creditsAt && creditsAt < duration ? creditsAt : duration * 0.95;
  useEffect(() => {
    if (!(duration > 60)) return;
    if (!finished.current && currentTime >= end) {
      finished.current = true;
      send({
        time: currentTime,
        duration,
        finished: true,
        next: next && { season: next.season, episode: next.episode },
      });
    } else if (finished.current && currentTime < end - 5) {
      finished.current = false; // seeked back: back to saving the position
    }
  });

  useEffect(() => {
    if (paused) return save();
    const t = setInterval(save, SAVE_EVERY_MS);
    return () => clearInterval(t);
  }, [paused]);

  useEffect(() => {
    const leave = () => save(true);
    window.addEventListener("pagehide", leave);
    return () => {
      window.removeEventListener("pagehide", leave);
      leave(); // in-app navigation unmounts the player without a pagehide
    };
  }, []);

  return null;
}

// "Stai guardando": after a short pause the title and plot fade in over a
// left wash, like a cinema intermission. Desktop only: phones keep the
// centre play button clear.
function PausedInfo({ title, subtitle, overview }) {
  const paused = useMediaState("paused");
  const ended = useMediaState("ended");
  const started = useMediaState("currentTime") > 1;
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (!(paused && started && !ended)) return setShow(false);
    const t = setTimeout(() => setShow(true), 1500);
    return () => clearTimeout(t);
  }, [paused, started, ended]);

  return (
    <div
      aria-hidden={!show}
      className={`pointer-events-none absolute inset-0 z-10 hidden items-center bg-gradient-to-r from-black/85 via-black/45 to-transparent transition-opacity duration-700 md:flex ${show ? "opacity-100" : "opacity-0"}`}
    >
      <div className={`max-w-xl pl-12 transition-transform duration-700 ease-out lg:pl-20 ${show ? "transform-none" : "[transform:translateY(0.75rem)]"}`}>
        <p className="text-xs font-semibold tracking-[0.2em] text-white/60 uppercase">Stai guardando</p>
        <h2 className="mt-3 text-4xl leading-tight font-bold text-balance text-white lg:text-5xl">{title}</h2>
        {subtitle && <p className="mt-2 text-lg text-white/80">{subtitle}</p>}
        {overview && <p className="mt-4 line-clamp-4 text-sm leading-relaxed text-white/70 lg:text-base">{overview}</p>}
      </div>
    </div>
  );
}

function Toast({ children }) {
  return (
    <div data-tv-keep className="absolute inset-x-0 top-16 z-20 mx-auto flex w-fit items-center gap-3 rounded-full border border-white/10 bg-neutral-900/90 py-1.5 pr-1.5 pl-4 text-sm text-white shadow-xl backdrop-blur animate-in fade-in slide-in-from-top-3 duration-300">
      {children}
    </div>
  );
}

// TV remote over the player. Media keys always work; while the controls are
// hidden the arrows seek 10 s, OK plays or pauses and up/down bring the
// controls back, so the focus does not wander over invisible buttons.
const KEY = { play: 415, pause: 19, stop: 413, rewind: 412, forward: 417 };
function TvKeys({ player, onStop }) {
  useEffect(() => {
    // after show(): the button becomes focusable once the controls are visible
    const focusPlay = () =>
      setTimeout(() => document.querySelector(".popfilm-player .vds-play-button")?.focus({ preventScroll: true }), 50);
    const show = (p) => {
      p.controls.show();
      if (!p.paused) p.controls.hide(); // after controlsDelay
    };
    const onKey = (e) => {
      const p = player.current;
      if (!p) return;
      const k = e.keyCode;
      const take = () => (e.preventDefault(), e.stopPropagation());
      const seek = (s) => {
        p.currentTime = Math.max(0, p.currentTime + s);
        show(p);
      };
      if (k === KEY.play) return take(), p.play(), show(p);
      if (k === KEY.pause) return take(), p.pause(), show(p);
      if (k === KEY.rewind) return take(), seek(-10);
      if (k === KEY.forward) return take(), seek(10);
      if (k === KEY.stop) return take(), p.pause(), onStop();
      // with the focus on a visible control, the arrows and OK are norigin's
      const a = document.activeElement;
      if (a?.closest("[data-tv-keep], [data-tv-modal], [role='dialog'], [role='menu']")) return;
      if (p.state.controlsVisible && a?.closest(".vds-controls")) return;
      // the controls come back with the focus on play/pause
      if (k === 37 || k === 39) take(), seek(k === 39 ? 10 : -10), focusPlay();
      else if (k === 13) take(), p.paused ? p.play() : p.pause(), show(p), focusPlay();
      else if (k === 38 || k === 40) take(), show(p), focusPlay();
    };
    // the app went to the background (Home button, another app)
    const onHidden = () => document.hidden && player.current?.pause();
    window.addEventListener("keydown", onKey, true);
    document.addEventListener("visibilitychange", onHidden);
    return () => {
      window.removeEventListener("keydown", onKey, true);
      document.removeEventListener("visibilitychange", onHidden);
    };
  }, [player, onStop]);
  return null;
}

function ResumePrompt({ at, onResume, onRestart }) {
  return (
    <div
      data-tv-modal
      role="dialog"
      aria-modal="true"
      aria-labelledby="tv-resume"
      // Indietro (sent as Escape) just keeps playing from where it was
      onKeyDown={(e) => e.key === "Escape" && onResume()}
      className="absolute inset-0 z-30 grid place-items-center bg-black/70">
      <div className="flex flex-col items-center gap-8 text-center text-white">
        <h2 id="tv-resume" className="text-4xl font-bold">Riprendere da {fmt(at)}?</h2>
        <div className="flex gap-6">
          <button type="button" data-tv-default onClick={onResume} className="h-16 rounded-full bg-white px-10 text-2xl font-semibold text-black">
            Riprendi
          </button>
          <button type="button" onClick={onRestart} className="h-16 rounded-full bg-white/15 px-10 text-2xl font-semibold ring-1 ring-white/25">
            Ricomincia
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Player({
  mediaKey,
  servers,
  thumbnails,
  title,
  subtitle,
  overview,
  poster,
  backHref = "/",
  next,
  episodes = null,
  creditsAt,
  media,
  saveProgress = false,
  startTime = null,
  subtitles = null,
}) {
  const player = useRef(null);
  const resumeAt = useRef(null);
  // the saved position is applied once, on the first canplay
  const resumeChecked = useRef(false);
  const failedOver = useRef(false);
  const [server, setServer] = useState(0);
  const [toast, setToast] = useState(null);
  const [episodesOpen, setEpisodesOpen] = useState(false);
  const closeEpisodes = useCallback(() => setEpisodesOpen(false), []);
  const [failed, setFailed] = useState(false); // TV: the stream did not load
  const [resume, setResume] = useState(null); // TV: "Riprendi" offer
  const back = useBack(backHref);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 6000);
    return () => clearTimeout(t);
  }, [toast]);

  // vidstack re-adds every hls subtitle track when hls.js switches level or
  // audio, doubling the captions menu: keep only the first track per id.
  useEffect(() => {
    const list = player.current?.textTracks;
    if (!list) return;
    const dedupe = ({ detail: track }) => {
      if (list.toArray().filter((t) => t.id === track.id).length > 1)
        list.remove(track);
    };
    list.addEventListener("add", dedupe);
    return () => list.removeEventListener("add", dedupe);
  }, [server]);

  if (!servers?.length || failed)
    return (
      <Unavailable
        title={title}
        poster={poster}
        backHref={backHref}
        onRetry={failed ? () => setFailed(false) : undefined}
      />
    );

  const switchServer = (i) => {
    resumeAt.current = player.current?.currentTime || null;
    setServer(i);
  };

  const onFatal = () => {
    if (isTV && servers.length < 2) return setFailed(true);
    if (failedOver.current || servers.length < 2) return;
    failedOver.current = true;
    const other = server === 0 ? 1 : 0;
    switchServer(other);
    setToast({ text: `Problemi di rete, passato a ${servers[other].name}` });
  };

  const onCanPlay = () => {
    const p = player.current;
    if (!p) return;
    if (resumeAt.current) {
      p.currentTime = resumeAt.current; // server switch keeps the position
      resumeAt.current = null;
      return;
    }
    if (resumeChecked.current) return;
    resumeChecked.current = true;
    // TV: vidstack restores the local position asynchronously, after canplay
    // ponytail: fixed 400 ms wait, listen for vidstack's restore if it races
    if (isTV && !startTime)
      return setTimeout(() => {
        const t = p.currentTime;
        if (t > 10 && p.duration - t > 60) {
          p.pause();
          setResume(t);
        }
      }, 400);
    // the account's position wins over the one this browser stored locally
    const t = startTime ?? p.currentTime;
    if (t > 10 && p.duration - t > 60) {
      if (startTime) p.currentTime = startTime;
      setToast({ text: `Ripreso da ${fmt(t)}`, restart: true });
    }
  };

  const fullTitle = subtitle ? `${title} · ${subtitle}` : title;

  return (
    <MediaPlayer
      ref={player}
      className="popfilm-player block size-full bg-black"
      title={fullTitle}
      src={{ src: servers[server].src, type: servers[server].type ?? "application/x-mpegurl" }}
      storage={`popfilm:${mediaKey}`}
      autoPlay
      playsInline
      // TV: the controls stay 4 s after the last key
      // and the remote is handled by TvKeys, not vidstack's keyboard shortcuts
      {...(isTV && { controlsDelay: 4000, keyDisabled: true })}
      // TV: webOS plays HLS natively; hls.js only when it cannot
      preferNativeHLS={isTV}
      crossOrigin
      keyTarget="document"
      streamType="on-demand"
      onCanPlay={onCanPlay}
      onHlsError={(e) => e.fatal && onFatal()}
      onError={onFatal}
    >
      <MediaProvider>
        {poster && <Poster className="vds-poster" src={poster} alt="" />}
        {subtitles?.map((t) => (
          <Track key={t.src} src={t.src} kind="subtitles" label={t.label} lang={t.lang} default={t.default} />
        ))}
      </MediaProvider>

      <DefaultVideoLayout
        icons={defaultLayoutIcons}
        colorScheme="dark"
        thumbnails={thumbnails ?? undefined}
        seekStep={10}
        translations={IT}
        playbackRates={[0.5, 0.75, 1, 1.25, 1.5, 2]}
        slots={{
          topControlsGroupStart: <TopBar backHref={backHref} />,
          beforePlayButton: (
            <DefaultTooltip content="Indietro 10 s">
              <SeekButton className="vds-button" seconds={-10}>
                <defaultLayoutIcons.SeekButton.Backward className="vds-icon" />
              </SeekButton>
            </DefaultTooltip>
          ),
          afterPlayButton: (
            <>
              <DefaultTooltip content="Avanti 10 s">
                <SeekButton className="vds-button" seconds={10}>
                  <defaultLayoutIcons.SeekButton.Forward className="vds-icon" />
                </SeekButton>
              </DefaultTooltip>
              {next && (
                <DefaultTooltip content={`Prossimo: ${next.label}`}>
                  <Link href={next.href} replace className="vds-button" aria-label="Prossimo episodio">
                    <SkipForward className="vds-icon" />
                  </Link>
                </DefaultTooltip>
              )}
            </>
          ),
          beforeSettingsMenu: episodes && <EpisodesButton onClick={() => setEpisodesOpen(true)} />,
          settingsMenuItemsEnd: (
            <ServerMenu servers={servers} value={server} onChange={switchServer} />
          ),
        }}
      />

      {isTV && <TvKeys player={player} onStop={back} />}
      {resume !== null && (
        <ResumePrompt
          at={resume}
          onResume={() => {
            player.current.currentTime = resume;
            player.current.play();
            setResume(null);
          }}
          onRestart={() => {
            player.current.currentTime = 0;
            player.current.play();
            setResume(null);
          }}
        />
      )}
      {toast && (
        <Toast>
          <span>{toast.text}</span>
          {toast.restart ? (
            <Button
              size="sm"
              variant="secondary"
              className="pop-press h-7 rounded-full"
              onClick={() => {
                player.current.currentTime = 0;
                setToast(null);
              }}
            >
              Ricomincia
            </Button>
          ) : (
            <span className="w-2" />
          )}
        </Toast>
      )}

      <PausedInfo title={title} subtitle={subtitle} overview={overview} />
      {episodes && (
        <EpisodePanel data={episodes} title={title} open={episodesOpen} onClose={closeEpisodes} />
      )}
      {next && <NextEpisode next={next} creditsAt={creditsAt} />}
      {saveProgress && media && (
        <ProgressSaver media={media} next={next} creditsAt={creditsAt} />
      )}
    </MediaPlayer>
  );
}
