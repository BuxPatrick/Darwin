import type { IconName } from "./components/Icon";

export const subjects = [
  {
    id: "math",
    name: "Mathematics",
    icon: "math",
    description: "Find the patterns. Make the connections.",
  },
  {
    id: "physics",
    name: "Physics",
    icon: "atom",
    description: "Understand the world in motion.",
  },
  {
    id: "computing",
    name: "Computer science",
    icon: "code",
    description: "Turn logical thinking into useful code.",
  },
  {
    id: "biology",
    name: "Biology",
    icon: "leaf",
    description: "Explore the science of living things.",
  },
  {
    id: "chemistry",
    name: "Chemistry",
    icon: "flask",
    description: "Get to know the building blocks of matter.",
  },
  {
    id: "humanities",
    name: "Humanities",
    icon: "globe",
    description: "Look closer at people, sources, and ideas.",
  },
] as const satisfies readonly {
  id: string;
  name: string;
  icon: IconName;
  description: string;
}[];
export type SubjectId = (typeof subjects)[number]["id"];
export type Lesson = {
  id: string;
  subject: SubjectId;
  title: string;
  description: string;
  minutes: number;
  concept: string;
  paragraphs: string[];
  example: { title: string; text: string };
  quiz: {
    question: string;
    options: string[];
    correct: number;
    explanation: string;
  };
};
export const lessons: Lesson[] = [
  {
    id: "functions",
    subject: "math",
    title: "Making sense of functions",
    description: "Discover how an input becomes an output, one rule at a time.",
    minutes: 5,
    concept: "A function assigns exactly one output to each allowed input.",
    paragraphs: [
      "A function is a rule that takes an input and produces an output. Think of a vending machine: once you choose a valid button, the machine follows a rule to select a particular item. Different buttons may select the same item, but one button cannot select two different items at the same time.",
      "We often name a function f and write f(x) for its output when the input is x. In f(x) = 2x + 3, the rule is to double the input and add three. The domain is the set of inputs the function accepts.",
    ],
    example: {
      title: "Try an input of 4",
      text: "f(x) = 2x + 3\nf(4) = 2 × 4 + 3\nf(4) = 11",
    },
    quiz: {
      question: "If f(x) = 2x + 3, what is f(5)?",
      options: ["10", "13", "16"],
      correct: 1,
      explanation: "Substitute 5 for x: 2 × 5 + 3 = 13.",
    },
  },
  {
    id: "derivatives",
    subject: "math",
    title: "An introduction to derivatives",
    description:
      "See how mathematics describes the rate at which things change.",
    minutes: 6,
    concept:
      "A derivative measures the instantaneous rate of change of a function.",
    paragraphs: [
      "Suppose a function describes a runner’s position over time. Its derivative tells you the runner’s instantaneous velocity. A position graph that rises steeply means position is changing quickly; a flat part means position is not changing at that instant.",
      "An average rate of change compares two points. A derivative describes what happens as those points get arbitrarily close together. Geometrically, it is the slope of the tangent to the graph at a point.",
    ],
    example: {
      title: "A simple position function",
      text: "Position: s(t) = t² meters\nVelocity: s′(t) = 2t meters per second\nAt t = 3 seconds, velocity = 6 m/s.",
    },
    quiz: {
      question:
        "If a position function is s(t) = t², what is the velocity at t = 4?",
      options: ["4 m/s", "8 m/s", "16 m/s"],
      correct: 1,
      explanation:
        "The derivative is 2t. At t = 4, the velocity is 2 × 4 = 8 m/s.",
    },
  },
  {
    id: "newtons-law",
    subject: "physics",
    title: "Force, mass, and motion",
    description: "Connect a push or a pull to a change in an object’s motion.",
    minutes: 5,
    concept: "Net force equals mass times acceleration: F = ma.",
    paragraphs: [
      "A force is a push or pull. When all the forces acting on an object do not balance, the net force causes the object to accelerate. Acceleration is a change in velocity, which can involve speed, direction, or both.",
      "Newton’s second law relates the net force, mass, and acceleration. For the same mass, doubling the net force doubles the acceleration. For the same net force, doubling the mass halves the acceleration.",
    ],
    example: {
      title: "Pushing a cart",
      text: "Mass = 4 kg\nNet force = 12 N\nAcceleration = F ÷ m = 12 ÷ 4 = 3 m/s²",
    },
    quiz: {
      question:
        "A net force of 10 N acts on a 2 kg object. What is its acceleration?",
      options: ["5 m/s²", "12 m/s²", "20 m/s²"],
      correct: 0,
      explanation: "Use a = F ÷ m: 10 ÷ 2 = 5 m/s².",
    },
  },
  {
    id: "variables",
    subject: "computing",
    title: "Your first programming variables",
    description: "Give values a name and build your first small calculation.",
    minutes: 4,
    concept: "A variable is a name that refers to a value in a program.",
    paragraphs: [
      "Programs work with values such as numbers and text. A variable gives a value a name so that you can use it later. In Python, the statement score = 10 assigns the value 10 to the name score.",
      "An assignment can update the value associated with a name. The right-hand expression is evaluated before the assignment happens. That is why score = score + 5 can use the old value of score to calculate its new value.",
    ],
    example: {
      title: "Update a score in Python",
      text: "score = 10\nscore = score + 5\nprint(score)  # 15",
    },
    quiz: {
      question:
        "After points = 3 and then points = points * 2, what is points?",
      options: ["3", "5", "6"],
      correct: 2,
      explanation:
        "The program multiplies the current value, 3, by 2 and assigns the result, 6, to points.",
    },
  },
  {
    id: "algorithms",
    subject: "computing",
    title: "Thinking in algorithms",
    description: "Break a problem into clear, repeatable steps.",
    minutes: 5,
    concept:
      "An algorithm is a finite sequence of precise steps for solving a problem.",
    paragraphs: [
      "An algorithm describes how to solve a problem without leaving the important choices ambiguous. A recipe is a useful analogy: it specifies ingredients, operations, and their order. A computer needs steps precise enough to execute.",
      "One search algorithm is linear search. It checks items one at a time until it finds a match or reaches the end. For a list of n items, an unsuccessful search checks all n items.",
    ],
    example: {
      title: "Find 7 in a list",
      text: "List: [4, 2, 7, 9]\nCheck 4 → no match\nCheck 2 → no match\nCheck 7 → found at index 2 (counting from 0)",
    },
    quiz: {
      question:
        "Using linear search, how many items must you check to find 7 in [4, 2, 7, 9]?",
      options: ["2", "3", "4"],
      correct: 1,
      explanation: "You check 4, then 2, then 7: three items in total.",
    },
  },
  {
    id: "photosynthesis",
    subject: "biology",
    title: "How plants turn light into energy",
    description: "Follow sunlight’s role in making the sugars that plants use.",
    minutes: 5,
    concept:
      "Photosynthesis converts light energy into chemical energy stored in sugars.",
    paragraphs: [
      "Plants use light energy to make sugars from carbon dioxide and water. This process is called photosynthesis. In plants, much of it takes place in chloroplasts, where pigments such as chlorophyll absorb light.",
      "The sugars contain stored chemical energy and carbon that plants use to grow and maintain their cells. Oxygen is released as a byproduct. Plants also carry out cellular respiration to release usable energy from sugars.",
    ],
    example: {
      title: "The overall reaction, simplified",
      text: "Carbon dioxide + water + light energy\n→ glucose + oxygen\n\nLight supplies energy; carbon dioxide supplies the carbon in the sugar.",
    },
    quiz: {
      question:
        "Where does the carbon in the sugars made during photosynthesis come from?",
      options: ["Sunlight", "Carbon dioxide", "Oxygen"],
      correct: 1,
      explanation:
        "Carbon dioxide provides the carbon atoms. Sunlight supplies the energy for the process.",
    },
  },
  {
    id: "atoms",
    subject: "chemistry",
    title: "Inside an atom",
    description: "Meet protons, neutrons, and electrons—and what they tell us.",
    minutes: 5,
    concept: "The number of protons in an atom determines its element.",
    paragraphs: [
      "Atoms contain a nucleus of protons and neutrons, with electrons occupying the surrounding region. Protons have a positive electric charge, electrons have a negative charge, and neutrons have no electric charge.",
      "An element’s atomic number is its number of protons. Every carbon atom has six protons. Atoms of the same element can have different numbers of neutrons; these are isotopes. An atom becomes an ion when its number of electrons differs from its number of protons.",
    ],
    example: {
      title: "A neutral carbon-12 atom",
      text: "Protons: 6 → the element is carbon\nNeutrons: 6 → mass number is 12\nElectrons: 6 → overall electric charge is zero",
    },
    quiz: {
      question: "Which particle count determines the element?",
      options: [
        "The number of neutrons",
        "The number of electrons",
        "The number of protons",
      ],
      correct: 2,
      explanation:
        "The proton count is the atomic number, which identifies the element.",
    },
  },
  {
    id: "sources",
    subject: "humanities",
    title: "Reading history through sources",
    description: "Learn to ask better questions about evidence from the past.",
    minutes: 5,
    concept:
      "Evaluate a source by considering its creator, context, purpose, and evidence.",
    paragraphs: [
      "A primary source provides evidence from the time or event being studied, such as a diary, photograph, letter, or official record. A secondary source interprets or analyzes evidence, such as a historian’s book written later. The distinction depends on the question you are investigating.",
      "Being a primary source does not make something automatically accurate. Ask who created it, what they could know, whom they were addressing, and why they created it. Comparing independent sources can reveal agreements, gaps, and conflicting perspectives.",
    ],
    example: {
      title: "Investigate a diary entry",
      text: "Who wrote it, and when?\nWas the writer present at the event?\nWhat might the writer leave out?\nWhat other evidence supports or challenges the account?",
    },
    quiz: {
      question:
        "You are studying a 1910 protest. Which is a primary source for the event?",
      options: [
        "A diary entry written by a participant in 1910",
        "A textbook chapter published in 2020",
        "A recent documentary analyzing the protest",
      ],
      correct: 0,
      explanation:
        "The participant’s diary is evidence from the time. You should still examine its perspective and compare it with other evidence.",
    },
  },
];
export const subjectFor = (id: SubjectId) => subjects.find((s) => s.id === id)!;
