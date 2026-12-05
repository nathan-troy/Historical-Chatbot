import React, { useState, useEffect, useRef } from "react";
import { Routes, Route } from "react-router-dom";
import "./App.css";
import About from "./About.jsx";
import Avatar from "./components/Profile_pic.jsx";
import { YouTubeEmbed } from "./components/YouTubeEmbed.jsx";
import profilePic from "./assets/Norton_profile_pic.jpg";
import nortonCrest from "./assets/norton-avatar.svg";
import parchmentBg from "./assets/parchment.svg";
import Navbar from "./navbar.jsx";
import HowToPlay from "./pages/How_to_play.jsx";
import Settings from "./pages/Settings.jsx";
import TreasuryShop from "./components/TreasuryShop.jsx";


/**
 * Default accessibility, narration, and royal title preferences.
 * @type {import("./pages/Settings.jsx").SettingsState}
 */

const DEFAULT_SETTINGS = {
  darkMode: false,
  voiceNarration: false,
  voiceVolume: 1,
  textScale: "normal",
  titleRank: "",
  titleDomain: "",
  unlockedItems: [],
  goldTheme: false
};

/** Creates an ISO timestamp for a new chat message. */
const getTimestamp = () => new Date().toISOString();

/**
 * Formats a stored ISO timestamp as a local time for display.
 * @param {string} timestamp ISO date-time string.
 * @returns {string} Localized time in hours and minutes.
 */
const formatTimestamp = (timestamp) =>
  new Date(timestamp).toLocaleTimeString([], {
    hour: "numeric",
    minute: "2-digit"
  });

// Add a delay for the chatbot so the typing indicator is visible
const BOT_RESPONSE_DELAY_MS = 1500;

/** Renders the chat experience and its settings, About, and guide pages. */
export default function App() {
  const [settings, setSettings] = useState(() => {
    try {
      const saved = localStorage.getItem("norton_settings");
      return saved ? { ...DEFAULT_SETTINGS, ...JSON.parse(saved) } : DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  });

  // Contains the history of the convo as an array of msg objects
  const [messages, setMessages] = useState(() => [
    { id: 1, sender: "bot", text: "Speak.", timestamp: getTimestamp() }
  ]);
  const [input, setInput] = useState("");
  const [userName, setUserName] = useState("");
  const [isNameSet, setIsNameSet] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [nortonDollars, setNortonDollars] = useState(0);
  const [imperialFavour, setImperialFavour] = useState(50); // currently, i've just set it to 50 by default
  const [isServerOnline, setIsServerOnline] = useState(false);
  const [isBanished, setIsBanished] = useState(false);
  const [isShopOpen, setIsShopOpen] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    localStorage.setItem("norton_settings", JSON.stringify(settings));
    document.body.classList.toggle("dark-mode", settings.darkMode);
    document.body.classList.toggle("gold-theme", Boolean(settings.goldTheme));
    document.documentElement.setAttribute("data-text-scale", settings.textScale);
  }, [settings]);

