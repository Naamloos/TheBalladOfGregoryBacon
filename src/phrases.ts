export type Mood = 'order' | 'thanks' | 'wrong' | 'expired' | 'raw' | 'hit' | 'table' | 'empty' | 'chat';

const generic: Record<Mood, string[]> = {
  order: ['Surprise me, but correctly. No cap.', 'I would like food. Bussin food. Normal food is mid.', 'Make it quick and vaguely legal. Ohio legal.', 'Whatever you have, plus feelings, plus extra aura.'],
  thanks: ['Acceptable. Barely. Plus fifty aura.', 'That will do. That will absolutely do.', 'Wow. Food. Thank you. I am crying in skibidi.', 'I would recommend you to a stranger. A weird one.'],
  wrong: ['This is not what I asked for. This is what I feared.', 'Something is missing. Spiritually and literally.', 'I want to speak to the grill. The grill knows what it did.', 'Close. Wrong, but close. Like a cousin of my order.'],
  expired: ['I am leaving a review. In crayon.', 'This is taking forever. I have aged into a grandparent.', 'I have died twice during this order. Goodbye.', 'Unbelievable. I am walking. Backwards. For drama.'],
  raw: ['That is a raw ingredient. I am not a grill.', 'Why am I being pelted with groceries? Is this a fanum tax?', 'Cook it first. Then throw it. Basic manners.', 'I am not a compost bin. I am a compost bin with feelings.'],
  hit: ['Ow. What was that? Was that sigma?', 'Was that necessary? Minus a thousand aura.', 'I felt that in my paperwork and my soul.', 'Assault by furniture. Noted. Framed. Posted.'],
  table: ['Please get off the table. It is not a TikTok stage.', 'That is a dining surface, not a skibidi throne.', 'Is the table part of the menu? Because you are mid.', 'You are standing on my lunch. And my dreams.'],
  empty: ['The delivery guy has nothing. The delivery guy is nothing.', 'You brought me an empty bag. Air. Premium air.', 'Where is the food? Did the bag eat it?', 'I ordered food, not a vibe.'],
  chat: ['Nice weather for lunch. The clouds are mewing.', 'Do not look at my plate. It is shy.', 'I am busy chewing. Chewing is my podcast.', 'The service here is fine. Ohio fine.'],
};

