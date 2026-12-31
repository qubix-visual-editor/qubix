import { Bot, Group, Headphones, Move, Paintbrush, PencilLine, Users } from "lucide-react";

import richTextVideo from "../../assets/demos/02-rich-text.mp4";
import dragAndDropVideo from "../../assets/demos/03-drag-and-drop.mp4";
import groupingVideo from "../../assets/demos/04-grouping.mp4";
import collaborationVideo from "../../assets/demos/05-collaboration.mp4";
import boxStylesVideo from "../../assets/demos/06-box-styles.mp4";
import mcpVideo from "../../assets/demos/07-mcp.mp4";
import voiceChatVideo from "../../assets/demos/08-voice-chat.mp4";

export const features = {
  "Rich text": {
    anchor: "features",
    video: richTextVideo,
    icon: PencilLine,
    heading: "Make every word count",
    description:
      "Select a phrase to format it, add a link or turn a paragraph into a list. See how each change fits the page as you type.",
  },
  "Drag and drop": {
    anchor: "drag",
    video: dragAndDropVideo,
    icon: Move,
    heading: "See where it lands",
    description:
      "Pick a block from your component library and drag it into place. The page makes room so you can preview the result before you drop it.",
  },
  Grouping: {
    anchor: "groups",
    video: groupingVideo,
    icon: Group,
    heading: "Keep related blocks together",
    description:
      "Group a heading, image and description. Move the whole section in one go and keep the layout intact.",
  },
  Styling: {
    anchor: "styles",
    video: boxStylesVideo,
    icon: Paintbrush,
    heading: "Give it your own style",
    description:
      "Turn a group of blocks into a card. Choose a background, round the corners and add a shadow while you see the result.",
  },
  Collaboration: {
    anchor: "collaboration",
    video: collaborationVideo,
    icon: Users,
    heading: "Write together, live",
    description:
      "See your teammate’s cursor and edits as you write in the same paragraph. Run the server on your own infrastructure with one free room for two people.",
  },
  "Voice chat": {
    anchor: "voice-chat",
    video: voiceChatVideo,
    icon: Headphones,
    heading: "Talk it through",
    description:
      "Join a call right in the editor. See who’s speaking as you work on the page together, then hang up and keep editing.",
  },
  MCP: {
    anchor: "mcp",
    video: mcpVideo,
    icon: Bot,
    heading: "Edit the page from chat",
    description:
      "Join collaboration, copy the room link and paste it into your agent. Ask for a change and watch the page update while the agent works.",
  },
} as const;

export type FeatureName = keyof typeof features;

export const featureNames = Object.keys(features) as FeatureName[];