/**
 * Updates a single user preference key in state (persisted via effect to localStorage).
 * @param {keyof DEFAULT_SETTINGS} key Setting property name.
 * @param {boolean | number | string} value New value for the setting.
 * @returns {void}
 */

  const updateSetting = (key, value) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  // Check whether the Express backend is running
  useEffect(() => {
    const checkServer = async () => {
      try {
        const res = await fetch("http://localhost:5000/");
        setIsServerOnline(res.ok);
      } catch {
        setIsServerOnline(false);
      }
    };
    checkServer();
    const interval = setInterval(checkServer, 10000);
    return () => clearInterval(interval);
  }, []);

  // Auto-scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    const loadSuggestions = async () => {
      try {
        const response = await fetch("http://localhost:5000/api/suggestions");
        if (!response.ok) {
          throw new Error(`Suggestion request failed: ${response.status}`);
        }

        const data = await response.json();
        if (!Array.isArray(data.suggestions)) {
          throw new Error("Suggestion response did not contain a suggestions array");
        }
        // add up to three clickable suggested prompts
        setMessages((prev) =>
          prev.map((message, index) =>
            index === 0 && message.sender === "bot"
              ? { ...message, suggestions: data.suggestions.slice(0, 3) }
              : message
          )
        );
      } catch (error) {
        console.error("Suggestion load error:", error);
      }
    };

    loadSuggestions();
  }, []);

  /**
   * Reads a reply aloud when voice narration is enabled.
   * Cancels any narration already in progress before speaking.
   * @param {string} text Reply text to narrate.
   */
  const speakReply = (text) => {
    if (!settings.voiceNarration || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.pitch = 0.92; // slightly deeper tone
    utterance.volume = settings.voiceVolume ?? 1;
    window.speechSynthesis.speak(utterance);
  };

/**
 * Confirms the user's declared speaker name and returns focus to the chat input.
 * @param {React.FormEvent<HTMLFormElement>} e Form submission event.
 * @returns {void}
 */

  const handleNameSubmit = (e) => {
    e.preventDefault();
    if (!userName.trim()) return;
    setIsNameSet(true);
    inputRef.current?.focus();
  };

  const displayName = userName.trim() || "Citizen";
  const courtTitle =
    settings.titleRank && settings.titleDomain
      ? `${settings.titleRank} ${settings.titleDomain}`
      : settings.titleRank || "";
  const titledSpeaker = courtTitle ? `${courtTitle} ${displayName}` : displayName;

  /**
   * Returns the Emperor's mood label for the current favour and banishment state.
   * @returns {string} The current mood label.
   */
  const getEmperorMood = () => {
    if (isBanished || imperialFavour <= 0) return "Banished";
    if (imperialFavour >= 80) return "Delighted";
    if (imperialFavour >= 50) return "Pleased";
    if (imperialFavour >= 25) return "Indifferent";
    return "Displeased";
  };

    /**
   * Spends 30 Norton Dollars to lift banishment and restore Imperial Favour.
   */
  const handleBuyPardon = () => {
    if (nortonDollars < 30) return;
    setNortonDollars((prev) => prev - 30);
    setImperialFavour(35);
    setIsBanished(false);
    const pardonText =
      "Your $30 tribute is accepted into the Royal Treasury. By Imperial Grace, your banishment is lifted—tread carefully!";
    setMessages((prev) => [
      ...prev,
      { id: Date.now(), sender: "bot", text: pardonText, timestamp: getTimestamp() }
    ]);
    speakReply(pardonText);
  };

  /**
   * Processes a Royal Treasury purchase, deducting Norton Dollars and applying its reward.
   * @param {import("./components/TreasuryShop.jsx").ShopItem} item Selected shop item.
   */
  const handlePurchase = (item) => {
    if (nortonDollars < item.cost) return;
    setNortonDollars((prev) => prev - item.cost);

    let decree = `Your $${item.cost} tribute is recorded in the Royal Ledger!`;

    if (item.id === "flattery") {
      setImperialFavour((f) => Math.min(100, f + 20));
      decree = "A most generous tribute! Your Imperial Favour rises by 20.";
    } else if (item.id === "hound_treat") {
      setImperialFavour((f) => Math.min(100, f + 15));
      decree = "Bummer and Lazarus wag their tails in approval! Favour rises by 15.";
    } else {
      const nextUnlocked = [...new Set([...(settings.unlockedItems || []), item.id])];
      updateSetting("unlockedItems", nextUnlocked);

      if (item.id === "title_alcatraz") {
        updateSetting("titleRank", "Grand Duke of Alcatraz");
        updateSetting("titleDomain", "");
        decree = "By Royal Decree, you are henceforth styled Grand Duke of Alcatraz!";
      } else if (item.id === "title_admiral") {
        updateSetting("titleRank", "Lord High Admiral of the Bay");
        updateSetting("titleDomain", "");
        decree = "By Royal Decree, you are named Lord High Admiral of the Bay!";
      } else if (item.id === "gold_theme") {
        updateSetting("goldTheme", true);
        decree = "The Imperial Court is now adorned in Royal Gold Regalia!";
      }
    }

    setMessages((prev) => [
      ...prev,
      { id: Date.now(), sender: "bot", text: decree, timestamp: getTimestamp() }
    ]);
    speakReply(decree);
  };

  /**
   * Sends a chat message and appends the Emperor's response to the conversation.
   * @param {React.FormEvent<HTMLFormElement> | undefined} [e] Form event, omitted for suggested prompts.
   * @param {string} [messageOverride] Message text supplied by a suggested prompt.
   * @returns {Promise<void>}
   */
  const handleSend = async (e, messageOverride) => {
    e?.preventDefault();

    const currentInput = messageOverride ?? input;
    if (!currentInput.trim() || isTyping) return;

    if (!isNameSet && userName.trim()) {
      setIsNameSet(true);
    }

    const currentSpeaker = displayName;
    const nextDollars = nortonDollars + 10;

    const userMessage = {
      id: Date.now(),
      sender: "user",
      text: currentInput,
      timestamp: getTimestamp()
    };

    setMessages((prev) => [...prev, userMessage]);
    setNortonDollars(nextDollars);

    setInput("");
    setIsTyping(true);

    try {
      const response = await fetch("http://localhost:5000/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          message: currentInput,
          userName: currentSpeaker,
          courtTitle: courtTitle,
          imperialFavour: imperialFavour,
          nortonDollars: nextDollars
        })
      });

      if (!response.ok) {
        throw new Error(`Server error: ${response.status}`);
      }

      setIsServerOnline(true);
      const data = await response.json();

      await new Promise((resolve) => setTimeout(resolve, BOT_RESPONSE_DELAY_MS));

      // display the actual backend response
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: "bot",
          text: data.reply,
          timestamp: getTimestamp(),
          suggestions: Array.isArray(data.suggestions)
            ? data.suggestions.slice(0, 3)
            : [],
          videoId: data.videoId || null,
          image: data.image || null
        }
      ]);

      speakReply(data.reply);

      if (data.imperialFavour !== undefined) {
        setImperialFavour(data.imperialFavour);
      }
      if (data.nortonDollars !== undefined) {
        setNortonDollars(data.nortonDollars);
      }
      if (data.banished !== undefined) {
        setIsBanished(data.banished);
      }
    } catch (error) {
      console.error("Chat error:", error);
      setIsServerOnline(false);

      const offlineText = "I beg your pardon? try again";
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: "bot",
          text: offlineText,
          timestamp: getTimestamp()
        }
      ]);
      speakReply(offlineText);
    } finally {
      setIsTyping(false);
    }
  };

  /** Resets the conversation, favour, currency, and banishment state. */
  const handleClear = () => {
    setMessages([
      { id: Date.now(), sender: "bot", text: "Speak.", timestamp: getTimestamp() }
    ]);
    setNortonDollars(0);
    setImperialFavour(50);
    setIsBanished(false);
    inputRef.current?.focus();
  };


  const statusText = !isServerOnline ? "Offline" : isBanished ? "Banished" : "In Court";
  const statusClass = !isServerOnline
    ? "status-offline"
    : isBanished
    ? "status-banished"
    : "status-online";

  const chatPage = (
    <>
      <header className="chat-header">
        <span className={`court-status ${statusClass}`}>
          <span className="status-dot" /> {statusText}
        </span>

        <div className="header-title-group">
          <img
            src={nortonCrest}
            alt="Imperial Crest of Emperor Norton"
            className="header-crest"
          />
          <h1>Speak to Emperor Norton</h1>
          <p className="header-subtitle">
            Emperor of these United States &amp; Protector of Mexico
          </p>
        </div>

        <button onClick={handleClear} className="clear-btn" title="Reset Chat">
          Reset
        </button>
      </header>

            <div className="stats-bar">
        {/* points display */}
        <div className="dollars-display">
          <strong>Norton Dollars:</strong> ${nortonDollars}{" "}
          <button
            type="button"
            className="treasury-toggle-btn"
            onClick={() => setIsShopOpen((prev) => !prev)}
          >
            {isShopOpen ? "Hide Treasury" : "Treasury"}
          </button>
        </div>

        <div className="favour-display">
          <span>
            <strong>Imperial Favour:</strong> {getEmperorMood()} ({imperialFavour}%)
          </span>
          {/* outline of the bar */}
          <div className="favour-bar-track">
            {/* interior of the bar */}
            <div
              className="favour-bar-fill"
              style={{ width: `${imperialFavour}%` }}
            />
          </div>
        </div>
      </div>

      {isShopOpen && (
        <TreasuryShop
          nortonDollars={nortonDollars}
          onPurchase={handlePurchase}
          unlockedItems={settings.unlockedItems || []}
          onClose={() => setIsShopOpen(false)}
        />
      )}


      {!isNameSet ? (
        <form onSubmit={handleNameSubmit} className="name-bar">
          <input
            type="text"
            value={userName}
            onChange={(e) => setUserName(e.target.value)}
            placeholder="State your name, Citizen..."
            maxLength={24}
          />
          <button type="submit">Declare</button>
        </form>
      ) : (
        <div className="name-status">
          <span>
            Speaking as: <strong>{titledSpeaker}</strong>
          </span>
          <button onClick={() => setIsNameSet(false)} className="edit-name-btn">
            Change
          </button>
        </div>
      )}

      {/* Main chat area (applying the parchment svg texture in light mode) */}
      <div
        className="chat-window"
        style={
          !settings.darkMode
            ? {
                backgroundImage: `url(${parchmentBg})`,
                backgroundRepeat: "repeat",
                backgroundSize: "300px 300px"
              }
            : undefined
        }
      >
        {/* little royal decree banner at the top so the canvas doesn't feel so empty */}
        <div className="court-banner">
          <span className="court-banner-ornament">
            ✦ Imperial Court of San Francisco • Est. 1859 ✦
          </span>
          <p>
            Petition His Majesty on the Bay Bridge, Congress, or the realm—mind your
            manners, and never utter the word <em>&ldquo;Frisco.&rdquo;</em>
          </p>
        </div>

        {messages.map((msg, index) => (
          <div key={msg.id} className={`message-row ${msg.sender}`}>
            {/* rendering Norton's profile picture beside each bot message, for that messaging app aesthetic */}
            {msg.sender === "bot" && (
              <div className="msg-avatar">
                <Avatar src={profilePic} size={106} />
              </div>
            )}
            <div className="message-group">
              <span className="sender-tag">
                {msg.sender === "bot" ? "Emperor Norton I" : titledSpeaker}
              </span>
              <div className="message-bubble">{msg.text}</div>
              {msg.sender === "bot" && msg.image?.id === "norton-uniform" && (
                <figure className="message-image">
                  <img src={msg.image.url} alt={msg.image.alt} loading="lazy" />
                  <figcaption>{msg.image.caption}</figcaption>
                </figure>
              )}
              {msg.sender === "bot" && msg.videoId && (
                <YouTubeEmbed videoId={msg.videoId} />
              )}
              {msg.timestamp && (
                <time className="message-time" dateTime={msg.timestamp}>
                  {formatTimestamp(msg.timestamp)}
                </time>
              )}
              {msg.sender === "bot" &&
                index === messages.length - 1 &&
                !isTyping &&
                msg.suggestions?.length > 0 && (
                  <div className="suggested-prompts" role="group" aria-label="Suggested replies">
                    {msg.suggestions.slice(0, 3).map((prompt) => (
                      <button
                        key={prompt}
                        type="button"
                        className="suggested-prompt"
                        onClick={() => handleSend(undefined, prompt)}
                        disabled={isBanished}
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                )}
            </div>
          </div>
        ))}

        {/* '...' as norton types */}
        {isTyping && (
          <div className="message-row bot">
            <div className="msg-avatar">
              <Avatar src={profilePic} size={106} />
            </div>
            <div className="message-group">
              <span className="sender-tag">Emperor Norton I</span>
              <div className="message-bubble typing-bubble">
                <span>.</span>
                <span>.</span>
                <span>.</span>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* bottom text input and the send button (disabled when the bot is typing) */}
      <form onSubmit={handleSend} className="input-area">
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          maxLength={300}
          placeholder={
            isBanished
              ? "Banished! Pay $30 for a Pardon or click Reset..."
              : "Speak to Norton..."
          }
          disabled={isTyping || isBanished}
        />
        {isBanished && nortonDollars >= 30 ? (
          <button type="button" onClick={handleBuyPardon}>
            Pardon ($30)
          </button>
        ) : (
          <button type="submit" disabled={isTyping || isBanished}>
            Send
          </button>
        )}
      </form>
    </>
  );

  return (
    <div className="main_container">
      <div className="chat-container">
        <Navbar />
        <Routes>
          <Route path="/" element={chatPage} />
          <Route
            path="/settings"
            element={
              <Settings
                settings={settings}
                updateSetting={updateSetting}
                messages={messages}
                onClearChat={handleClear}
              />
            }
          />
          <Route path="/about" element={<About />} />
          <Route path="/how-to-play" element={<HowToPlay />} />
        </Routes>
      </div>
    </div>
  );
}