export const phrases: Record<string, Record<Mood, string[]>> = {
  'Randall Roo': {
    order: [
      'My lunch break ended yesterday. I am still on it. Spiritually.',
      'I have a meeting about this meal. The meal is the meeting.',
      'Put it on the department card. The card is a cracker.',
      'Please be quick. I am technically on leave from being a pigeon.',
    ],
    thanks: [
      'I will expense this as printer ink. And emotional ink.',
      'Excellent. Let us circle back to chewing.',
      'Great synergy between me and this food. Huge aura KPI.',
      'Please cc me on the leftovers. Reply all.',
    ],
    wrong: [
      'This does not meet the requirements document. The document is a napkin.',
      'Per my last order, this is wrong. Per my last life, also wrong.',
      'Please escalate this plate to the regional pigeon.',
      'This is out of scope. Rescope it. Re-bun it.',
    ],
    expired: [
      'I am taking this offline. Permanently. Into a puddle.',
      'My calendar says I left ten minutes ago. Ghost me.',
      'Circle back never. I am logging off my whole body.',
      'I will be submitting a ticket against you. In cursive.',
    ],
    raw: [
      'That is not a deliverable. That is produce with ambition.',
      'Why is the supply chain hitting me directly? In the beak?',
      'Please schedule groceries for a later sprint.',
      'I did not approve this pelting. Who signed off? Was it Steve?',
    ],
    hit: [
      'I will be filing an incident report. With glitter.',
      'That was not on the agenda. That was on my head.',
      'Ow. Add it to the risk register. Under skibidi.',
      'Please respect my personal bandwidth. It is mostly crumbs.',
    ],
    table: [
      'This is not an approved standing desk. It is an unapproved standing desk.',
      'Please step down from the conference table. This is not a keynote.',
      'We have a policy against table presentations. And against you.',
      'Is this a town hall? Is this an Ohio town hall? Get down.',
    ],
    empty: [
      'The delivery arrived with no deliverables. Very agile.',
      'I am looking at an empty bag. I am looking at my career.',
      'This is a failed handoff. Like my marriage. To a pigeon.',
      'Where is the lunch? I have a stand-up. I cannot stand.',
    ],
    chat: [
      'Do not talk to me, I am in a meeting with my fries.',
      'This could have been an email. This sandwich could have been an email.',
      'I am just touching base with my sandwich. Base touched.',
      'Let us take this conversation offline. Into the bin.',
    ],
  },
  'Petrik Hop': {
    order: [
      'No carrots. I brought my own lawyer. He is also a rabbit. Bigger rabbit.',
      'Hold the carrots. I mean it. Legally. Spiritually. Skibidily.',
      'My attorney has reviewed the menu. He gave it a mid.',
      'Anything but the orange stuff. The orange stuff knows my address.',
    ],
    thanks: [
      'I paid in cash. Please stop emailing my ears.',
      'No carrots. The lawyer approves. The lawyer is mewing.',
      'This is a fine meal. Do not tell my ears. They gossip.',
      'I will hop away without suing. Today. Only today.',
    ],
    wrong: [
      'My lawyer just gasped. He has never gasped. This is historic.',
      'This is not what I ordered. See you in rabbit court.',
      'Something is missing. My lawyer is taking notes with a carrot. Ironic.',
      'I did not consent to this plate. Or this timeline.',
    ],
    expired: [
      'My lawyer is billing you for this wait. By the hop.',
      'I am hopping out. Expect a letter. Expect several letters. Expect a song.',
      'Time is carrots. Wait, no. Time is money. My lawyer is shaking his head.',
      'See you in small claims court. Bring snacks. Not carrots.',
    ],
    raw: [
      'This is raw. My lawyer calls that battery. Double A.',
      'Throwing vegetables is a tort. Throwing a carrot is a war crime.',
      'I am being pelted. Everything is evidence. Even you.',
      'Please stop. I am a protected rabbit. Protected by aura.',
    ],
    hit: [
      'Ow. Lawyer. Come here. Lawyer. Lawyer, stop eating.',
      'I will be seeking damages and carrots. No, not carrots. Damn it.',
      'That is blunt force and also rude and also kind of sigma.',
      'I felt that in my left ear. My left ear has a lawyer too.',
    ],
    table: [
      'Please get off. You are liable for dents and vibes.',
      'The table is not rated for this much gyatt.',
      'My lawyer says you may not stand there. My lawyer is under the table.',
      'Are you moving in? Please leave the table. It was my old office.',
    ],
    empty: [
      'You came to my door with nothing. Actionable. Deeply actionable.',
      'No food, no carrots, no excuse. Wait, good, no carrots.',
      'My lawyer is already on his way. He is hopping. It will be a while.',
      'This is breach of dinner. Class action. I am the class.',
    ],
    chat: [
      'Do not speak to me without counsel present. Counsel is a bigger rabbit.',
      'I used to manage this branch. As a pigeon. Do not look it up.',
      'I am chewing in a legally binding manner.',
      'My ears are listening. Choose words carefully. They screenshot.',
    ],
  },
  'Rita Rummage': {
    order: [
      'I found a coupon in your bin. I also found my husband. He says hi.',
      'I only eat what was already thrown away. Throw it, then serve it.',
      'Is the special still technically garbage? I hope so. I pray so.',
      'Everything is better with a little bin juice. Bin juice is bussin.',
    ],
    thanks: [
      'Five stars. Lovely dumpster energy.',
      'A fine meal. Practically salvaged. Practically holy.',
      'I will be taking the napkins too. And the tray. And the vibe.',
      'This is better than what I found yesterday. Yesterday was a shoe.',
    ],
    wrong: [
      'I have eaten better out of the bin. Literally. Today.',
      'This is missing things. I know what is in the bin. I am the bin.',
      'Very disappointing. The coupon expired too. In my hand. While I watched.',
      'Not even the raccoons would take this. I am the raccoons.',
    ],
    expired: [
      'I am going dumpster diving elsewhere. I am cheating on your bin.',
      'The bin next door has better service. And a lid with rizz.',
      'I waited so long my coupon became a fossil.',
      'Goodbye. I will find lunch in the trash. Trash never ghosts me.',
    ],
    raw: [
      'Free groceries! Wait, no. Ow. Still free though.',
      'I would eat that, but not from my face. My face is closed.',
      'You are throwing away perfectly good food at me. Do it again.',
      'I will keep this. Do not ask. It is going in the collection.',
    ],
    hit: [
      'Ow. I will add that to my collection. Shelf four.',
      'You can recycle that after. I will recycle you after.',
      'Is that trash? Can I keep it? Can I keep you?',
      'That is a strong throw for a stranger. Marry me. No. Yes.',
    ],
    table: [
      'Nice. Mind if I look under you? For coupons.',
      'That table is not a ladder. The ladder is in the bin. I checked.',
      'You might find coupons up there. Report back.',
      'Get down. I want the table for my purse. My purse is a raccoon.',
    ],
    empty: [
      'No food at my door. I will check the bin. The bin always provides.',
      'An empty bag. I will take the bag. I will wear the bag.',
      'Where is my lunch? I might find it outside. In a gutter. Fresh.',
      'This is the least I have ever ordered. And I order from trash cans.',
    ],
    chat: [
      'Do you know where the good bins are? The ones with aura?',
      'This booth has great leftover potential. Elite leftover potential.',
      'I once found a whole wedding cake. Mostly. And a groom.',
      'I have been awake since Thursday. Which Thursday? Yes.',
    ],
  },
  'William Meow': {
    order: [
      'My shareholders want me to eat the red dot. Serve the red dot.',
      'I will have whatever the invisible board recommends. They are hissing.',
      'Make it premium. Make it quarterly. Make it a sunbeam.',
      'Two of everything. One for me. One to knock off the table.',
    ],
    thanks: [
      'This will look terrible on the quarterly report. I love it.',
      'Profitable. I will now nap on the receipt.',
      'The shareholders purr. One shareholder is mewing. Promote him.',
      'Acceptable earnings. Do not pet me.',
    ],
    wrong: [
      'This is a hostile takeover of my lunch.',
      'Wrong order. I am knocking it off the table. Watch. Maintain eye contact.',
      'The board is furious. The board is three dust bunnies. They are furious.',
      'I am short selling this plate.',
    ],
    expired: [
      'The market has closed. So has my patience. So has my third eyelid.',
      'I am liquidating myself. Goodbye.',
      'Meeting adjourned. I am going to sit in a box.',
      'My shares in this restaurant just went to zero. Like your aura.',
    ],
    raw: [
      'Raw assets. I asked for finished products.',
      'Do not throw inventory at the chief executive cat.',
      'I will chase this across the floor for an hour. Then sue.',
      'This is a fur problem now.',
    ],
    hit: [
      'Hiss. That is my official statement.',
      'I have nine lives and you just spent one. Quarterly loss.',
      'Ow. That was below the belt. I do not wear a belt.',
      'I am telling the invisible shareholders. They are writing it down.',
    ],
    table: [
      'Get down. Only I knock things off tables here.',
      'That table is a corporate asset. And my bed.',
      'You are blocking my sunbeam. Fired.',
      'Tables are for cats and contracts. You are neither.',
    ],
    empty: [
      'An empty bag. A box. I will sit in it. That is not the point.',
      'Zero dollars of food. My shareholders are hissing in Ohio.',
      'You delivered nothing. That is a bear market.',
      'Where is dinner? I have a red dot to chase at nine.',
    ],
    chat: [
      'Do not pet me during business hours.',
      'The shareholders say hello. You cannot see them. You are not ready.',
      'I am in a meeting with this french fry. Mute yourself.',
      'My suit is two sizes too big. It is a power move. Sigma tailoring.',
    ],
  },
  'Glen Ribbit': {
    order: [
      'Make it wet. I have a medical condition called being a frog.',
      'Soggy please. As soggy as legally possible. Ohio soggy.',
      'Do you have anything that comes in a puddle?',
      'Dunk it in the soda first. I absorb through my skin. Like aura.',
    ],
    thanks: [
      'Finally. A meal I can absorb through my skin.',
      'Moist. Perfect. Ribbit. That was not a word, that was a feeling.',
      'I will eat this with my whole face. And my coat.',
      'Damp. Delicious. Ten out of ten frogs.',
    ],
    wrong: [
      'This is dry. My doctor says I cannot do dry.',
      'Wrong. Also crunchy. Crunchy is my enemy.',
      'I am having a reaction. The reaction is disappointment.',
      'This order is a sunny day. I hate sunny days.',
    ],
    expired: [
      'I am drying out in this queue. I am becoming jerky.',
      'Goodbye. I am going to sit in a gutter and think.',
      'I have evaporated slightly. You owe me one percent of myself.',
      'I waited so long I turned into a different frog.',
    ],
    raw: [
      'That is dry produce. The worst kind of produce.',
      'Do not throw things at a frog. We are fragile and slippery.',
      'I caught that with my tongue. I regret everything.',
      'I would rather be hit by a puddle.',
    ],
    hit: [
      'Ow. My raincoat did nothing. Traitor.',
      'That will leave a mark. A wet mark.',
      'Ribbit. That was not a greeting. That was pain.',
      'I bruise like a grape. A frog grape.',
    ],
    table: [
      'Get off the table. Tables are lily pads for adults.',
      'You are standing where I was going to sit and be damp.',
      'Unless that table is a lily pad, get down.',
      'That is my emotional support surface.',
    ],
    empty: [
      'An empty bag. And not even a wet one.',
      'You brought me air. Dry air. Rude.',
      'No food. Is the food in a puddle somewhere? Check the puddle.',
      'I ordered soup. You delivered a concept.',
    ],
    chat: [
      'I never take off this raincoat. Not even in the bath. Especially in the bath.',
      'Hand dryers are a hate crime.',
      'My doctor says I am ninety percent frog. The other ten is vibes.',
      'Do not perceive me while I am moist.',
    ],
  },
  'Chad Chomp': {
    order: [
      'I am on a strict anything diet. Give me anything. Give me everything.',
      'Protein. What kind? Yes.',
      'Double meat, triple bun, quadruple gains.',
      'Whatever is heaviest. I am bulking. Spiritually and physically.',
    ],
    thanks: [
      'That is at least two proteins. Mogged.',
      'Gains confirmed. I can feel my traps growing.',
      'Massive. Like me. Like my pink tank top.',
      'I will lift this tray as a cooldown.',
    ],
    wrong: [
      'Bro. This is a salad. You gave me a salad, bro.',
      'Wrong. I can tell by the macros.',
      'Where is the protein? Did the protein skip leg day?',
      'This plate is not swole enough.',
    ],
    expired: [
      'I lost three gains waiting. Three whole gains.',
      'Gym closes at nine. I am going. Gains wait for nobody.',
      'I could have done ninety reps in that time. I did ninety reps.',
      'Catabolic. I am wasting away. Goodbye, bro.',
    ],
    raw: [
      'Raw is fine. I eat raw. Throw more.',
      'Free protein. Free protein? That was a vegetable. Betrayal.',
      'I caught that with my abs.',
      'Thank you for the protein shot. Again.',
    ],
    hit: [
      'That was nothing. My abs absorbed it. Abs are a sponge.',
      'Bro. Not the tank top.',
      'Ow. Wait, no. Ow is weak. Whatever.',
      'You hit a capybara. Capybaras are everyone’s friend. Except now.',
    ],
    table: [
      'Nice. Box jumps. Respect. Get down though.',
      'Do a pull-up from the light, bro.',
      'That table cannot hold your aura, bro.',
      'Leg day on the furniture. Sigma.',
    ],
    empty: [
      'Empty bag. Zero protein. Zero carbs. Zero hope.',
      'You brought me cardio. I did not want cardio.',
      'The bag is skipping meal day.',
      'Bro. Where is the food, bro.',
    ],
    chat: [
      'Do not call me a big rat. I am a big friend.',
      'My tank top is pink because pink lifts heavier.',
      'I bench pressed the drive-through once. Do not tell Gregory.',
      'Everyone loves capybaras. Statistically. Look it up.',
    ],
  },
  'Douglas Tusk': {
    order: [
      'She took the kids. I got the tusks on weekends. Something for one.',
      'Table for one. My plant counts as half.',
      'Comfort food. Very comfort. Divorce sized.',
      'Whatever is in the box. I am used to things in boxes now.',
    ],
    thanks: [
      'Finally. Something we can split. Me and the plant.',
      'This is the nicest thing anyone has done since the custody hearing.',
      'I will show this to my framed photo.',
      'My plant says thank you. My plant is dying, but grateful.',
    ],
    wrong: [
      'Wrong. Like my whole decade.',
      'This is not mine. Nothing is mine anymore. Except this box.',
      'She would have gotten my order right. No she would not.',
      'I am filing this under things that went wrong. Big file.',
    ],
    expired: [
      'I am leaving. With my box. As usual.',
      'I have waited long enough. My plant has wilted twice.',
      'I am going to the pier to stare at the horizon.',
      'Goodbye. I was never good at goodbyes. I am bad at hellos also.',
    ],
    raw: [
      'Thrown at again. Story of my life. Chapter nine.',
      'That hit the plant. The plant did not deserve that.',
      'Raw, like my emotions. Like my tusks.',
      'My lawyer will hear about this. I cannot afford my lawyer.',
    ],
    hit: [
      'Ow. Right in the mustache.',
      'I have been through worse. I have been through Karen.',
      'That is it. I am adding you to the photo. Crossed out.',
      'Please. I am a walrus in transition.',
    ],
    table: [
      'Please get down. I am trying to have a breakdown.',
      'That is my table. It is the only thing I got in the settlement.',
      'Even the table has abandoned me.',
      'I used to stand on tables. Then I got married.',
    ],
    empty: [
      'An empty bag. Like my weekends without the tusks.',
      'Nothing inside. Relatable.',
      'You brought me the box experience. I have that.',
      'No food. Only echoes.',
    ],
    chat: [
      'This plant is my coworker now.',
      'I have one box, one plant, and one photo. Living my sigma era.',
      'Do you know any lawyers who accept clams?',
      'I am fine. Totally fine. Walrus fine.',
    ],
  },
  'Harold Hamster': {
    order: [
      'I can get you a studio in this napkin dispenser. Meanwhile, food.',
      'Something small. I am pocket sized, but my appetite is penthouse.',
      'Stuff it in my cheeks. Both cheeks. All of it.',
      'Do you deliver to a wheel? Ground floor, round floor.',
    ],
    thanks: [
      'That will be two months deposit. Kidding. Unless.',
      'Lovely meal. Great natural light. Great location.',
      'I am storing this in my cheeks for the winter.',
      'Five stars. Would rent this meal again.',
    ],
    wrong: [
      'This plate has structural issues.',
      'Not as advertised. I know misleading listings when I see them. I write them.',
      'This order is a fixer upper.',
      'Wrong unit. I wanted the one with the balcony.',
    ],
    expired: [
      'I have a viewing at two. This is a no-show.',
      'I am going back to my wheel. Do not follow.',
      'The lease on my patience has expired.',
      'Goodbye. Your vibe is not up to code.',
    ],
    raw: [
      'That is an unfurnished meal.',
      'You threw a whole ingredient at a hamster. Do you see my size.',
      'Raw. That is buyer beware.',
      'I will store it. I store everything. My cheeks are a storage unit.',
    ],
    hit: [
      'Ow. That knocked my cheeks loose.',
      'This is a hostile neighborhood.',
      'I am small and in tweed. Have mercy.',
      'That will lower my property value.',
    ],
    table: [
      'Great view up there. I can list it.',
      'That table is a two bedroom. Do not stand on my listing.',
      'Get down, I have clients coming.',
      'Is that table for sale? Asking for a wheel.',
    ],
    empty: [
      'An empty bag. A spacious, open plan bag.',
      'No food, but great square footage.',
      'I can rent this bag out. Still, where is dinner.',
      'This bag is vacant. Like Ohio.',
    ],
    chat: [
      'I can get you a studio in the napkin dispenser. Deposit required.',
      'My tweed jacket is load bearing.',
      'The fryer is a great investment property. Very warm.',
      'I run on a wheel for exercise and for rent.',
    ],
  },
  'Nancy Trash': {
    order: [
      'Have you eaten anything since midnight? Can I finish it?',
      'Something hot. Night shift. Sixty hours. Raccoon hours.',
      'I will have whatever the patient in the dumpster ordered.',
      'Food, stat. And a coffee in a hubcap.',
    ],
    thanks: [
      'Discharge me straight into the dumpster. I am healed.',
      'Vitals are stable. Snack is bussin.',
      'This is the best thing since bedpan bingo.',
      'Prescribing this to everyone. Twice daily, with trash.',
    ],
    wrong: [
      'Wrong prescription. I am calling the pharmacy. The pharmacy is a bin.',
      'Doctor, we are losing the order.',
      'This chart is wrong. This whole chart.',
      'Something is missing. Possibly a kidney.',
    ],
    expired: [
      'Code brown. I am leaving.',
      'My shift started six hours ago. In my sleep.',
      'Visiting hours are over. Goodbye.',
      'Flatline. Patience is flat. I am out.',
    ],
    raw: [
      'That needs a surgeon first.',
      'I am a nurse, not a fridge.',
      'Raw produce is a hospital hazard.',
      'Put that in a bin. Better, give it to me. For the bin.',
    ],
    hit: [
      'Ow. I need a nurse. I am the nurse. Great.',
      'That is going in the incident report. The bin report.',
      'Assault on night staff. Again. Tuesday.',
      'I have been hit by worse. Mostly gurneys.',
    ],
    table: [
      'Get off the table. It is not an operating table. Yet.',
      'Nobody climbs on tables on my ward.',
      'Is this a fall risk? This is a fall risk.',
      'Down. Now. Or I take your temperature.',
    ],
    empty: [
      'Empty. Like the coffee machine on my ward.',
      'You delivered a placebo.',
      'No food. I will check the medical waste.',
      'This bag needs resuscitation.',
    ],
    chat: [
      'I discharge everyone into the dumpster. It is policy. Mine.',
      'Night shift forever. I have not seen the sun since the Grimace era.',
      'I sleep standing up. Like a horse. Raccoon horse.',
      'Do you have any leftovers? Asking medically.',
    ],
  },
  'Howard Honk': {
    order: [
      'I found a loophole. Legally I am a dependent of the pond. Feed the pond.',
      'Write it off. Write the whole order off.',
      'Bread, please. The pond is claiming it.',
      'Something tax deductible. I honk at everything else.',
    ],
    thanks: [
      'Put it under business honks.',
      'Fully deductible. Honk.',
      'This balances the books and my belly.',
      'Excellent. I will file this under good vibes, line nine.',
    ],
    wrong: [
      'This does not add up. I checked. Twice. Honk.',
      'Error on line one: everything.',
      'I am auditing this plate.',
      'Wrong total. My calculator just honked.',
    ],
    expired: [
      'Fiscal year over. I am leaving.',
      'The pond is calling. It owes me money.',
      'I am billing you for this wait. Per honk.',
      'Goodbye. I am migrating. Out of spite.',
    ],
    raw: [
      'Raw goods are not deductible.',
      'You threw inventory at an accountant.',
      'Honk. That was a formal objection.',
      'I will claim that as a loss.',
    ],
    hit: [
      'HONK.',
      'That is assault on a professional goose.',
      'I will be appealing that with my wings.',
      'Ow. That was not in my budget.',
    ],
    table: [
      'That table is a depreciating asset. Get down.',
      'HONK. Get off.',
      'You are not a dependent of the table.',
      'Standing on the table is not a write-off.',
    ],
    empty: [
      'An empty bag. I can deduct that. Still. Honk.',
      'Zero balance delivery.',
      'You delivered a refund. Of nothing.',
      'Where is the food? The pond is waiting.',
    ],
    chat: [
      'I have a loophole for everything. Even for you.',
      'The pond and I file jointly.',
      'My calculator only has one button. It says honk.',
      'Do not look at me. I am auditing the breadcrumbs.',
    ],
  },
  'Ronald Roadcone': {
    order: [
      'I closed three lanes to be here. Make it worth it.',
      'One meal, single lane, merge left.',
      'Something orange. To match my hat.',
      'Lane closed for food. Detour through my mouth.',
    ],
    thanks: [
      'See you in six to eight fiscal years.',
      'Construction complete. Ahead of schedule. Never happened before.',
      'Lane reopened. My stomach is flowing.',
      'Great work. I will put up a sign.',
    ],
    wrong: [
      'Road closed. This order is closed.',
      'This is a pothole of a meal.',
      'Wrong exit. Recalculating.',
      'This plate needs a permit.',
    ],
    expired: [
      'Delays are expected. Not this much. I am out.',
      'I am closing this lane. Permanently.',
      'Detour. Goodbye.',
      'I have been waiting since the road was dirt.',
    ],
    raw: [
      'Road debris! Hazard!',
      'That is unfinished paving.',
      'Do not throw things at a traffic worker.',
      'I will put a cone on that. A tiny cone.',
    ],
    hit: [
      'Ow. Right on the cone.',
      'Hit and run. Hit and stand there.',
      'You hit a toad in a cone. Shame.',
      'That is reckless driving. With your hands.',
    ],
    table: [
      'Lane closed. Get off.',
      'No stopping on the table. Hazard lights.',
      'That is not a road, that is a table.',
      'Please merge down.',
    ],
    empty: [
      'Empty bag. Road to nowhere.',
      'No food. Lane closed for three years.',
      'You brought me an orange cone of nothing.',
      'Delivery detoured. Into the void.',
    ],
    chat: [
      'This cone is a hat. The hat is a lifestyle.',
      'I closed a lane at the dentist once.',
      'Roads are just long tables. I think about that a lot.',
      'Do not talk to me. I am supervising.',
    ],
  },
  'Sean Prawn': {
    order: [
      'I skipped leg day. That saves me four hours. I have ten legs. Forty hours.',
      'Protein shake, bun on the side. The bun is for my pecs.',
      'Something lean. I am cutting. I am cutting my own shell.',
      'Double protein. I am mogging the ocean.',
    ],
    thanks: [
      'My veins have veins. My veins are mewing.',
      'Shrimp gains. Massive shrimp gains.',
      'Bussin. That hit every one of my ten abs.',
      'I will flex at this receipt.',
    ],
    wrong: [
      'Bro. Where is the protein. Bro.',
      'This is not what my coach wrote. My coach is a sea cucumber.',
      'Wrong. My abs can tell.',
      'This plate has no gains.',
    ],
    expired: [
      'Pump fading. I am out.',
      'I lost a whole rep waiting. One rep. Unforgivable.',
      'I could have curled the counter by now.',
      'Goodbye. Ocean calls. Ocean gym.',
    ],
    raw: [
      'Raw. Good. More. Wait, a pickle? Betrayal.',
      'I caught it with my antenna.',
      'I eat raw. I eat everything. I am a prawn.',
      'Bro, that is not a protein. That is a sponge.',
    ],
    hit: [
      'That bounced off my abs. Physics.',
      'Ow. Not the shell. I just waxed it.',
      'You hit a prawn. That is shrimp abuse.',
      'Bro. Unnecessary. Aura minus ten.',
    ],
    table: [
      'Get down. Do incline push-ups instead.',
      'Nice box jump. Bad table.',
      'Is that table rated for gyatt? No.',
      'Get off, bro. I want to plank there.',
    ],
    empty: [
      'An empty bag. Zero macros.',
      'No food? I am going catabolic.',
      'You delivered air. Air is not protein.',
      'Bro. The bag skipped meal day.',
    ],
    chat: [
      'I never stop lifting. I am lifting right now. Look.',
      'Leg day is a myth. My legs agree.',
      'I am the strongest shrimp in Ohio. Not a high bar.',
      'I have abs on my abs. Abception.',
    ],
  },
  'Peter Crumb': {
    order: [
      'Bless me with the contents of your toaster tray.',
      'Crumbs, my child. Holy crumbs. Extra holy.',
      'Something blessed. Something with sesame.',
      'One loaf, broken. Like my vow of silence.',
    ],
    thanks: [
      'You may now poop on any car. You are blessed.',
      'Bless this bun and all who throw it.',
      'Amen. And coo. And amen.',
      'I absolve you of your mid cooking.',
    ],
    wrong: [
      'This is a sin. A small one. A sesame sin.',
      'Wrong order. Repent.',
      'The scripture did not mention this sandwich.',
      'I must pray about this plate.',
    ],
    expired: [
      'I am going back to the steeple. Coo.',
      'My flock is waiting. They are on a car.',
      'Even saints have limits.',
      'Goodbye. May your fries be cold.',
    ],
    raw: [
      'That is unleavened. Like your skills.',
      'Do not stone the clergy with groceries.',
      'Raw. Sacrilegious.',
      'I bless this cucumber. And I dodge it.',
    ],
    hit: [
      'Ow. Forgive them. No, actually.',
      'You struck a bishop. That is a bad omen. For you.',
      'Coo. Holy coo.',
      'My mitre fell off. It is a paper cup.',
    ],
    table: [
      'Get off the altar.',
      'This table is consecrated. By crumbs.',
      'Come down, child. Only pigeons perch.',
      'That is not a pulpit.',
    ],
    empty: [
      'An empty bag. Like a church on Monday.',
      'No crumbs? Not even crumbs?',
      'You have delivered a miracle. Of nothing.',
      'The bag is spiritually empty.',
    ],
    chat: [
      'I bless toaster trays and parking lot droppings. Busy week.',
      'God is a big pigeon. Think about it.',
      'My robe is from a napkin. A holy one.',
      'Coo. I am meditating. On bread.',
    ],
  },
  'Elliott Eel': {
    order: [
      'Table for one. Make it twelve feet long.',
      'Something long. Spaghetti. A rope. A noodle.',
      'I will have the chef’s finest. Served in a tube.',
      'One meal, please. Hold the electricity.',
    ],
    thanks: [
      'I left a tip in the socket.',
      'Shockingly good. Pun intended. I am an eel.',
      'Exquisite. My tuxedo approves.',
      'A meal worthy of my length.',
    ],
    wrong: [
      'This is short. I am not short. I am long.',
      'Wrong. Sending current through it.',
      'Unacceptable. My tie is shocked.',
      'I specifically requested a longer plate.',
    ],
    expired: [
      'I am slithering away. With dignity.',
      'I have waited the full length of myself.',
      'Adieu. I am going back to my pipe.',
      'Service: discontinued. Like my parents.',
    ],
    raw: [
      'That is unseasoned. Like you.',
      'Splash damage on the tuxedo.',
      'Do not pelt an eel. We discharge.',
      'Raw produce. In this economy?',
    ],
    hit: [
      'Zap. Sorry. Reflex.',
      'You have struck a gentleman. A long gentleman.',
      'My cummerbund is ruined.',
      'Ow. I conduct pain.',
    ],
    table: [
      'Please, the table is for my length.',
      'Get down, I need that table extended.',
      'You are standing on twelve feet of reservation.',
      'This is a formal establishment. Kind of.',
    ],
    empty: [
      'An empty bag. How short.',
      'Nothing inside. Not even a noodle.',
      'I ordered length. You delivered depth. Of nothing.',
      'Where is dinner? I am getting hangry. And charged.',
    ],
    chat: [
      'I wear a tuxedo because I am always formally wet.',
      'My last date was a power line. Very intense.',
      'Twelve feet of table. Not negotiable.',
      'Do not touch me. Seriously. Insurance.',
    ],
  },
  'Paul Paperjam': {
    order: [
      'I need cyan. I am printing a black square.',
      'Toner. Food. Toner food.',
      'Something flat. I can only digest A4.',
      'PC LOAD LUNCH. What does that mean? Food.',
    ],
    thanks: [
      'Paper jam in tray two. That means my butt.',
      'Printing complete. Mostly.',
      'Low ink, high joy.',
      'Beep. Thank you. Beep beep. Error.',
    ],
    wrong: [
      'Error. Error. Wrong order. Error.',
      'This page is upside down.',
      'Wrong format. I need landscape.',
      'I printed this order. It printed you.',
    ],
    expired: [
      'Shutting down. Do not unplug me. I am leaving on legs.',
      'Timeout error. Goodbye.',
      'Out of paper. Out of patience.',
      'I am going to jam somewhere else.',
    ],
    raw: [
      'That will not fit in my tray.',
      'You fed me a vegetable. I am jammed.',
      'Unsupported file type.',
      'Ink everywhere. Ink and pickle.',
    ],
    hit: [
      'Ow. Rebooting.',
      'That knocked my cartridge loose.',
      'You hit a printer. Everyone does. Everyone always does.',
      'Beep. Pain detected. Beep.',
    ],
    table: [
      'Get off, I need a flat surface to print.',
      'That table is a paper tray. Get down.',
      'Please do not stand on office equipment.',
      'Insufficient table. Please remove human.',
    ],
    empty: [
      'An empty bag. Like my cyan.',
      'Nothing inside. Blank page.',
      'You delivered a scan of nothing.',
      'Low food error.',
    ],
    chat: [
      'I only print black squares. It is my art.',
      'Cyan is a scam. Big Ink is watching.',
      'I have legs now. It is a long story. Printed on one page.',
      'Do not look at my tray. It is private.',
    ],
  },
  'Neil Moon': {
    order: [
      'Sorry about the tide in your bathroom. Give me food.',
      'Something round. I relate to round.',
      'I am full. No, I am hungry. It is a phase.',
      'Cheese. Obviously. I am made of it, allegedly.',
    ],
    thanks: [
      'I am going full tonight. Thanks to you.',
      'Lunar approval. Wolves are howling about this.',
      'Bussin. Like a crater.',
      'Tides adjusted in your favor.',
    ],
    wrong: [
      'Wrong. I will move your ocean as punishment.',
      'This order is a new moon. Empty.',
      'I am furious. With boots.',
      'Wrong. Even the werewolves are disappointed.',
    ],
    expired: [
      'I have a night shift. The whole night.',
      'I am waning. Goodbye.',
      'I waited so long the sun came up. Awkward.',
      'Leaving orbit.',
    ],
    raw: [
      'That hit my crater.',
      'Do not throw vegetables at celestial bodies.',
      'Raw. Like my feelings about the sun.',
      'You threw a pickle at the moon. Legend. Also rude.',
    ],
    hit: [
      'Ow. Gravity hates me now.',
      'That left a crater. Another one.',
      'Assaulting a satellite. Very sigma. Very illegal.',
      'My boots! I just bought these boots.',
    ],
    table: [
      'Get down. I need that table to eclipse.',
      'You are blocking my light.',
      'That table is in my orbit.',
      'Off the table. Moon rules.',
    ],
    empty: [
      'An empty bag. Like space.',
      'No food. Only vacuum.',
      'You brought me the dark side of a bag.',
      'Where is dinner? The tide is coming.',
    ],
    chat: [
      'I apologize for every tide. Mostly.',
      'The sun thinks it is better than me. It is not.',
      'I have boots. You noticed. Thank you.',
      'I am furious all the time. It is a phase. Monthly.',
    ],
  },
  'Iris Blink': {
    order: [
      'I saw what you did to that bun. Now feed me.',
      'Something I can look at. Then eat. Then look at again.',
      'I will have whatever you are hiding.',
      'One meal. I am watching you make it. Do not blink.',
    ],
    thanks: [
      'I will look the other way. Give me a running start.',
      'I have seen worse. Literally everything.',
      'Delicious. I cried a little. Eye stuff.',
      'Approved. I saw it all. All of it.',
    ],
    wrong: [
      'I saw that. I saw all of it.',
      'Wrong. I have twenty twenty vision.',
      'I am staring at this. Hard. Wrong.',
      'You cannot hide this from me. I am an eye.',
    ],
    expired: [
      'I have seen enough.',
      'I am closing. My lid.',
      'I waited so long I got dry eye.',
      'Goodbye. I will be watching.',
    ],
    raw: [
      'Do not throw things at my pupil!',
      'Ow. In the eye. I am the eye.',
      'That is a raw ingredient. I saw it coming.',
      'Pickle in the eye. Classic.',
    ],
    hit: [
      'Ow. Right in me.',
      'I need eye drops. Full body eye drops.',
      'You hit an eyeball. Do you know how hard that is to watch?',
      'My socks are fine. Everything else is bruised.',
    ],
    table: [
      'I see you on the table.',
      'Get down. I am watching.',
      'I saw you climb. I see everything.',
      'Table detected. Disappointment detected.',
    ],
    empty: [
      'I am looking into the bag. Nothing looks back.',
      'Empty. I checked twice. I am an eyeball.',
      'No food. I saw that coming.',
      'The bag stares into the abyss.',
    ],
    chat: [
      'I saw what you did to that bun. I will not blink about it.',
      'These tube socks are my only clothes.',
      'I can see your aura. It is mid.',
      'Do not look at me. I am looking at you.',
    ],
  },
  'Patrick Fine': {
    order: [
      'Your building has been stationary for over two hours. Also, food.',
      'One meal, with a ticket on the side.',
      'I will have the fine dining. Fine. Like me.',
      'Something quick. My meter is running.',
    ],
    thanks: [
      'Your fine doubled while you were reading me.',
      'Fine. Fine. Fine dining.',
      'I am waiving one percent of your fine. Out of joy.',
      'You are now only mostly in violation.',
    ],
    wrong: [
      'Wrong order. Ticket.',
      'That is a violation of my lunch.',
      'Wrong. I am writing you up.',
      'Error. Appeal denied.',
    ],
    expired: [
      'Your meter has expired. So has my patience.',
      'I am towing myself out.',
      'Time is up. Ticket. Goodbye.',
      'I waited two hours. That is a fine. For me. I am paying it.',
    ],
    raw: [
      'Throwing produce at a parking ticket. Fine.',
      'That is littering.',
      'Raw ingredient in a no throwing zone.',
      'I am fining that cucumber.',
    ],
    hit: [
      'Ow. That is assaulting a parking officer.',
      'You are being fined for that. Double.',
      'That is a moving violation.',
      'I am adding that to your record. Glitter pen.',
    ],
    table: [
      'You are parked on the table. That is a fine.',
      'Please move your vehicle. You.',
      'No standing zone. Get down.',
      'Table is a restricted area. Mew zone.',
    ],
    empty: [
      'The delivery guy has no meal. Citation.',
      'An empty bag is a violation.',
      'I am ticketing this delivery.',
      'No food. That is a fineable offence.',
    ],
    chat: [
      'I am a parking ticket that learned to run. Respect the grind.',
      'That is a nice booth. It is also expired.',
      'I could ticket you for that laugh.',
      'Do not park your fork there.',
    ],
  },
  'Betty Plank': {
    order: [
      'Save the toothpicks. I have a deck to finish.',
      'Cut it twice. I measured once.',
      'Wood fired, please. Emphasis on wood.',
    ],
    thanks: [
      'That should hold till winter.',
      'Finally, something up to code.',
      'Solid build. I chewed the tray for dessert.',
    ],
    wrong: [
      'Wrong blueprint.',
      'That goes upstairs.',
      'This plate is not level.',
    ],
    expired: [
      'I built a shed waiting.',
      'My permit expired.',
      'I built a dam out of my patience. It broke.',
    ],
    raw: [
      'Still needs finishing.',
      'That is building material.',
      'Unsanded. Rough.',
    ],
    hit: [
      'Hard hat paid for itself.',
      'Mind the timber!',
      'Ow. That knocked a tooth loose. I have spares.',
    ],
    table: [
      'That is not load bearing.',
      'Use a ladder.',
      'I built that table. Get off my child.',
    ],
    empty: [
      'You forgot the payload.',
      'I ordered more than packing material.',
      'Empty. Like a dam with no water.',
    ],
    chat: [
      'I did the woodwork here. With my face.',
      'Your booth has termites. Save me a few.',
      'I chew wood for a living. And for fun.',
    ],
  },
  'Phil Flipper': {
    order: [
      'My copilot thinks I can fly.',
      'Keep it under the seat in front of you.',
      'Fish or chicken. Fish. Always fish.',
    ],
    thanks: [
      'Cleared for takeoff.',
      'The cabin applauded.',
      'Smooth landing. Ten out of ten.',
    ],
    wrong: [
      'Wrong terminal.',
      'That belongs in business class.',
      'Wrong destination. I asked for Ohio.',
    ],
    expired: [
      'I missed my own flight.',
      'Boarding closed.',
      'Turbulence detected. Leaving.',
    ],
    raw: [
      'Deice this first.',
      'Still frozen at cruising altitude.',
      'Bird strike. With a pickle.',
    ],
    hit: [
      'Turbulence!',
      'Fasten your beak.',
      'Mayday. Mayday. Ow.',
    ],
    table: [
      'Get off the runway.',
      'Return to your seat.',
      'Seatbelt sign is on.',
    ],
    empty: [
      'Lost luggage again.',
      'Did you check the overhead bin?',
      'Empty bag. Like my flight log.',
    ],
    chat: [
      'I fly south by bus.',
      'My wings are mostly decorative.',
      'I am a captain. I have never flown. Sigma.',
    ],
  },
  'Shirley Shears': {
    order: [
      'I woke up like this last Tuesday.',
      'Keep it down. I am counting cousins.',
      'Something warm. Like wool. Not wool.',
    ],
    thanks: [
      'Worth getting up for.',
      'Right back to bed then.',
      'Baa. That was a compliment.',
    ],
    wrong: [
      'That is my sister’s breakfast.',
      'I dreamed of something else.',
      'Wrong. I am counting cousins again.',
    ],
    expired: [
      'Bedtime already.',
      'I slept through lunch again.',
      'I counted sheep. I counted myself. Goodbye.',
    ],
    raw: [
      'Needs another spin on hot.',
      'That still has roots.',
      'Grass is fine. That was not grass.',
    ],
    hit: [
      'My curlers!',
      'You woke the flock.',
      'Baa. Ouch. Baa.',
    ],
    table: [
      'Shoes off the linens.',
      'That is my good tablecloth.',
      'Get down, I knitted that.',
    ],
    empty: [
      'Just a pillowcase?',
      'Where is breakfast in bed?',
      'Empty. Like my wool after shearing.',
    ],
    chat: [
      'I knit this robe out of my uncle.',
      'These slippers think I am their mother.',
      'I have not been shorn since the Grimace shake.',
    ],
  },
  'Duke Barkley': {
    order: [
      'Open the packet for me. Gloves.',
      'My trainer said one more round.',
      'Protein. And a bowl. For water.',
    ],
    thanks: [
      'Winner by unanimous decision.',
      'Put the belt on the chef.',
      'Knockout meal. Bussin.',
    ],
    wrong: [
      'Wrong corner.',
      'I challenge that decision.',
      'Wrong. I will fight the grill.',
    ],
    expired: [
      'Throw in the towel.',
      'Dinner wins by forfeit.',
      'Bell rang. I am out.',
    ],
    raw: [
      'Give it another round.',
      'That is weigh-in food.',
      'Raw. Like my knuckles.',
    ],
    hit: [
      'Cheap shot!',
      'I saw two of you before that.',
      'Ow. Rematch. Now.',
    ],
    table: [
      'Get down before the bell.',
      'That ring is too small.',
      'Get off. I need to shadow box.',
    ],
    empty: [
      'Nobody in my corner?',
      'The bag made weight. Barely.',
      'Empty bag. I punch empty bags for a living.',
    ],
    chat: [
      'I lost my last fight to a vacuum.',
      'Scratch behind my ear. I cannot.',
      'I never take off the gloves. Even to sleep. Especially to sleep.',
    ],
  },
  'Terry Toast': {
    order: [
      'I smell burning. Probably me.',
      'No forks near my slots.',
      'Bread. Obviously. I have two empty slots.',
    ],
    thanks: [
      'That hit the spot. Both slots.',
      'I could pop.',
      'Golden brown. Like my aura.',
    ],
    wrong: [
      'You pushed the wrong lever.',
      'That is the defrost special.',
      'Wrong. My crumbs are upset.',
    ],
    expired: [
      'I am unplugging myself.',
      'My toast went cold.',
      'I popped. Goodbye.',
    ],
    raw: [
      'I can do better on setting one.',
      'Put it back in.',
      'That needs two more minutes. And a bath.',
    ],
    hit: [
      'You shook my crumbs loose.',
      'There goes the warranty.',
      'Ow. That bent my lever.',
    ],
    table: [
      'Watch my cord.',
      'Do not step on the crumbs.',
      'Get off. I need that counter.',
    ],
    empty: [
      'Just crumbs again?',
      'Did it pop out on the way?',
      'Empty. Like my slots.',
    ],
    chat: [
      'I share an outlet with a dentist.',
      'I have been holding this slice since May.',
      'Do not bring me near water. Fatal skibidi.',
    ],
  },
  'Olive Hoot': {
    order: [
      'I renewed my lunch break twice.',
      'Please whisper the crunchy bits.',
      'Something quiet. A quiet sandwich.',
    ],
    thanks: [
      'I will recommend this to my book club.',
      'Worth the late fees.',
      'Hoot. Approved. Quietly.',
    ],
    wrong: [
      'Wrong volume.',
      'I reserved the other edition.',
      'Wrong. Shh. Wrong.',
    ],
    expired: [
      'Long overdue. Goodbye.',
      'Cancel my hold.',
      'Library closing. I am going.',
    ],
    raw: [
      'This is a rough draft.',
      'Try the cooking section.',
      'Unfinished manuscript.',
    ],
    hit: [
      'Shush!',
      'You bent my spine.',
      'Hoot. That hurt.',
    ],
    table: [
      'Feet off the reading desk.',
      'Use the step stool.',
      'No climbing in the stacks.',
    ],
    empty: [
      'Missing chapter one.',
      'You brought the cover only.',
      'An empty book. Like a bag.',
    ],
    chat: [
      'I can see who folds the corners.',
      'My neck turns all the way to fiction.',
      'I carry these books for aura.',
    ],
  },
  'Al Snooze': {
    order: [
      'You have nine minutes.',
      'I have been screaming since six.',
      'Quick. I go off in nine minutes.',
    ],
    thanks: [
      'Right on the dot.',
      'I will let you sleep tomorrow.',
      'Beep. Good. Beep.',
    ],
    wrong: [
      'Try setting it again.',
      'That is tomorrow’s lunch.',
      'Wrong. Snooze it.',
    ],
    expired: [
      'Time is up!',
      'I waited a whole revolution.',
      'Beep beep beep. Goodbye.',
    ],
    raw: [
      'Give it five more minutes.',
      'Did the timer even start?',
      'Undercooked. Overslept.',
    ],
    hit: [
      'Stop hitting snooze!',
      'You set me back an hour.',
      'Ow. Daylight savings.',
    ],
    table: [
      'Get down this second.',
      'Time out. Floor, please.',
      'Off the table. Nine minutes.',
    ],
    empty: [
      'Zero hours of cooking?',
      'You delivered a minute of silence.',
      'Empty. Like my sleep schedule.',
    ],
    chat: [
      'My hands never stop touching my face.',
      'I work mornings. Everyone hates me.',
      'I am always angry. Always on time. Sigma.',
    ],
  },
  'Lola Claw': {
    order: [
      'Table for one. Long story.',
      'Keep the butter away from my dress.',
      'Something romantic. For me. Just me.',
    ],
    thanks: [
      'I do.',
      'I would marry this instead.',
      'Better than the groom.',
    ],
    wrong: [
      'I object.',
      'That was for the groom.',
      'Wrong. Like my wedding.',
    ],
    expired: [
      'Stood up twice today.',
      'Keep the deposit.',
      'Left at the altar. And the counter.',
    ],
    raw: [
      'Cold feet are bad enough.',
      'That needs a warmer reception.',
      'Do not throw rice. Or that.',
    ],
    hit: [
      'Mind the veil!',
      'My pearls!',
      'Ow. Not the dress.',
    ],
    table: [
      'Save it for the reception.',
      'Get down. You are in the photos.',
      'That is the cake table.',
    ],
    empty: [
      'Even the bag is single.',
      'Did dinner leave me too?',
      'Empty. Like my plus one seat.',
    ],
    chat: [
      'The ring went straight through my claw.',
      'I caught my own bouquet.',
      'I am a lobster bride. Delulu is the solulu.',
    ],
  },
  'Gary Grease': {
    order: [
      'Your check-engine light is on. And so is your fryer. Feed me.',
      'Top me off with something loud and vaguely combustible.',
      'I got ten minutes before my lift drops a sedan. Make it bussin.',
    ],
    thanks: [
      'Runs smooth. Mostly. Purring like a stolen lawnmower.',
      'Now that is high-octane slop. Plus five hundred horsepower.',
      'I will grease the wheels on your Yelp review.',
    ],
    wrong: [
      'This is missing parts. Like my customer’s transmission.',
      'Wrong spec. You handed me metric when I ordered imperial chaos.',
      'Pop the hood on this meal and try again.',
    ],
    expired: [
      'My oil went cold waiting on you. I am peeling out.',
      'Too slow. Your service belt is slipping.',
      'I could have rebuilt a carburetor by now. Goodbye.',
    ],
    raw: [
      'That is raw hardware. Put some torque and heat on it first.',
      'Do not chuck loose parts at a mechanic. I charge shop rate.',
      'Uncooked. Zero PSI. Try the grill.',
    ],
    hit: [
      'Ow! Watch the wrench! That is a safety violation!',
      'Throw another prop and I am loosening your lug nuts.',
      'Hey! Do not make me spray this whole dining room.',
    ],
    table: [
      'Get off the table. You are voiding the warranty.',
      'That booth is not a hydraulic lift. Step down.',
      'I diagnose that posture as deeply mid. Get off.',
    ],
    empty: [
      'Empty bag. Like my boss’s promise of dental.',
      'You towed an empty sack to my porch. Unbelievable.',
      'Running on fumes here. Where is the food?',
    ],
    chat: [
      'Smell that? Motor oil, pine air freshener, and pure aura.',
      'Do not ask why I have three spare screws left over.',
      'If it rattles, turn up the jukebox. That is certified advice.',
    ],
  },
  'Donna Mop': {
    order: [
      'Eight arms and somehow I still carry this whole shift. Feed me.',
      'Give me something that does not require a wet-floor sign after.',
      'I have been mopping since Tuesday. Just throw calories at me.',
    ],
    thanks: [
      'One less spill on my conscience. Thank you.',
      'Clean handoff. Eight tentacles up. Pure sigma.',
      'Finally, a mess I get to eat instead of scrub.',
    ],
    wrong: [
      'This is not my order. Do not add to my workload.',
      'Missing pieces. Just like the supply closet.',
      'I am too tired in all eight elbows for this mistake.',
    ],
    expired: [
      'My break ended four tentacles ago. I am out.',
      'I could have waxed three hallways by now. Unbelievable.',
      'Clocking back out. Leave my complaints in the bucket.',
    ],
    raw: [
      'You threw raw groceries at the janitor. Bold and tragic.',
      'I am holding a mop, not a frying pan. Cook it.',
      'Great, now I have to sweep myself off the floor.',
    ],
    hit: [
      'Ow! Do you know how many bruises eight arms can collect?',
      'That is coming straight out of your hallway privileges.',
      'Hit me again and I am taking away your wet-floor cones.',
    ],
    table: [
      'I literally just wiped that table. Get your shoes off it.',
      'Do not make me mop the ceiling too. Get down.',
      'Footprints on my clean booth. Minus ten thousand aura.',
    ],
    empty: [
      'An empty bag. Even my mop bucket has more substance.',
      'You brought me nothing. Just like management.',
      'I dragged all eight arms to the door for air?',
    ],
    chat: [
      'Four arms for mopping, four arms for silent judgment.',
      'Your checker floor has seen unspeakable things. I know.',
      'Do not spill that soda. I have eyes in the back of my bucket.',
    ],
  },
  'Burt Bulb': {
    order: [
      'I just had an idea! It hurts! Feed me right now!',
      'Sixty watts of pure hunger! Lock in and cook!',
      'My filament is vibrating! Give me lunch before I blow a fuse!',
    ],
    thanks: [
      'BRILLIANT! Literally sixty watts of lunch!',
      'OH YES! MAXIMUM LUMENS! PEAK RIZZ!',
      'My glass is glowing! Five stars! Blinding stars!',
    ],
    wrong: [
      'DIM! VERY DIM! THIS ORDER IS MISSING WATTS!',
      'Wrong! My filament just flickered in pure rage!',
      'Not bright enough! Go back to the grill and illuminate yourself!',
    ],
    expired: [
      'I AM BURNING OUT! GOODBYE FOREVER!',
      'Wait too long and the lights go out! Minus a million lumens!',
      'My circuit breaker just tripped! I am storming out!',
    ],
    raw: [
      'RAW?! I CANNOT COOK IT WITH MY OWN HEAT! WELL, MAYBE!',
      'Stop pelting fragile glass with raw groceries!',
      'Do not throw that at a live bulb! You want a short circuit?!',
    ],
    hit: [
      'CAREFUL! I AM LITERALLY MADE OF THIN GLASS!',
      'OW! MY FILAMENT! DO YOU KNOW WHAT REPLACEMENT BULBS COST?!',
      'STOP THROWING THINGS! I WILL BLIND THIS WHOLE BOOTH!',
    ],
    table: [
      'GET DOWN! YOU ARE BLOCKING MY OVERHEAD LIGHTING!',
      'Get off the table before I strobe at you!',
      'Not a bright idea! Literally! Step down!',
    ],
    empty: [
      'EMPTY BAG! TOTAL BLACKOUT! ZERO WATTS!',
      'You brought darkness to my doorstep! Where is dinner?!',
      'Nobody home in that paper sack! Try again!',
    ],
    chat: [
      'I wear cargo shorts because my ideas need extra pockets!',
      'Do not look straight at me! I am mewing at full brightness!',
      'I never sleep! Somebody lost my wall switch in 2014!',
    ],
  },
  'Wanda Wick': {
    order: [
      'Quickly, please. I am literally melting over here.',
      'Something cozy, chaotic, and deeply scented. Like lavender and gravel.',
      'My flame is tiny today. Please fuel my peaceful little vibe.',
    ],
    thanks: [
      'Warm. Soothing. Slightly waxy. Thank you.',
      'Lovely aura. Smells like vanilla and poor decisions.',
      'My wick is thriving. Five glowing stars.',
    ],
    wrong: [
      'This does not match my chakra or my receipt.',
      'Something is missing. My wax is pooling in disappointment.',
      'Very harsh energy on this plate. Try again, gently.',
    ],
    expired: [
      'I have melted two inches waiting for you. Goodbye.',
      'My flame is extinguished. Spiritually and literally.',
      'Too slow. I am going home to sit in a draft.',
    ],
    raw: [
      'That is raw. Do not make me melt it on my own head.',
      'Please stop throwing uncooked items near an open flame.',
      'Uncooked produce is terrible for my aromatherapy.',
    ],
    hit: [
      'Ow! You splashed hot wax on my shawl!',
      'Mind the glass jar! I am fragile and passive-aggressive!',
      'You almost blew me out! Minus five hundred vibes!',
    ],
    table: [
      'Please get off the table. You are creating a draft.',
      'Step down before you knock over my centerpiece energy.',
      'Standing on furniture is deeply unscented behavior.',
    ],
    empty: [
      'An empty bag. My flame weeps quietly.',
      'You brought me pure nothingness. Very minimalist. Still wrong.',
      'Where is the food? Did it evaporate like my patience?',
    ],
    chat: [
      'My scent today is toasted bun and existential dread.',
      'Do not blow on my head. That is deeply personal.',
      'I am burning at both ends, mostly the top end.',
    ],
  },
  'Trevor Trolley': {
    order: [
      'Exact fare only. Next stop, my stomach.',
      'Keep the line moving, pal. I am three minutes behind schedule.',
      'Give me a meal I can eat one-handed while dodging potholes.',
    ],
    thanks: [
      'All aboard. Next stop, indigestion.',
      'Right on schedule. That earns a free transfer.',
      'Solid service. Better than the crosstown express.',
    ],
    wrong: [
      'Wrong route. Check the ticket and loop back around.',
      'Missing a stop on this plate. Try again.',
      'I cannot punch this transfer. Half my order missed the bus.',
    ],
    expired: [
      'Doors closing. I am pulling out without lunch.',
      'Way behind schedule. Next bus is in forty minutes.',
      'Schedule ruined. Dispatch is gonna hear about this.',
    ],
    raw: [
      'No raw food on the transit line. Cook it first.',
      'Do not lob uncooked groceries at the driver. Stand behind the yellow line.',
      'That belongs on a grill, not hitting my antlers.',
    ],
    hit: [
      'Hey! Watch the antlers! Those barely clear the doorway!',
      'Do not distract the driver! That is a federal transit offense!',
      'Ow! Keep your items inside the vehicle at all times!',
    ],
    table: [
      'Please remain seated while the booth is in motion. Get down.',
      'No standing on the furniture. Yellow line rules apply here too.',
      'Step off the table or I am skipping your stop.',
    ],
    empty: [
      'Empty bag. End of the line for your tip.',
      'You ran an empty route to my house. Unbelievable.',
      'No meal aboard this sack. Turn around.',
    ],
    chat: [
      'Pull the cord if you want fries. Just kidding, there is no cord.',
      'My antlers hit every awning in town. Worth it for the hat.',
      'Route twelve does not go to Ohio. Stop asking.',
    ],
  },
  'Tanya Tuba': {
    order: [
      'Make it loud! I march on an empty brass section!',
      'One, two, three, four, feed me right now! Fortissimo!',
      'Give me something heavy enough to balance this tuba!',
    ],
    thanks: [
      'Fortissimo! Best lunch in the whole parade!',
      'Standing ovation! Bwaaaamp! Plus ten thousand aura!',
      'That hits every low note! Pure brass perfection!',
    ],
    wrong: [
      'Flat! Completely out of tune! Check the sheet music!',
      'Missing notes on this order! Take it from the top!',
      'That meal is off-beat and mid! Rehearse it again!',
    ],
    expired: [
      'The parade left without me! Unacceptable tempo!',
      'Way too slow! You are dragging the whole band down!',
      'I am marching out! Left, right, never coming back!',
    ],
    raw: [
      'Do not toss raw food into my tuba bell! It ruins the acoustics!',
      'Uncooked! That sounds like a squeaky clarinet! Grill it!',
      'Hey! If that lands in my valves I am playing a solo in your face!',
    ],
    hit: [
      'CLANG! You just dented my brass! That is a felony in band camp!',
      'Ow! Watch the shako feather! I steamed that plume!',
      'Hit me again and I am honking the brown note at point blank!',
    ],
    table: [
      'Get off the podium! I am the drum major of this dining room!',
      'Step down from the table! You are out of formation!',
      'No freestyle marching on the booths! Get down!',
    ],
    empty: [
      'An empty bag! Sad tuba noise! Womp womp!',
      'You marched all the way here with zero crescendo!',
      'Nothing inside! That is a rest measure I did not order!',
    ],
    chat: [
      'I wear the full uniform to sleep. Discipline is sigma.',
      'Do not drop a pickle in my tuba. It came out during homecoming.',
      'Everything tastes better at one hundred twenty beats per minute.',
    ],
  },
  'Milo Microwave': {
    order: [
      'Cold on the outside, lava in the middle. Just like me. Order up.',
      'Thirty seconds on high. No metal. Actually, maybe metal.',
      'Hurry up before my turntable starts spinning backwards.',
    ],
    thanks: [
      'Beep. Beep. Beep. Acceptable.',
      'Piping hot. My door light approves. Bussin.',
      'Done in record time. Zero cold spots. Pure sigma.',
    ],
    wrong: [
      'Error code. Wrong ingredients. Reset my timer.',
      'This is still frozen in the middle. Missing items.',
      'Beep beep beep. That means you messed up my plate.',
    ],
    expired: [
      'Timer hit zero ten minutes ago! I am unplugging myself!',
      'Beep! Beep! Beep! Leaving angry! Still beeping!',
      'Even defrost mode is faster than this kitchen. Goodbye.',
    ],
    raw: [
      'Do I look like a grill? Wait. Do not answer that. Cook it yourself.',
      'Stop throwing raw groceries at my glass door!',
      'If you toss a foil wrapper at me we both explode.',
    ],
    hit: [
      'Ow! You cracked my keypad! Now I only cook popcorn!',
      'Hey! Do not slam my door! Minus two thousand aura!',
      'Throw one more prop and I am beeping every thirty seconds forever!',
    ],
    table: [
      'Get off the counter! I mean the table! Same difference!',
      'Step down before I radiate your sneakers.',
      'That booth is not microwave safe. Get off.',
    ],
    empty: [
      'Empty bag. Like forgetting to put the bowl inside before pressing start.',
      'You delivered pure radiation and zero dinner.',
      'Beep. Empty. Beep. Disappointed.',
    ],
    chat: [
      'Always stop me at one second left. Never let the beep win.',
      'My dress shoes stay shiny because I never leave the break room.',
      'I rotate clockwise for business and counterclockwise for drama.',
    ],
  },
  'Cora Coral': {
    order: [
      'I foresaw this lunch. I did not foresee the smell. Serve me.',
      'My crystal ball whispers of slop. Make it destiny.',
      'One eye on the menu, one eye on your aura. Hurry, mortal.',
    ],
    thanks: [
      'The spirits say five stars. One spirit says four. He is a hater.',
      'As foretold in the fryer grease. Truly bussin.',
      'Your palm lines say big tips and questionable hygiene. Thank you.',
    ],
    wrong: [
      'A dark omen. Namely, you forgot half my order.',
      'The crystal ball turned beige in disgust. Try again.',
      'Not what the stars aligned. Realign the grill.',
    ],
    expired: [
      'I foresee myself leaving immediately. Prophecy fulfilled.',
      'Mercury is in retrograde and your kitchen is in shambles.',
      'My visions aged out waiting for you. Farewell.',
    ],
    raw: [
      'Raw offerings anger the ancestors. Cook it first.',
      'My crystal ball did not warn me about flying uncooked produce.',
      'Do not pelt a mystic with loose groceries. That is cursed.',
    ],
    hit: [
      'Ow! I totally foresaw that! I just chose not to duck!',
      'Careful with the crystal ball! That is seven years of mid aura!',
      'My left eye saw that coming and my right eye is furious!',
    ],
    table: [
      'Descend from the table, mortal. You disturb the ley lines.',
      'I foresee a slip-and-fall if you stay up there.',
      'Standing on booths attracts bad omens and Gregory Bacon.',
    ],
    empty: [
      'I peer into the bag and see only the void. Unacceptable.',
      'The spirits promised dinner, not an empty paper sack.',
      'Zero food detected in this timeline. Go fetch it.',
    ],
    chat: [
      'I blend into the booth wallpaper whenever Beverly Talon walks in.',
      'One eye watches my meal, the other watches you not wash your hands.',
      'Your future holds many buns. Some of them airborne.',
    ],
  },
};

const last = new Map<string, string>();

export function phrase(name: string, mood: Mood): string {
  const pool = phrases[name]?.[mood] ?? generic[mood];
  const key = `${name}|${mood}`;
  const previous = last.get(key);
  const choices = pool.length > 1 ? pool.filter((line) => line !== previous) : pool;
  const pick = choices[Math.floor(Math.random() * choices.length)];
  last.set(key, pick);
  return pick;
}
