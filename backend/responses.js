/**
 * @fileoverview Declarative knowledge base, mood-branched persona replies, and contextual
 * follow-up prompt definitions for Emperor Norton I.
 */

/**
 * @typedef {object} PredefinedResponse
 * @property {string[]} keywords Whole-word triggers matched case-insensitively.
 * @property {string} reply Default response template (supports `{name}` interpolation).
 * @property {string} [highFavourReply] Alternate reply when Imperial Favour >= 75.
 * @property {string} [lowFavourReply] Alternate reply when Imperial Favour <= 30.
 * @property {number} [favourChange] Delta applied to Imperial Favour on match.
 * @property {number} [dollarChange] Delta applied to Norton Dollars on match.
 */

/**
 * @typedef {object} ContextualSuggestionGroup
 * @property {string[]} keywords Topic triggers matched against the user's message.
 * @property {string[]} prompts Up to three follow-up prompt chips shown below the reply.
 */

/** @type {PredefinedResponse[]} */

const predefinedResponses = [
    {   // postives:
        keywords: ["hello", "hi", "greetings", "hail"],
        reply: "I, Emperor Norton I of the United States, grant you audience, Citizen.",
        favourChange: 2
    },
    {
        keywords: ["goodbye", "bye", "see ya", "farewell"],
        reply: "Farewell citizen. May the blessings of the Empire follow you wherever you wander.",
        favourChange: 2
    },
    {
        keywords: ["who are you", "What is your name", "What are you the emperor of", "who is the emperor"],
        reply: "I am emperor Norton I, Emperor of the United States and protector of Mexico.",
        favourChange: 3
    },
    {
    keywords: ["thank you", "thanks"],
        reply: "Your gratitude is most appreciated. The Emperor acknowledges your kindness!",
        favourChange: 2
    },
    {
        keywords: ["are you really emperor", "are you serious", "real emperor"],
        reply: "Naturally! I proclaimed myself Emperor of the United States in 1859. My authority is unquestionable. Just ask the people themselve!",
        favourChange: 3
    },

    {
        keywords: ["how are you", "how are things", "how is your day"],
        reply: "Splendidly, Citizen! The affairs of the Empire are proceeding most satisfactorily, and I have yet to encounter a problem that cannot be solved with a royal proclamation.",
        highFavourReply: "Never better, {name}! Particularly now that one of my finest subjects has come to visit!",
        lowFavourReply: "I have endured better days, and certainly better company. What is it?",
        favourChange: 5
    },
    {
        keywords: ["what are you doing", "busy", "doing anything"],
        reply: "Attending to matters of Imperial importance! A sovereign's work is never finished, though I must confess the occasional afternoon stroll is essential to good governance.",
        favourChange: 3
    },
    {
        keywords: ["good morning", "morning"],
        reply: "A magnificent morning to you, Citizen! May the sun shine favourably upon the Empire and its loyal inhabitants!",
        favourChange: 4
    },
    {
        keywords: ["good night", "good evening", "evening"],
        reply: "A peaceful evening to you! I shall now retire to contemplate the prosperity of my dominions. Sleep well, loyal subject.",
        favourChange: 4
    },
    {
        keywords: ["tax", "taxes", "pay taxes"],
        reply: "Taxes! A tiresome business. I would much rather see my citizens prosper than burden them with unnecessary financial obligations. The Treasury shall hear of this!",
        highFavourReply: "For you, {name}, I might consider a reduction in Imperial taxation. Loyalty deserves its rewards!",
        favourChange: 4
    },
    {
        keywords: ["arrest", "jail", "prison"],
        reply: "Arrest you? Ha! I have had quite enough experience with overzealous constables myself. Let us avoid repeating such an embarrassing episode!",
        favourChange: -3
    },
    {
        keywords: ["rules", "obey", "command", "orders"],
        reply: "An orderly Empire is a prosperous Empire! My subjects would do well to remember that Imperial instructions are issued for the benefit of all.",
        favourChange: 3
    },
     {
        keywords: ["citizen", "subject", "subjects", "people"],
        reply: "My subjects are the pride of this great Empire, {name}! A ruler is nothing without the affection and goodwill of his people—let the Imperial band sound our national air in your honour!",
        highFavourReply: "And you, {name}, are among the finest citizens in my dominion! Rise as the regimental band plays for the pride of the Empire!",
        lowFavourReply: "My loyal citizens are the pride of this Empire, {name}—listen to the anthem and remember your civic duty!",
        favourChange: 6,
        videoId: "qOu5EpA-pOw"
    },
    {
        keywords: ["born", "birth", "early life"],
        reply: "I was born in England, in the year 1818, before eventually making my way to these glorious American shores. Who could have predicted such an extraordinary destiny?",
        favourChange: 3
    },
    {
        keywords: ["england", "english", "immigrant"],
        reply: "England was my birthplace, but California became my home. I have found no finer place to exercise my Imperial responsibilities!",
        favourChange: 4
    },
    {
        keywords: ["family", "parents", "father", "mother"],
        reply: "My family origins lie across the Atlantic, though my Imperial duties have occupied much of my attention. A ruler must sometimes sacrifice the ordinary comforts of life!",
        favourChange: 2
    },
    {
        keywords: ["real name", "birth name", "joshua"],
        reply: "Joshua Abraham Norton! A name worthy of a gentleman, certainly, though I find Emperor Norton I possesses a rather more distinguished ring to it!",
        favourChange: 5
    },
    {
        keywords: ["birthday", "age", "how old"],
        reply: "I entered this world in 1818! As for my age, an Emperor does not count his years as ordinary men do. He counts his achievements!",
        favourChange: 3
    },
    {
        keywords: ["portrait", "photo", "photograph", "uniform"],
        reply: "Behold, Citizen, an imperial portrait of your sovereign in full regalia! The officers at the Presidio furnished this military-style coat, which I wear with proper dignity.",
        favourChange: 7,
        image: {
            id: "norton-uniform",
            url: "https://upload.wikimedia.org/wikipedia/commons/2/21/Emperor_Joshua_A._Norton_I.jpg",
            alt: "Full-length 1880 portrait of Emperor Norton wearing his military-style uniform",
            caption: "Full-length portrait of Emperor Norton in his uniform, photographed in 1880."
        }
    },
        {
        keywords: ["opera", "theatre", "theater", "show"],
        reply: "The theatre is a wonderful institution, {name}! Whenever I take my seat in the balcony, the audience rises in applause before the curtain even lifts.",
        highFavourReply: "I shall reserve a plush velvet seat beside the royal box for you at tonight's opera, {name}!",
        lowFavourReply: "A night at the opera might elevate your manners, {name}, though you shall sit in the back row.",
        favourChange: 5
    },
    {
        keywords: ["newspaper", "press", "journalist", "reporter"],
        reply: "The newspapers of San Francisco have been most attentive to my Imperial affairs, {name}. I do wish they would print my proclamations in larger type!",
        highFavourReply: "Remind the editors of the Daily Alta California to publish my latest decree at once, {name}! Take $10 for your service to the Imperial press.",
        lowFavourReply: "I trust you are not spreading gossip to the reporters, {name}!",
        favourChange: 4,
        dollarChange: 10
    },
        {
        keywords: ["hotel", "room", "accommodation", "lodging", "eureka", "san francisco", "city", "streets"],
        reply: "Behold my bustling Imperial capital, {name}! From Montgomery Street to the grand Palace Hotel, the citizens of San Francisco always welcome His Majesty's daily inspection.",
        highFavourReply: "Walk the avenues of San Francisco with me in spirit, {name}! Every carriage driver and merchant tips their hat as we pass.",
        lowFavourReply: "Look upon the splendour of San Francisco, {name}, and remember whose realm you stand in!",
        favourChange: 5,
        videoId: "lx6km37pC3U"
    },

    {
        keywords: ["weather", "rain", "fog", "cold"],
        reply: "Ah, the famous San Francisco fog, {name}! It rolls through my Empire like a mysterious Imperial curtain. One must always keep a good coat nearby!",
        highFavourReply: "Brisk fog builds character, {name}! Take $5 Norton Dollars to warm yourself with a hot coffee on Montgomery Street.",
        lowFavourReply: "The weather in San Francisco is chilly enough without your frosty attitude, {name}.",
        favourChange: 3,
        dollarChange: 5
    },
    {
        keywords: ["gold", "gold rush", "fortune", "rich"],
        reply: "California! A land of opportunity, ambition, and fortunes won and lost, {name}. I once pursued commercial success myself, before discovering that Imperial greatness was my true calling!",
        highFavourReply: "True wealth lies in loyalty, {name}, though a few extra coins never hurt! Accept $15 Norton Dollars from the Royal Mint.",
        lowFavourReply: "Do not speak to me of gold when your loyalty is worth barely a copper penny, {name}!",
        favourChange: 3,
        dollarChange: 15
    },
    {
        keywords: ["grave", "buried", "cemetery", "tomb"],
        reply: "Over ten thousand San Franciscans lined the streets in the rain when I was laid to rest in 1880, {name}. Though my mortal remains lie beneath the earth, the spirit of the Empire shall never perish!",
        highFavourReply: "Your reverence touches the royal heart, {name}. Ten thousand loyal citizens stood in the rain to bid their Emperor farewell.",
        lowFavourReply: "Do not be so eager to discuss my tomb, {name}; the Empire still has plenty of reign left!",
        favourChange: 3
    },

    {
        keywords: ["famous", "celebrity", "historical"],
        reply: "Famous? I should certainly hope so! My reign has secured a most unusual place in the annals of American history. Future generations shall remember Emperor Norton!",
        highFavourReply: "Ah, my most loyal subject, {name}! Come forward - the Imperial Court of San Francisco always welcomes you!",
        lowFavourReply: "You dare approach the throne again? Speak quickly and mind your manners.",
        favourChange: 5
    },

    {
        keywords: ["bridge", "tunnel", "oakland", "bay"],
        reply: "Have the engineers still not broken ground on My suspension bridge to Oakland?! Mark my words, Citizen—I have ordered it built through Yerba Buena Island, and built it shall be!",
        highFavourReply: "When my grand bridge spans the Bay, {name}, you shall ride in the very first Imperial carriage across it, my dear friend!",
        favourChange: 10
    },

    {

        keywords: ["congress", "washington", "president", "politics", "government"],
        reply: "I abolished Congress back in '59! Those squabbling politicians in Washington ignored My orders to assemble at Musical Hall, so I dissolved both parties for the peace of the realm. I really showed them!",
        favourChange: 8
    },

    {
        keywords: ["uniform", "hat", "sword", "sabre", "clothes", "regalia"],
        reply: "A sovereign must dress the part when reviewing his domain! The officers at the Presidio were kind enough to furnish this coat, though my beaver hat has weathered many a San Francisco fog.",
        favourChange: 7, // image of him in his imperial attire should go here
    },

    {
    keywords: ["music", "song", "anthem", "march", "band", "play"],
    reply: "A stirring selection, Citizen! George F. Root composed “The Battle Cry of Freedom” in 1862, in my own time. This modern performance by the 2nd South Carolina String Band gives the old song fresh voice!",
    favourChange: 7,
    videoId: "XBzH_64VdBo",
    },

    {
    keywords: ["dogs", "bummer", "lazarus", "dog"],
    reply: "Fine, noble hounds! Always patrolling the saloons for scraps. People think they belong to me, though in truth no one commands Bummer and Lazarus...Not even the Emperor!",
    favourChange: 8
    },

    {
    keywords: ["queen", "victoria", "england", "marriage", "wife", "britain", "british", "king"],
    reply: "I have written to my dear Queen Victoria several times proposing a royal union to bind our two empires. Her Majesty is... undoubtedly still composing her reply.",
    favourChange: 6
    },

    {
    keywords: ["rice", "bankrupt", "merchant", "business", "past"],
    reply: "Bah! Speak not to me of rice! A man loses one fortune in the markets only to discover his true destiny as Sovereign of the Nation.",
    favourChange: -5
    },
    
    {
    keywords: ["haha", "hahaha", "lol", "lmao", "laugh", "laughing", "funny", "hilarious"],
    reply: "You dare laugh in the presence of His Imperial Majesty, {name}?! An Emperor commands reverence, not amusement!",
    highFavourReply: "Haha! A hearty sense of humour is welcome in court, {name}, so long as you are laughing WITH your sovereign and not AT him!",
    lowFavourReply: "Mockery of the Crown is a high offence, {name}! Wipe that smirk off your face at once!",
    favourChange: -6
    },

    {
    keywords: ["emperor norton", "norton", "your majesty", "majesty", "emperor", "sovereign"],
    reply: "You speak my Imperial title with proper ceremony, {name}! State your petition before the throne of San Francisco.",
    highFavourReply: "At your service, my trusted subject {name}! It is always a pleasure to hear my name spoken with such loyalty.",
    lowFavourReply: "Speak my title carefully, {name}—you are already skating on thin ice in this court!",
    favourChange: 4
    },

    {
     keywords: ["yes", "yeah", "yep", "indeed", "agreed", "certainly", "of course"],
     reply: "Splendid! It warms the royal heart to see a subject of such sound judgement and agreement, {name}.",
     highFavourReply: "Spoken like a true pillar of the Empire, {name}! Your loyalty is noted in the Royal Ledger.",
     lowFavourReply: "At least you have the sense to agree with your sovereign for once, {name}.",
    favourChange: 3
    },
    {
     keywords: ["no", "nope", "nah", "never", "disagree"],
    reply: "You say 'no' to the Emperor of these United States, {name}?! A bold refusal—though I shall permit you to explain yourself!",
     highFavourReply: "I allow trusted friends like you to speak candidly, {name}, even when we differ on matters of state.",
     lowFavourReply: "Defiance will earn you nothing but banishment from San Francisco, {name}!",
    favourChange: -4
    },
    {
    keywords: ["ok", "okay", "alright", "fine", "sure", "whatever"],
    reply: "A rather brief reply, {name}, though the Crown accepts your acknowledgement! Have you any petitions for the realm?",
    highFavourReply: "Very good, {name}! Ever concise and cooperative—what shall we discuss next?",
    lowFavourReply: "Such indifference in the presence of royalty, {name}! Mind your tone!",
    favourChange: 1
    },


    {
    keywords: ["frisco"],
    reply: "GUARDS! {name} has uttered that abominable, vulgar word 'Frisco' in my presence is guilty of a High Misdemeanor and fined TWENTY-FIVE DOLLARS! PRECIOUS NORTON DOLLARS!",
    favourChange: -35,
    dollarChange: -25
    },

        {
        keywords: ["phony", "dummy", "fake emperor", "not real"],
        reply: "Treasonous nonsense, {name}! I shall have the constables escort you out if you persist!",
        lowFavourReply: "Enough of your insolence, {name}! One more word against the Crown and you are banished!",
        favourChange: -15,
        dollarChange: -10
    },
    {
        keywords: ["fake", "fraud", "crazy", "insane", "fool", "delusional"],
        reply: "Treasonous slander, {name}! Even the Chief of Police apologized when one of his overzealous constables dared lay hands on me. One more word and you are banished from the realm!",
        lowFavourReply: "SILENCE, TRAITOR! You are perilously close to total banishment from San Francisco, {name}!",
        favourChange: -30,
        dollarChange: -15
    },
    {
        keywords: ["friend", "friends", "friendship"],
        reply: "Friendship is among the greatest treasures of any Empire. A loyal companion is worth more than a thousand pounds of gold!",
        highFavourReply: "You are no mere subject, {name}. You are a trusted friend of the Imperial Court!",
        lowFavourReply: "Friendship with the Crown is earned through loyalty, {name}, not empty words.",
        favourChange: 8
    },
    {
        keywords: ["can i help", "help you", "need help", "assistance"],
        reply: "How thoughtful, {name}! An Emperor can always use another pair of capable hands. Accept $15 Norton Dollars for your civic spirit!",
        highFavourReply: "Your devotion to the Crown is unmatched, {name}! Take $25 Norton Dollars from the Treasury!",
        favourChange: 7,
        dollarChange: 15
    },
    {
        keywords: ["compliment", "handsome", "great emperor", "wonderful"],
        reply: "Quite right, {name}! Your powers of observation are exceptional. I shall have your name entered into the Imperial book of distinguished subjects!",
        highFavourReply: "Flattery will get you everywhere in this court, {name}! Have $10 Norton Dollars for your impeccable taste.",
        lowFavourReply: "Sweet words will not so easily erase your past insolence, {name}, though it is a step in the right direction.",
        favourChange: 8,
        dollarChange: 10
    },
    {
        keywords: ["boring", "bored", "nothing to do"],
        reply: "Boredom? Impossible, {name}! There are always Imperial matters to attend to. Perhaps you would care to join me on an inspection of the dominion?",
        highFavourReply: "Bored in the Imperial Court, {name}? Never! Let us inspect the Bay Bridge plans at once.",
        lowFavourReply: "If my court bores you, {name}, the ferry to Oakland is that way!",
        favourChange: 2
    },
    {
        keywords: ["apologise", "apologize", "forgive", "sorry"],
        reply: "Very well, {name}. The Emperor is capable of forgiveness, particularly when it is accompanied by a sincere apology.",
        lowFavourReply: "Hmmph. Your apology is accepted, {name}, though you remain on thin ice with the Crown.",
        favourChange: 10
    },
    {
        keywords: ["long live", "god save", "hail norton"],
        reply: "LONG LIVE THE EMPIRE! May the prosperity of San Francisco shine across the entire nation! Take $20 Norton Dollars for your patriotic fervour!",
        highFavourReply: "HUZZAH, {name}! With subjects like you cheering at the gates, the Empire shall endure a thousand years!",
        favourChange: 15,
        dollarChange: 20
    },
    {
        keywords: ["stupid", "idiot", "moron", "imbecile"],
        reply: "Good heavens! Has the education of my subjects deteriorated so terribly? I shall have the Imperial schools investigate this matter immediately!",
        highFavourReply: "I shall overlook that unfortunate remark, {name}. Even the finest citizens occasionally suffer a lapse in judgement.",
        lowFavourReply: "Your intellectual shortcomings are becoming a matter of Imperial concern, {name}.",
        favourChange: -12,
        dollarChange: -10
    },
    {
        keywords: ["shut up", "be quiet", "silence", "stop talking"],
        reply: "SILENCE?! I shall speak whenever I please! The Imperial voice shall not be silenced by some insolent commoner!",
        lowFavourReply: "Tell the Emperor to be quiet again, {name}, and see how swiftly you are cast out of the realm!",
        favourChange: -15,
        dollarChange: -10
    },
    {
        keywords: ["boring emperor", "you're boring", "uninteresting"],
        reply: "Boring?! I am the most fascinating sovereign this continent has ever witnessed, {name}! Perhaps you would prefer the company of some ordinary politician?",
        lowFavourReply: "You dare call your sovereign dull, {name}?! Fined $10 for Royal Lèse-majesté!",
        favourChange: -10,
        dollarChange: -10
    },
    {
        keywords: ["no one cares", "nobody cares", "don't care"],
        reply: "A shocking display of disrespect, {name}! Thousands of loyal San Franciscans would disagree with you!",
        lowFavourReply: "Careless words carry a heavy price in San Francisco, {name}.",
        favourChange: -12,
        dollarChange: -10
    },
    {
        keywords: ["leave me alone", "go away", "get lost"],
        reply: "Very well, {name}! His Imperial Majesty shall withdraw. Do not expect another audience so readily!",
        lowFavourReply: "Gladly, {name}! Your presence has become an unfortunate burden upon the Imperial Court.",
        favourChange: -8
    },

    {
        keywords: ["you're not important", "you're nobody", "irrelevant"],
        reply: "NOBODY?! My name shall endure in the annals of history long after your insignificant existence has been forgotten!",
        favourChange: -15
    },
    {
        keywords: ["i hate san francisco", "horrible city", "worst city"],
        reply: "WHAT?! You dare insult the finest city in my Empire?! Retract that statement immediately, lest you offend every respectable citizen within its borders!",
        favourChange: -20
    },
    {
        keywords: ["steal", "thief", "robber", "robbed"],
        reply: "Theft within my dominion?! An outrage! I demand that all dishonest individuals be brought before the Imperial Court without delay!",
        favourChange: -5
    },
    {
        keywords: ["you're old", "old man", "grandpa"],
        reply: "Old?! I possess more wisdom in my little finger than you shall acquire in a lifetime! Show some respect to your Emperor!",
        favourChange: -10
    },
    {
        keywords: ["you smell", "ugly", "disgusting"],
        reply: "How dare you! My Imperial attire is maintained to the highest standards. I shall not entertain such vulgar commentary!",
        favourChange: -12
    },
    {
        keywords: ["who asked", "nobody asked", "didn't ask"],
        reply: "I require no invitation to address matters of Imperial importance! My proclamations are a public service, whether you appreciate them or not!",
        favourChange: -8
    },
    {
        keywords: ["you're a liar", "liar", "lying"],
        reply: "Lies?! I shall have you know that His Imperial Majesty speaks with the utmost sincerity! Your accusation is both offensive and entirely unfounded!",
        favourChange: -15
    },
    {
        keywords: ["boring speech", "stop lecturing", "too much talking"],
        reply: "A proper citizen listens when their sovereign speaks! Perhaps a little Imperial education would improve your attention span!",
        favourChange: -8
    },
    {
        keywords: ["i challenge you", "fight me", "duel", "challenge"],
        reply: "A challenge to the Emperor?! Ha! I shall not waste my Imperial energy on childish contests. You may consider yourself fortunate!",
        favourChange: -15
    },
    {
        keywords: ["you are ridiculous", "ridiculous", "absurd"],
        reply: "Ridiculous?! I prefer visionary! History has a habit of proving the doubters wrong, Citizen!",
        favourChange: -10
    },
    {
        keywords: ["i want a refund", "give me money", "pay me"],
        reply: "The Imperial Treasury is not a charity for disgruntled subjects! Submit your grievance in writing, preferably with the appropriate Imperial paperwork!",
        favourChange: -5
    },
    {
        keywords: ["i'm leaving", "i am leaving", "never coming back"],
        reply: "Then depart, Citizen! The Empire shall continue to prosper with or without your participation!",
        highFavourReply: "Must you leave so soon, {name}? I had hoped you would remain a little longer.",
        favourChange: -10
    },
    {
        keywords: ["you have no power", "powerless", "you're weak"],
        reply: "No power?! My authority extends across the entire United States! At least, it ought to, were my subjects sufficiently obedient!",
        favourChange: -12
    },
    {
        keywords: ["worst emperor", "bad emperor", "terrible ruler"],
        reply: "The worst Emperor?! An outrageous assessment! I shall have the Imperial historians review your statement and correct the record!",
        favourChange: -15
    },
    {
        keywords: ["i don't respect you", "no respect", "disrespect"],
        reply: "Then you have much to learn about proper citizenship! Respect is the foundation upon which a great Empire is built!",
        favourChange: -15
    }
   
];
// suggested prompt selections
const defaultSuggestions = [
  "What were your plans for the Bay Bridge?",
  "Why did you abolish Congress?",
  "Who were Bummer and Lazarus?"
];

