import {
  Prisma,
  QuestionType,
  Skill,
  TestCategory,
  TestStatus,
} from "../../generated/prisma/client";

export const DEMO_AUTHOR_ID = "demo-test-author";

export const DEMO_TEST_TITLES = [
  "[Demo] IELTS Academic Listening Practice",
  "[Demo] IELTS General Training Listening Practice",
  "[Demo] IELTS Academic Reading Practice",
  "[Demo] IELTS General Training Reading Practice",
  "[Demo] IELTS Academic Writing Practice",
  "[Demo] IELTS General Training Writing Practice",
  "[Demo] IELTS Academic Speaking Practice",
  "[Demo] IELTS General Training Speaking Practice",
] as const;

type ChoiceQuestion = {
  kind: "choice";
  content: string;
  answer: string;
  distractors: readonly [string, string, string];
  explanation: string;
};

type PromptQuestion = {
  kind: "prompt";
  content: string;
};

type DemoQuestion = ChoiceQuestion | PromptQuestion;

type DemoPart = {
  title: string;
  instruction: string;
  content?: string;
  transcript?: string;
  questions: readonly DemoQuestion[];
};

type DemoTest = {
  title: (typeof DEMO_TEST_TITLES)[number];
  skill: Skill;
  category: TestCategory;
  level: string;
  durationMinutes: number;
  parts: readonly DemoPart[];
};

const choice = (
  content: string,
  answer: string,
  distractors: readonly [string, string, string],
  explanation: string,
): ChoiceQuestion => ({ kind: "choice", content, answer, distractors, explanation });

const prompt = (content: string): PromptQuestion => ({ kind: "prompt", content });

