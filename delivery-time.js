let coverAutoScrollTimer = null;
let coverSlideResetTimer = null;

function isCoverSliderEditBlocked() {
  return typeof OWNER_EDIT_MODE !== "undefined" ? Boolean(OWNER_EDIT_MODE) : false;
}

function clearCoverSliderTimers() {
  clearInterval(coverAutoScrollTimer);
  clearTimeout(coverSlideResetTimer);
  coverAutoScrollTimer = null;
  coverSlideResetTimer = null;
}

function startCoverAutoScroll(track, slideCount) {
  clearInterval(coverAutoScrollTimer);
  clearTimeout(coverSlideResetTimer);
  coverSlideResetTimer = null;

  if (!track) return;

  if (isCoverSliderEditBlocked() || Number(slideCount) <= 1) {
    track.scrollLeft = 0;
    return;
  }

  coverAutoScrollTimer = setInterval(() => {
    if (!document.body || !document.body.contains(track)) {
      clearCoverSliderTimers();
      return;
    }

    const slideWidth = track.clientWidth;
    if (!slideWidth) return;

    const currentIdx = Math.round(track.scrollLeft / slideWidth);
    const nextIdx = currentIdx + 1;

    track.style.scrollBehavior = "smooth";
    track.scrollTo({
      left: nextIdx * slideWidth,
      behavior: "smooth"
    });

    if (nextIdx >= slideCount) {
      clearTimeout(coverSlideResetTimer);
      coverSlideResetTimer = setTimeout(() => {
        if (!document.body || !document.body.contains(track)) return;
        track.style.scrollBehavior = "auto";
        track.scrollLeft = 0;
        track.style.scrollBehavior = "smooth";
      }, 550);
    }
  }, 3000);
}

function peekNextCoverHint() {
  clearTimeout(coverSlideResetTimer);
  const track = document.getElementById("coverSliderTrack");
  if (!track || isCoverSliderEditBlocked()) return;

  const peekAmount = Math.min(80, Math.round(track.clientWidth * 0.22));
  if (peekAmount <= 0) return;

  track.style.scrollBehavior = "smooth";
  track.scrollTo({ left: peekAmount, behavior: "smooth" });

  coverSlideResetTimer = setTimeout(() => {
    if (document.body && document.body.contains(track)) {
      track.style.scrollBehavior = "smooth";
      track.scrollTo({ left: 0, behavior: "smooth" });
    }
  }, 650);
}
