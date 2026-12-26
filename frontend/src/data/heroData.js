import harrypotterLogo from "../assets/logos/harrypotter.svg";
import endgameLogo from "../assets/logos/endgame.svg";
import spidermanLogo from "../assets/logos/spiderman.svg";
import vampirediariesLogo from "../assets/logos/vampirediaries.svg";
import strangerthingsLogo from "../assets/logos/strangerthings.svg";

import harrypotter from "../assets/images/harrypotter.png";
import endgame from "../assets/images/endgame.png";
import spiderman from "../assets/images/spiderman.png";
import vampirediaries from "../assets/images/vampirediaries.png";
import strangerthings from "../assets/images/strangerthings.png";

const heroData = [
  {
    id: 1,
    title: "Harry Potter",
    subtitle: "and the Philosopher’s Stone",
    year: 2001,
    duration: "2h 32m",
    genres: ["Fantasy", "Adventure"],
    description:
      "A young wizard discovers his magical heritage and begins an extraordinary journey through the mysterious halls of Hogwarts.",
    image: harrypotter,
    logo: harrypotterLogo,
    theme: "harrypotter",
  },
  {
    id: 2,
    title: "Avengers",
    subtitle: "Endgame",
    year: 2019,
    duration: "3h 1m",
    genres: ["Action", "Sci-Fi"],
    description:
      "The surviving Avengers reunite for one final mission to undo the destruction caused by Thanos and restore balance to the universe.",
    image: endgame,
    logo: endgameLogo,
    theme: "endgame",
  },
  {
    id: 3,
    title: "Spider-Man",
    subtitle: "",
    year: 2002,
    duration: "2h 1m",
    genres: ["Action", "Adventure"],
    description:
      "After gaining extraordinary abilities, Peter Parker must embrace his responsibility and protect New York from the Green Goblin.",
    image: spiderman,
    logo: spidermanLogo,
    theme: "spiderman",
  },
  {
    id: 4,
    title: "The Vampire Diaries",
    subtitle: "",
    year: 2009,
    duration: "8 Seasons",
    genres: ["Supernatural", "Romance", "Drama"],
    description:
      "Elena Gilbert finds herself caught between two vampire brothers as dark secrets and supernatural forces emerge in Mystic Falls.",
    image: vampirediaries,
    logo: vampirediariesLogo,
    theme: "vampirediaries",
  },
  {
    id: 5,
    title: "Stranger Things",
    subtitle: "",
    year: 2016,
    duration: "5 Seasons",
    genres: ["Sci-Fi", "Horror", "Mystery"],
    description:
      "When a young boy disappears, his friends uncover a terrifying mystery involving secret experiments and a parallel dimension.",
    image: strangerthings,
    theme: "strangerthings",
    logo: strangerthingsLogo,
  },
];

export default heroData;