const demoTests: readonly DemoTest[] = [
  {
    title: DEMO_TEST_TITLES[0],
    skill: Skill.LISTENING,
    category: TestCategory.ACADEMIC,
    level: "Intermediate",
    durationMinutes: 40,
    parts: [
      {
        title: "Evening language course",
        instruction: "Listen to the conversation and choose the correct answer.",
        transcript:
          "A student calls a language centre to ask about its evening course. The course meets on Tuesdays and Thursdays in Room 12. It costs 120 pounds, including course materials.",
        questions: [
          choice("When does the course meet?", "On Tuesdays and Thursdays", ["Every weekday", "On Mondays and Wednesdays", "At weekends"], "The course meets on Tuesdays and Thursdays."),
          choice("Where are the classes held?", "Room 12", ["Room 10", "The main library", "The reception hall"], "The caller is told to go to Room 12."),
          choice("How much does the course cost?", "120 pounds", ["100 pounds", "150 pounds", "200 pounds"], "The fee is 120 pounds."),
          choice("What is included in the fee?", "Course materials", ["A travel pass", "A meal plan", "An online dictionary"], "The fee includes course materials."),
        ],
      },
      {
        title: "Community library announcement",
        instruction: "Listen to the announcement and choose the correct answer.",
        transcript:
          "The community library will reopen on 14 June after renovation. It is beside the park on Willow Road. Members can borrow up to six books for three weeks.",
        questions: [
          choice("When will the library reopen?", "14 June", ["4 June", "14 July", "24 June"], "The announcement gives 14 June as the reopening date."),
          choice("Where is the library?", "On Willow Road beside the park", ["On King Street near the station", "Inside the sports centre", "On Willow Road opposite the hospital"], "The library is beside the park on Willow Road."),
          choice("How many books may a member borrow?", "Six", ["Three", "Five", "Eight"], "Members may borrow up to six books."),
          choice("How long may members keep the books?", "Three weeks", ["One week", "Two weeks", "One month"], "The borrowing period is three weeks."),
        ],
      },
    ],
  },
  {
    title: DEMO_TEST_TITLES[1],
    skill: Skill.LISTENING,
    category: TestCategory.GENERAL_TRAINING,
    level: "Intermediate",
    durationMinutes: 40,
    parts: [
      {
        title: "Booking a bicycle tour",
        instruction: "Listen to the phone call and choose the correct answer.",
        transcript:
          "A caller books a guided bicycle tour for Saturday 8 August. The group meets at the harbour at 9:30 a.m. Helmets are provided, and the tour lasts two hours.",
        questions: [
          choice("On which date is the tour booked?", "Saturday 8 August", ["Saturday 1 August", "Sunday 8 August", "Friday 18 August"], "The caller books the tour for Saturday 8 August."),
          choice("Where does the group meet?", "At the harbour", ["At the bus station", "At the town hall", "At the museum entrance"], "The meeting point is the harbour."),
          choice("What time does the group meet?", "9:30 a.m.", ["8:30 a.m.", "9:00 a.m.", "10:30 a.m."], "The group meets at 9:30 a.m."),
          choice("What is provided for participants?", "Helmets", ["Bicycles", "Lunch", "Raincoats"], "Helmets are provided; participants bring their own bicycles."),
        ],
      },
      {
        title: "Sports centre membership",
        instruction: "Listen to the conversation and choose the correct answer.",
        transcript:
          "A new member joins the Riverside Sports Centre. The monthly fee is 35 pounds, and the swimming pool opens at 6 a.m. on weekdays. The centre is closed on public holidays.",
        questions: [
          choice("What is the monthly membership fee?", "35 pounds", ["25 pounds", "30 pounds", "45 pounds"], "The monthly fee is 35 pounds."),
          choice("When does the pool open on weekdays?", "6 a.m.", ["5 a.m.", "7 a.m.", "8 a.m."], "The pool opens at 6 a.m. on weekdays."),
          choice("Which facility is mentioned?", "A swimming pool", ["A climbing wall", "A tennis court", "A dance studio"], "The conversation specifically mentions the swimming pool."),
          choice("When is the centre closed?", "On public holidays", ["Every Saturday", "On weekday mornings", "During school terms"], "The centre closes on public holidays."),
        ],
      },
    ],
  },
  {
    title: DEMO_TEST_TITLES[2],
    skill: Skill.READING,
    category: TestCategory.ACADEMIC,
    level: "Intermediate",
    durationMinutes: 60,
    parts: [
      {
        title: "Restoring urban wetlands",
        instruction: "Read the passage and choose the correct answer.",
        content:
          "Urban wetlands can absorb rainwater and provide habitats for birds and insects. In one city, volunteers removed invasive plants and planted native reeds. A two-year survey found more bird species at the site, while nearby residents also reported fewer flooded paths after heavy rain.",
        questions: [
          choice("What is one function of urban wetlands?", "Absorbing rainwater", ["Producing drinking water", "Reducing traffic noise", "Cooling underground trains"], "The passage says wetlands can absorb rainwater."),
          choice("What did volunteers plant?", "Native reeds", ["Fruit trees", "Invasive grasses", "Wild flowers only"], "Volunteers planted native reeds."),
          choice("How long did the survey last?", "Two years", ["Six months", "One year", "Five years"], "The survey lasted two years."),
          choice("What change did residents report?", "Fewer flooded paths", ["More crowded roads", "Cleaner drinking water", "Lower housing costs"], "Residents reported fewer flooded paths after heavy rain."),
        ],
      },
      {
        title: "The science of sleep",
        instruction: "Read the passage and choose the correct answer.",
        content:
          "Sleep supports memory and concentration. Researchers asked participants to learn a list of words and then either sleep or remain awake. Those who slept remembered more words the following morning. The researchers noted that a quiet, regular bedtime routine may help people maintain healthy sleep patterns.",
        questions: [
          choice("What ability is sleep said to support?", "Memory and concentration", ["Hearing and balance", "Speed and strength", "Taste and smell"], "The passage identifies memory and concentration."),
          choice("What did participants learn?", "A list of words", ["A musical instrument", "A set of maps", "A sequence of dance steps"], "Participants learned a list of words."),
          choice("When were participants tested again?", "The following morning", ["After one week", "At lunchtime", "At the end of the month"], "Their recall was checked the following morning."),
          choice("What routine may support healthy sleep?", "A quiet, regular bedtime routine", ["A late exercise session", "A different bedtime each night", "A large meal just before bed"], "The researchers suggest a quiet and regular routine."),
        ],
      },
    ],
  },
  {
    title: DEMO_TEST_TITLES[3],
    skill: Skill.READING,
    category: TestCategory.GENERAL_TRAINING,
    level: "Intermediate",
    durationMinutes: 60,
    parts: [
      {
        title: "Noticeboard: Greenfield Community Centre",
        instruction: "Read the notice and choose the correct answer.",
        content:
          "The centre's pottery class runs on Wednesday evenings from 6:30 to 8:00 p.m. Beginners are welcome. A six-week course costs 48 pounds, and participants should bring an apron. To register, call the office before 5 September.",
        questions: [
          choice("When does the pottery class take place?", "Wednesday evening", ["Monday morning", "Tuesday afternoon", "Friday evening"], "The class runs on Wednesday evenings."),
          choice("Who may join the class?", "Beginners", ["Only professional artists", "Children under five only", "Centre staff only"], "The notice says beginners are welcome."),
          choice("How much does the course cost?", "48 pounds", ["38 pounds", "46 pounds", "58 pounds"], "The six-week course costs 48 pounds."),
          choice("What should participants bring?", "An apron", ["A set of paints", "A pottery wheel", "A notebook"], "Participants are asked to bring an apron."),
        ],
      },
      {
        title: "Email about a flat-share",
        instruction: "Read the email and choose the correct answer.",
        content:
          "Hello Sam, the room in our flat will be available from 1 October. Rent is 520 pounds per month, including internet but not electricity. The flat is a ten-minute walk from Central Station. Please reply by Friday if you would like to visit. Best, Alex",
        questions: [
          choice("When will the room be available?", "1 October", ["1 September", "10 October", "11 November"], "The room is available from 1 October."),
          choice("What is included in the rent?", "Internet", ["Electricity", "Heating and electricity", "A weekly cleaning service"], "Internet is included, but electricity is not."),
          choice("How far is the flat from Central Station?", "A ten-minute walk", ["A five-minute bus ride", "A twenty-minute walk", "A ten-minute train ride"], "The flat is a ten-minute walk from the station."),
          choice("By when should Sam reply?", "Friday", ["Monday", "Wednesday", "The end of October"], "Alex asks Sam to reply by Friday."),
        ],
      },
    ],
  },
  {
    title: DEMO_TEST_TITLES[4],
    skill: Skill.WRITING,
    category: TestCategory.ACADEMIC,
    level: "Intermediate",
    durationMinutes: 60,
    parts: [
      {
        title: "Task 1: Describe a chart",
        instruction: "Write a report summarising the information and making comparisons where relevant.",
        content:
          "The chart shows the percentage of commuters using bicycles in three cities in 2010 and 2020.",
        questions: [
          prompt("Summarise the main trends and compare the figures for the three cities."),
        ],
      },
      {
        title: "Task 2: Public transport",
        instruction: "Write an essay giving reasons for your answer and including relevant examples.",
        content:
          "Some people believe governments should make public transport free in order to reduce traffic congestion.",
        questions: [
          prompt("To what extent do you agree or disagree with this view?"),
        ],
      },
    ],
  },
  {
    title: DEMO_TEST_TITLES[5],
    skill: Skill.WRITING,
    category: TestCategory.GENERAL_TRAINING,
    level: "Intermediate",
    durationMinutes: 60,
    parts: [
      {
        title: "Task 1: Letter to a neighbour",
        instruction: "Write a letter to your neighbour. Use an appropriate tone.",
        content:
          "Your neighbour has agreed to look after your home while you are away.",
        questions: [
          prompt("Thank your neighbour, explain when you will be away, and describe anything they may need to do."),
        ],
      },
      {
        title: "Task 2: Local facilities",
        instruction: "Write an essay giving reasons for your answer and including relevant examples.",
        content:
          "Many towns are spending more money on sports facilities than on public libraries.",
        questions: [
          prompt("Is this a positive or negative development? Explain your opinion."),
        ],
      },
    ],
  },
  {
    title: DEMO_TEST_TITLES[6],
    skill: Skill.SPEAKING,
    category: TestCategory.ACADEMIC,
    level: "Intermediate",
    durationMinutes: 15,
    parts: [
      {
        title: "Part 1: Daily routines",
        instruction: "Answer each question in a few sentences.",
        questions: [
          prompt("What is the busiest part of your typical day, and why?"),
        ],
      },
      {
        title: "Part 2: A useful skill",
        instruction: "Speak for one to two minutes about the topic.",
        content:
          "Describe a practical skill you learned. You should say how you learned it, how long it took, and how you use it.",
        questions: [
          prompt("Explain why this skill is useful to you."),
        ],
      },
    ],
  },
  {
    title: DEMO_TEST_TITLES[7],
    skill: Skill.SPEAKING,
    category: TestCategory.GENERAL_TRAINING,
    level: "Intermediate",
    durationMinutes: 15,
    parts: [
      {
        title: "Part 1: Your neighbourhood",
        instruction: "Answer each question in a few sentences.",
        questions: [
          prompt("What do you like most about the area where you live?"),
        ],
      },
      {
        title: "Part 2: A memorable journey",
        instruction: "Speak for one to two minutes about the topic.",
        content:
          "Describe a journey you remember well. You should say where you went, who travelled with you, and what you did.",
        questions: [
          prompt("Explain why this journey was memorable."),
        ],
      },
    ],
  },
];

