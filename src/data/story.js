// Story data for Echoes of the Last Light
export const storyNodes = {
  start: {
    id: "start",
    image: "/start.webp",
    text: "You awaken at the edge of a forgotten land, the last light of day fading behind ancient mountains. A mysterious voice whispers in your mind: 'The balance hangs by a thread. Your choices will echo through eternity.'",
    choices: [
      {
        text: "Enter the dark forest ahead",
        effects: { knowledge: +1 },
        flag: "entered_forest",
        next: "forest"
      },
      {
        text: "Head toward the distant village",
        effects: { morality: +1 },
        flag: "went_to_village",
        next: "village_approach"
      },
      {
        text: "Search the ruins nearby",
        effects: { knowledge: +2 },
        flag: "searched_ruins",
        next: "ruins"
      }
    ]
  },

  forest: {
    id: "forest",
    image: "/forest.webp",
    text: "The forest swallows you in shadow. Twisted trees creak in an unnatural wind. You sense something watching from the darkness. A faint glow catches your eye—an ancient artifact half-buried in roots.",
    choices: [
      {
        text: "Take the artifact",
        effects: { knowledge: +2, morality: -1 },
        flag: "found_relic",
        next: "relic_found"
      },
      {
        text: "Leave it and press deeper",
        effects: { knowledge: +1, health: -10 },
        flag: "forest_deep",
        next: "forest_deep"
      },
      {
        text: "Turn back to the village",
        effects: { morality: +1 },
        next: "village_approach"
      }
    ]
  },

  village_approach: {
    id: "village_approach",
    image: "/village.webp",
    text: "The village lies ahead, smoke rising from chimneys. But something is wrong—the streets are empty, and an ominous silence hangs in the air. A figure emerges from a doorway, their face hidden in shadow.",
    choices: [
      {
        text: "Approach cautiously",
        effects: { morality: +1 },
        next: "village_meeting"
      },
      {
        text: "Call out to them",
        effects: { morality: +2 },
        next: "village_meeting"
      },
      {
        text: "Sneak around the village",
        effects: { knowledge: +1, morality: -1 },
        next: "village_sneak"
      }
    ]
  },

  village_meeting: {
    id: "village_meeting",
    image: "/village.webp",
    text: "The figure reveals themselves as an elder. 'Darkness approaches,' they warn. 'The village is cursed. Only the ancient relic can break the spell, but it lies in the forbidden forest. Will you help us?'",
    choices: [
      {
        text: "Agree to help",
        effects: { morality: +2 },
        flag: "agreed_to_help",
        next: "village_quest"
      },
      {
        text: "Ask for payment first",
        effects: { morality: -2, knowledge: +1 },
        next: "village_refused"
      },
      {
        text: "Refuse and leave",
        effects: { morality: -3 },
        next: "village_abandoned"
      }
    ]
  },

  village_quest: {
    id: "village_quest",
    image: "/village.webp",
    text: "The elder gives you a map and a blessing. 'The relic lies in the heart of the forest, guarded by ancient spirits. Be pure of heart, and they will allow you to pass.'",
    choices: [
      {
        text: "Follow the map to the forest",
        effects: { knowledge: +1 },
        next: "forest_relic"
      },
      {
        text: "Ask about the curse's origin",
        effects: { knowledge: +2 },
        next: "curse_origin"
      }
    ]
  },

  forest_relic: {
    id: "forest_relic",
    image: "/forest.webp",
    text: "Deep in the forest, you find a clearing bathed in ethereal light. The relic floats above an ancient pedestal, pulsing with power. A voice echoes: 'Take it, and gain immeasurable power. But know this—power comes at a price.'",
    choices: [
      {
        text: "Take the relic for the village",
        effects: { knowledge: +2, morality: +2 },
        flag: "found_relic",
        next: "relic_choice"
      },
      {
        text: "Refuse the power",
        effects: { morality: +3 },
        flag: "refused_dark_power",
        next: "relic_refused"
      },
      {
        text: "Take it for yourself",
        effects: { knowledge: +3, morality: -3 },
        flag: "took_relic_selfish",
        next: "relic_selfish"
      }
    ]
  },

  relic_found: {
    id: "relic_found",
    image: "/relic.jpg",
    text: "You work the glowing artifact free of the roots. The forest falls silent. This is no stray charm—it is the ancient relic, warm in your hands and already answering you.",
    choices: [
      {
        text: "Listen to the relic",
        effects: {},
        next: "relic_choice"
      }
    ]
  },

  relic_choice: {
    id: "relic_choice",
    image: "/relic.jpg",
    text: "The relic glows brighter as you touch it. Images flood your mind: the village saved, the curse broken, light returning to the land. But you also see a darker path—one where you could rule with this power.",
    choices: [
      {
        text: "Return to save the village",
        effects: { morality: +2 },
        flag: "saved_village",
        next: "village_saved"
      },
      {
        text: "Consider keeping the power",
        effects: { morality: -2, knowledge: +1 },
        next: "power_temptation"
      }
    ]
  },

  relic_refused: {
    id: "relic_refused",
    image: "/forest.webp",
    text: "You step back from the relic. The voice grows angry: 'Fool! Without this power, darkness will consume all!' But you sense this is a test. The true power lies not in the artifact, but in your choices.",
    choices: [
      {
        text: "Seek another way to help",
        effects: { morality: +2, knowledge: +1 },
        next: "alternative_path"
      },
      {
        text: "Return to the village empty-handed",
        effects: { morality: +1 },
        next: "village_no_relic"
      }
    ]
  },

  village_saved: {
    id: "village_saved",
    image: "/village.webp",
    text: "You return to the village with the relic. As you approach, the curse lifts. Light returns, and the villagers emerge from their homes, grateful. The elder smiles: 'You have restored the balance.'",
    choices: [
      {
        text: "Continue your journey",
        effects: {},
        next: "journey_continues"
      }
    ]
  },

  journey_continues: {
    id: "journey_continues",
    image: "/ending_neutral.jpg",
    text: "With the village saved and the relic's power understood, you set forth into the world. Your choices have created ripples of light in the darkness. The true ending awaits those who walk the path of balance.",
    choices: [
      {
        text: "Reflect on your journey",
        effects: {},
        next: "ending_evaluation"
      }
    ]
  },

  alternative_path: {
    id: "alternative_path",
    image: "/forest.webp",
    text: "You realize the relic isn't the answer. Instead, you gather the villagers and work together to break the curse through unity and sacrifice. The darkness recedes, not by power, but by the strength of community.",
    choices: [
      {
        text: "Continue",
        effects: { morality: +3 },
        flag: "saved_village",
        next: "ending_evaluation"
      }
    ]
  },

  power_temptation: {
    id: "power_temptation",
    image: "/relic.jpg",
    text: "The temptation grows. With this power, you could reshape the world. But at what cost? The relic whispers promises of control, of order, of a world without suffering—if you're willing to pay the price.",
    choices: [
      {
        text: "Resist and return to the village",
        effects: { morality: +2 },
        flags: ["refused_dark_power", "saved_village"],
        next: "village_saved"
      },
      {
        text: "Embrace the power",
        effects: { morality: -5, knowledge: +3 },
        flag: "embraced_power",
        next: "ending_evaluation"
      }
    ]
  },

  ruins: {
    id: "ruins",
    image: "/start.webp",
    text: "The ruins hold ancient secrets. Carvings on the walls tell of a great war between light and darkness, and of a chosen one who would restore balance. You find a journal—the last words of a previous seeker.",
    choices: [
      {
        text: "Read the journal",
        effects: { knowledge: +3 },
        next: "journal_read"
      },
      {
        text: "Search for artifacts",
        effects: { knowledge: +1 },
        next: "ruins_search"
      },
      {
        text: "Leave and head to the village",
        effects: {},
        next: "village_approach"
      }
    ]
  },

  journal_read: {
    id: "journal_read",
    image: "/start.webp",
    text: "The journal reveals the truth: the relic is a test. True power comes not from artifacts, but from the balance of knowledge, morality, and the courage to make the right choice even when it's difficult.",
    choices: [
      {
        text: "Head to the village with this knowledge",
        effects: { knowledge: +1, morality: +1 },
        next: "village_approach"
      },
      {
        text: "Seek the forest to find the relic",
        effects: { knowledge: +1 },
        next: "forest_relic"
      }
    ]
  },

  ruins_search: {
    id: "ruins_search",
    image: "/start.webp",
    text: "You search through the ruins and find fragments of ancient artifacts. While not the relic itself, these pieces hold knowledge about the land's history and the nature of the curse.",
    choices: [
      {
        text: "Study the fragments",
        effects: { knowledge: +2 },
        next: "village_approach"
      },
      {
        text: "Take them and head to the village",
        effects: { knowledge: +1 },
        next: "village_approach"
      }
    ]
  },

  forest_deep: {
    id: "forest_deep",
    image: "/forest.webp",
    text: "The forest grows darker and more twisted. Shadows move between the trees. Your health wanes as the darkness seeps into your soul. You must find a way out or risk being consumed.",
    choices: [
      {
        text: "Fight through the darkness",
        effects: { health: -20, knowledge: +1 },
        next: "forest_escape"
      },
      {
        text: "Call for help",
        effects: { morality: +1 },
        next: "forest_help"
      },
      {
        text: "Give in to the darkness",
        effects: { health: -50, morality: -3 },
        next: "ending_evaluation"
      }
    ]
  },

  forest_escape: {
    id: "forest_escape",
    image: "/forest.webp",
    text: "You break free from the forest's grip, but you're weakened. The experience has taught you about the darkness that threatens this land. You must find a way to restore balance.",
    choices: [
      {
        text: "Head to the village",
        effects: {},
        next: "village_approach"
      },
      {
        text: "Rest and recover",
        effects: { health: +20 },
        next: "rest"
      }
    ]
  },

  rest: {
    id: "rest",
    image: "/start.webp",
    text: "You find a safe place to rest. As you recover, you reflect on your journey. The path ahead is clear: you must help the village and find the true way to restore balance.",
    choices: [
      {
        text: "Continue to the village",
        effects: {},
        next: "village_approach"
      }
    ]
  },

  village_sneak: {
    id: "village_sneak",
    image: "/village.webp",
    text: "You sneak through the village, avoiding detection. You overhear conversations about the curse and the relic. But your stealth has cost you the trust of the villagers.",
    choices: [
      {
        text: "Reveal yourself and apologize",
        effects: { morality: +1 },
        next: "village_meeting"
      },
      {
        text: "Continue sneaking",
        effects: { morality: -2, knowledge: +1 },
        next: "village_discovered"
      }
    ]
  },

  village_discovered: {
    id: "village_discovered",
    image: "/village.webp",
    text: "You're discovered! The villagers are hostile, seeing you as a threat. You must either earn their trust or leave. The curse grows stronger as time passes.",
    choices: [
      {
        text: "Apologize and offer to help",
        effects: { morality: +2 },
        next: "village_meeting"
      },
      {
        text: "Leave the village",
        effects: { morality: -2 },
        next: "village_abandoned"
      }
    ]
  },

  village_refused: {
    id: "village_refused",
    image: "/village.webp",
    text: "The elder's face falls. 'I see. You seek only personal gain. Very well, but know that darkness spares no one.' The village turns away from you, and you're left to face the coming darkness alone.",
    choices: [
      {
        text: "Change your mind and help",
        effects: { morality: +1 },
        next: "village_quest"
      },
      {
        text: "Leave",
        effects: { morality: -1 },
        next: "ending_evaluation"
      }
    ]
  },

  village_abandoned: {
    id: "village_abandoned",
    image: "/village.webp",
    text: "You abandon the village to its fate. As you walk away, you hear screams and see darkness consume the settlement. Your choice has sealed their doom, and yours as well.",
    choices: [
      {
        text: "Face the consequences",
        effects: { morality: -5 },
        next: "ending_evaluation"
      }
    ]
  },

  village_no_relic: {
    id: "village_no_relic",
    image: "/village.webp",
    text: "You return without the relic. The villagers are disappointed but not angry. 'Perhaps there is another way,' the elder says. But time is running out, and the curse grows stronger.",
    choices: [
      {
        text: "Search for an alternative solution",
        effects: { knowledge: +1, morality: +1 },
        next: "alternative_path"
      },
      {
        text: "Accept failure",
        effects: {},
        next: "ending_evaluation"
      }
    ]
  },

  relic_selfish: {
    id: "relic_selfish",
    image: "/relic.jpg",
    text: "You claim the relic for yourself. Power floods through you, but it corrupts. The village falls to darkness, and you become a tyrant ruling over the ruins. This is not the path of balance.",
    choices: [
      {
        text: "Face your fate",
        effects: { morality: -5 },
        next: "ending_evaluation"
      }
    ]
  },

  curse_origin: {
    id: "curse_origin",
    image: "/village.webp",
    text: "The elder explains: 'Long ago, a seeker like you took the relic for selfish gain. The darkness that followed consumed them and spread to our village. Only a pure heart can break the cycle.'",
    choices: [
      {
        text: "Vow to break the cycle",
        effects: { morality: +2, knowledge: +1 },
        next: "forest_relic"
      },
      {
        text: "Ask more questions",
        effects: { knowledge: +2 },
        next: "village_quest"
      }
    ]
  },

  forest_help: {
    id: "forest_help",
    image: "/forest.webp",
    text: "Your call echoes through the forest. A light appears—the spirits of the forest have heard your plea. They guide you to safety and reveal the path to the relic, but warn: 'Use it wisely, or suffer the same fate as those before you.'",
    choices: [
      {
        text: "Follow the spirits' guidance",
        effects: { morality: +2, knowledge: +1 },
        next: "forest_relic"
      },
      {
        text: "Thank them and leave",
        effects: { morality: +1 },
        next: "village_approach"
      }
    ]
  },

  ending_evaluation: {
    id: "ending_evaluation",
    image: "/ending_neutral.jpg",
    text: "Your journey comes to an end. The choices you've made have shaped your fate and the fate of this land. The echoes of your decisions will resonate through eternity...",
    choices: [
      {
        text: "See your ending",
        effects: {},
        next: "ending"
      }
    ]
  }
};

