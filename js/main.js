// Ссылка на интервью: YouTube, Rutube, VK Видео или прямой файл .mp4 / .webm.
// Примеры:
// https://www.youtube.com/watch?v=XXXXXXXXXXX
// https://rutube.ru/video/XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX/
// https://vk.com/video-123456_789012
const VIDEO_LINK = "https://rutube.ru/video/60bd610d285f099cd50ddcc05c3f924b/";

function embedFrom(url) {
  let parsed;
  try {
    parsed = new URL(url);
  } catch (error) {
    return null;
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    return null;
  }

  const host = parsed.hostname.replace(/^www\./, "");

  if (/\.(mp4|webm|ogv)$/i.test(parsed.pathname)) {
    return { kind: "file", src: parsed.href };
  }

  if (host === "youtu.be" || host === "youtube.com" || host === "m.youtube.com" || host === "youtube-nocookie.com") {
    let id = "";
    if (host === "youtu.be") {
      id = parsed.pathname.split("/").filter(Boolean)[0] || "";
    } else if (parsed.pathname.startsWith("/embed/") || parsed.pathname.startsWith("/shorts/")) {
      id = parsed.pathname.split("/")[2] || "";
    } else {
      id = parsed.searchParams.get("v") || "";
    }
    if (!/^[A-Za-z0-9_-]{6,}$/.test(id)) return null;
    return {
      kind: "frame",
      src: "https://www.youtube-nocookie.com/embed/" + id + "?rel=0&autoplay=1"
    };
  }

  if (host === "rutube.ru") {
    const parts = parsed.pathname.split("/").filter(Boolean);
    let id = "";
    if (parts[0] === "video") id = parts[1] || "";
    if (parts[0] === "play" && parts[1] === "embed") id = parts[2] || "";
    if (!/^[A-Za-z0-9]{16,}$/.test(id)) return null;
    return { kind: "frame", src: "https://rutube.ru/play/embed/" + id + "?autoplay=1" };
  }

  if (host === "vk.com" || host === "m.vk.com" || host === "vkvideo.ru") {
    if (parsed.pathname.indexOf("video_ext.php") !== -1) {
      return { kind: "frame", src: parsed.href };
    }
    const match = parsed.pathname.match(/video(-?\d+)_(\d+)/);
    if (!match) return null;
    return {
      kind: "frame",
      src: "https://vk.com/video_ext.php?oid=" + match[1] + "&id=" + match[2] + "&hd=2&autoplay=1"
    };
  }

  return null;
}

function mountPlayer(frame, media) {
  frame.replaceChildren();
  if (media.kind === "file") {
    const video = document.createElement("video");
    video.controls = true;
    video.autoplay = true;
    video.playsInline = true;
    video.src = media.src;
    video.setAttribute("title", "Интервью с донским казаком");
    frame.appendChild(video);
    return;
  }

  const iframe = document.createElement("iframe");
  iframe.src = media.src;
  iframe.title = "Интервью с донским казаком";
  iframe.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
  iframe.allowFullscreen = true;
  iframe.referrerPolicy = "strict-origin-when-cross-origin";
  frame.appendChild(iframe);
}

function setupVideo() {
  const frame = document.querySelector(".player__frame");
  const button = document.querySelector(".player__play");
  const note = document.querySelector(".player__note");
  if (!frame || !button) return;

  const fromQuery = new URLSearchParams(window.location.search).get("video");
  const media = embedFrom(fromQuery || VIDEO_LINK);

  button.addEventListener("click", function () {
    if (!media) {
      note.hidden = false;
      button.hidden = true;
      return;
    }
    mountPlayer(frame, media);
  });
}

function setupReveal() {
  const nodes = document.querySelectorAll(".reveal");
  if (!nodes.length) return;

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) {
    nodes.forEach(function (node) {
      node.classList.add("is-in");
    });
    return;
  }

  const observer = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-in");
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.22, rootMargin: "0px 0px -8% 0px" }
  );

  nodes.forEach(function (node) {
    observer.observe(node);
  });
}

function setupPager() {
  const links = Array.prototype.slice.call(document.querySelectorAll(".pager a"));
  const sections = links
    .map(function (link) {
      return document.querySelector(link.getAttribute("href"));
    })
    .filter(Boolean);

  if (!sections.length || !("IntersectionObserver" in window)) return;

  const byId = {};
  links.forEach(function (link) {
    byId[link.getAttribute("href").slice(1)] = link;
  });

  const observer = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        links.forEach(function (link) {
          link.removeAttribute("aria-current");
        });
        const current = byId[entry.target.id];
        if (current) current.setAttribute("aria-current", "true");
      });
    },
    { rootMargin: "-40% 0px -45% 0px", threshold: 0 }
  );

  sections.forEach(function (section) {
    observer.observe(section);
  });
}

setupVideo();
setupReveal();
setupPager();