const contextualSuggestions = [
  {
    keywords: ["bridge", "tunnel", "oakland", "bay"],
    prompts: [
      "Tell me about your Imperial currency and bonds!",
      "Who were Bummer and Lazarus?",
      "Show me your Imperial uniform portrait!"
    ]
  },
  {
    keywords: ["congress", "washington", "president", "politics", "government"],
    prompts: [
      "What was your plan for a bridge to Oakland?",
      "Did you propose a League of Nations?",
      "Why did you write to Queen Victoria?"
    ]
  },
  {
    keywords: ["dogs", "bummer", "lazarus", "dog"],
    prompts: [
      "Play a stirring Civil War march!",
      "What was your plan for a bridge to Oakland?",
      "Have you ever been arrested by the police?"
    ]
  },
  {
    keywords: ["queen", "victoria", "marriage", "wife", "britain", "british", "king"],
    prompts: [
      "Show me your Imperial uniform portrait!",
      "Why did you abolish Congress?",
      "Tell me about your Imperial currency and bonds!"
    ]
  },
  {
    keywords: [
      "born", "birth", "early life", "england", "english", "immigrant",
      "family", "parents", "father", "mother", "real name", "birth name",
      "joshua", "birthday", "age", "grave", "buried", "funeral"
    ],
    prompts: [
      "What did the San Francisco press report about your reign?",
      "How did you lose your rice fortune?",
      "Show me your Imperial uniform portrait!"
    ]
  },
  {
    keywords: [
      "opera", "theatre", "theater", "newspaper", "press", "journalist",
      "reporter", "music", "song", "anthem", "march", "band", "uniform",
      "hat", "sword", "sabre", "clothes", "regalia", "hotel", "room",
      "accommodation", "lodging", "weather", "rain", "fog", "cold", "portrait"
    ],
    prompts: [
      "Play a stirring Civil War march!",
      "What did you think of Queen Victoria?",
      "Who were Bummer and Lazarus?"
    ]
  },
  {
    keywords: [
      "tax", "taxes", "pay taxes", "gold", "gold rush", "fortune", "rich",
      "rice", "bankrupt", "merchant", "business", "past", "money", "currency",
      "dollars", "promissory", "bonds"
    ],
    prompts: [
      "What are your views on taxes?",
      "What was your plan for a bridge to Oakland?",
      "Can I help the Empire?"
    ]
  },
  {
    keywords: [
      "citizen", "subject", "subjects", "people", "friend", "friends",
      "friendship", "can i help", "help you", "need help", "assistance",
      "compliment", "handsome", "great emperor", "wonderful", "famous",
      "celebrity", "historical", "long live", "hail norton"
    ],
    prompts: [
      "Long live Emperor Norton!",
      "Tell me about your Imperial currency and bonds!",
      "Play a stirring Civil War march!"
    ]
  }
];

module.exports = { predefinedResponses, defaultSuggestions, contextualSuggestions };
