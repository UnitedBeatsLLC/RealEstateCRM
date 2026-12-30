/**
 * Starter objection-handling playbook (Tick AI, 2026-12-30).
 *
 * Authored, editable starter content for the Objections knowledge base - the
 * OBJECTION_RESPONSE / CLOSING_SCRIPT Activity rows that /api/objections ranks
 * by keyword overlap. Installed per workspace (idempotent); agents edit or add
 * entries through the normal activity flow afterwards.
 */

export type PlaybookEntry = {
  objection: string;
  response: string;
  type: 'OBJECTION_RESPONSE' | 'CLOSING_SCRIPT';
};

export const STARTER_PLAYBOOK: PlaybookEntry[] = [
  {
    type: 'OBJECTION_RESPONSE',
    objection: 'Your price is too high / the home is overpriced',
    response:
      'I understand - price is the first thing everyone looks at. What the number reflects is what comparable homes in this area have actually sold for, and I walk every client through those comps so you can see exactly how we got here. If you are comparing it to a listing you saw online, remember list price is a wish and sold price is the truth. Which comparable feels off to you - I am happy to pull the detail?',
  },
  {
    type: 'OBJECTION_RESPONSE',
    objection: 'I need to think about it',
    response:
      'Of course - this is a big decision and you should feel comfortable with it. So I can be useful while you think, what is the one thing you would most want to be sure of before moving forward? Often it is timing, numbers, or confidence in the process - and those are exactly the things I can bring you more information on.',
  },
  {
    type: 'OBJECTION_RESPONSE',
    objection: 'Your commission is too high',
    response:
      'Fair question - and worth talking about openly. The commission is not just the paperwork; it is pricing strategy, marketing, negotiation, and keeping a deal together when it gets hard, which is where most of the value actually shows up. Let me show you what is included and what the net result looks like for you - if the numbers still do not work for you after that, we can talk about what does.',
  },
  {
    type: 'OBJECTION_RESPONSE',
    objection: 'I want to shop around / talk to other agents',
    response:
      'You absolutely should feel free to talk to others - choosing who represents you matters. When you compare, ask each of us the same three things: how do you price, how do you market, and how do you handle a deal when something goes wrong. I am confident in my answers on all three, and I would love the chance to show you the difference.',
  },
  {
    type: 'OBJECTION_RESPONSE',
    objection: 'Interest rates are too high right now',
    response:
      'Rates are higher than the historic lows, that is true. Two things help put it in perspective: first, you marry the house but date the rate - refinancing is always an option when rates come down. Second, buying while rates are high usually means less competition and more room to negotiate on price. Want me to run the numbers at both todays rate and a refinanced rate so you can see the real picture?',
  },
  {
    type: 'OBJECTION_RESPONSE',
    objection: 'I am just looking / not serious yet',
    response:
      'That is completely fine - most of my best clients started exactly there. Looking is how you learn what you actually want versus what you thought you wanted. No pressure at all; I will send you the occasional listing that fits what you described so you can keep calibrating, and when you are ready you will already know the market.',
  },
  {
    type: 'OBJECTION_RESPONSE',
    objection: 'It costs too much to sell / I want to avoid fees',
    response:
      'Selling does have real costs, and I never want you surprised by them. What matters is the net number in your pocket at the end, not just the commission line. Let me lay out an actual net sheet with all the typical costs so you can see what walking away with looks like today versus waiting - that is the comparison that makes the decision clear.',
  },
  {
    type: 'OBJECTION_RESPONSE',
    objection: 'I will wait for the market to drop / prices to come down',
    response:
      'Timing the market is hard even for the professionals - what we can do is look at where this specific neighborhood has been heading and what that means for your numbers. If prices soften, so does the value of what you are selling, and the two moves usually cancel out. The best time to move is when your life says it is time - the market is just the backdrop.',
  },
  {
    type: 'CLOSING_SCRIPT',
    objection: 'Assumptive close - moving forward',
    response:
      'It sounds like this checks the boxes we talked about - the right size, the right area, and numbers you are comfortable with. The next step is getting your offer in writing so we have something real to work with. Do you want to write it at asking, or shall we start a little below and leave room to negotiate?',
  },
  {
    type: 'CLOSING_SCRIPT',
    objection: 'Urgency close - competing interest',
    response:
      'I want to be straight with you: homes like this one in this area are moving quickly, and I have seen similar ones go within the week. If this is the one, waiting to decide is the biggest risk in the process. Let me get the paperwork started tonight so your position is protected - we can always adjust terms, but we cannot get back in line once someone else is under contract.',
  },
];

/** Activity.content shape the /api/objections ranker parses ({objection, response}). */
export function playbookContent(entry: PlaybookEntry): string {
  return JSON.stringify({ objection: entry.objection, response: entry.response });
}
