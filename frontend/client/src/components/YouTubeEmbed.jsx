/**
 * @fileoverview Privacy-enhanced responsive YouTube video embed component for
 * historical and musical proclamations returned by the chatbot.
 */

/**
 * Validates an 11-character YouTube video ID and renders a responsive 16:9
 * privacy-enhanced (`youtube-nocookie.com`) iframe embed.
 * @param {object} props Component props.
 * @param {string} [props.videoId] 11-character YouTube video identifier.
 * @param {string} [props.title="Imperial Proclamation Video"] Accessible iframe title.
 * @returns {JSX.Element | null} The embedded video player, or null if `videoId` is invalid.
 */
export function YouTubeEmbed({ videoId, title = "Imperial Proclamation Video" }) {
  if (!videoId || !/^[a-zA-Z0-9_-]{11}$/.test(videoId)) {
    return null;
  }

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        aspectRatio: "16 / 9",
        marginTop: "0.65rem",
        borderRadius: "8px",
        overflow: "hidden"
      }}
    >
      <iframe
        src={`https://www.youtube-nocookie.com/embed/${videoId}`}
        title={title}
        loading="lazy"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          border: 0
        }}
      />
    </div>
  );
}