function createQuestion(
  question: DemoQuestion,
  questionNo: number,
): Prisma.QuestionCreateWithoutGroupInput {
  if (question.kind === "prompt") {
    return { questionNo, content: question.content };
  }

  const answerIndex = (questionNo - 1) % 4;
  const options = [...question.distractors];
  options.splice(answerIndex, 0, question.answer);

  return {
    questionNo,
    content: question.content,
    explanation: question.explanation,
    options: {
      create: options.map((content, index) => ({
        label: String.fromCharCode(65 + index),
        content,
      })),
    },
    answers: {
      create: [{ answerText: String.fromCharCode(65 + answerIndex) }],
    },
  };
}

function createPart(
  part: DemoPart,
  partNo: number,
  skill: Skill,
): Prisma.TestPartCreateWithoutTestInput {
  const questionType =
    skill === Skill.WRITING
      ? QuestionType.ESSAY
      : skill === Skill.SPEAKING
        ? QuestionType.SPEAKING
        : QuestionType.MCQ_SINGLE;

  return {
    partNo,
    title: part.title,
    instruction: part.instruction,
    ...(part.content ? { content: part.content } : {}),
    ...(part.transcript ? { transcript: part.transcript } : {}),
    questionGroups: {
      create: [
        {
          groupNo: 1,
          questionType,
          instruction: part.instruction,
          questions: {
            create: part.questions.map((question, index) =>
              createQuestion(question, (partNo - 1) * part.questions.length + index + 1),
            ),
          },
        },
      ],
    },
  };
}

export function createDemoTests(): Prisma.TestCreateInput[] {
  return demoTests.map((test) => ({
    skill: test.skill,
    category: test.category,
    title: test.title,
    description: `A seeded ${test.category === TestCategory.ACADEMIC ? "Academic" : "General Training"} ${test.skill.toLowerCase()} practice test for local development.`,
    level: test.level,
    durationMinutes: test.durationMinutes,
    status: TestStatus.PUBLISHED,
    creator: { connect: { id: DEMO_AUTHOR_ID } },
    parts: {
      create: test.parts.map((part, index) =>
        createPart(part, index + 1, test.skill),
      ),
    },
  }));
}
