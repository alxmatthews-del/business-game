/* "Mark like an examiner": sample answers, all written for this game, to the game's own questions.
   SAMPLE[question] = [[mark, paragraphs], …].  The mark was decided by hand, line by line. tests/mark.js works it out a second way.
   Each line is  kind|words|why.   p point   h the other side   s linked step   d decision   x what it depends on   0 gets nothing (why: the reason)
   ^joining words^   ~fact from the case study~ */
window.G.SAMPLE = {
  /* ---------------- Discuss, 6 marks ---------------- */
  'y-d1': [
    [1, [['p|A small shop could get more customers if it has more choice.', '0|This is a big benefit for the shop.|“A big benefit” doesn’t say what happens next.', '0|More choice is always better than less choice.|This only repeats the question in other words.']]],
    [3, [['p|More choice means that more people will find what they want.', 's|^As a result^, they buy from the shop and don’t go to a bigger one.', 's|^Therefore^, its revenue goes up.'], ['p|It could also make the shop look more interesting.', '0|This would be really good for the owner.|It doesn’t say **why** it’s good, so the point stops here.']]]
  ],
  'y-d10': [
    [2, [['p|A business could close because it doesn’t have enough profit.', '0|If it makes a loss, it can’t carry on.|The question says it **is** making a profit. So this doesn’t answer it.'], ['p|It could also run out of cash.', 's|^Therefore^, it can’t pay its bills.']]],
    [4, [['p|The business may sell to customers on credit.', 's|^As a result^, it counts the sale now, but the cash comes in later.', 's|^Therefore^, it may not have the cash to pay its workers this month.'], ['p|It might have spent its cash on a new machine.', 's|^This leads to^ a low bank balance, even though sales are good.', 's|^Consequently^, it can’t pay its suppliers on time.', '0|That’s why cash is important for every business.|True, but it could go in any answer. It isn’t a step.']]]
  ],
  'y-d8': [
    [2, [['p|The shoe shop could sell to people all over the country.', 's|^As a result^, more people can buy its shoes.', '0|Selling online is very popular now.|This is about all shops. It doesn’t say what happens to **this** one.']]],
    [5, [['p|The shop could sell shoes at any time, even at night.', 's|^This is because^ a website never closes.', 's|^As a result^, people who work in the day can still buy from it.', 's|^Therefore^, its sales go up.'], ['p|However, more shoes will be sent back.', 's|^This is because^ people can’t try them on first.', 's|^As a result^, the shop has to pay for the return.']]]
  ],
  /* ---------------- Analyse, 6 marks ---------------- */
  'k1-a': [
    [2, [['p|A sole trader keeps all of the profit.', 's|^This is because^ there are no partners.'], ['p|A sole trader also has to work long hours.', '0|This is very hard work.|True, but what does it **lead to**?', '0|Being a sole trader has good and bad points.|It doesn’t add anything. You’ve already shown one of each.']]],
    [4, [['p|Zoe keeps all the profit from Pedal Patch.', 's|^As a result^, she keeps about ~£25 from each repair~.', 's|^Therefore^, she can save for the winter.'], ['p|However, there’s nobody to help her.', 's|^As a result^, she ~turns customers away~ in spring.', 's|^Consequently^, she loses money that she could have earned.']]]
  ],
  'k4-a': [
    [3, [['p|The rules help customers to trust her.', 's|^This is because^ everything looks the same.', 's|^As a result^, more people will use her.'], ['p|However, she can’t do what she wants.', 's|^Therefore^, she can’t try out her own ideas.', 's|^As a result^, she may get bored with the business.']]],
    [5, [['p|The rules help customers to trust Aisha.', 's|^This is because^ every cleaner wears the same ~yellow uniform~.', 's|^As a result^, people in ~Derby~ already know the name Gleam Team.', 's|^Therefore^, she made ~£21,000 of profit~ in her first year.'], ['p|However, she ~can’t choose her own prices~.', 's|^As a result^, she can’t cut them to beat a local rival.', 's|^Consequently^, she could lose customers.']]]
  ],
  'k8-a': [
    [1, [['p|Crateful will lose customers.', '0|It has lost customers this year because families have less to spend.|This copies the case study. It doesn’t say what it **leads to**.', '0|This is bad for Crateful.|“Bad” is too vague. Bad for what? Sales? Costs?']]],
    [4, [['p|Some families will stop buying the box.', 's|^This is because^ it costs ~£18~, but a supermarket only charges about ~£13~.', 's|^As a result^, its revenue goes down.'], ['p|Crateful may have to change what it sells.', 's|^Therefore^, it could start a smaller box at a lower price.', 's|^As a result^, some people might come back.']]]
  ],
  /* ---------------- Justify, 9 marks ---------------- */
  'k1-j': [
    [1, [['p|Zoe should choose Option 1, a second mechanic.', '0|This is the best option because it will help her business.|“Help her business” is too vague. **How** does it help?'], ['0|Option 2 is also good, because lots of people buy things online.|You should choose **one** option. This is about the other one.'], ['0|So both options would be good for Zoe.|This isn’t a decision. Pick one.']]],
    [4, [['p|Zoe should choose Option 1, a second mechanic.', 's|^This is because^ she ~turns customers away~ in spring.', 's|^As a result^, two people could mend more than ~60 bikes~ a month.', 's|^Therefore^, she earns more, as she charges ~£35~ for each one.'], ['0|Option 2 is selling bike lights and locks on her website.|This only copies the option. It isn’t a drawback of Option 1.'], ['d|Overall, Option 1 is the best choice.', '0|She could mend more bikes and earn more money.|You said this in paragraph 1. The ending needs a **new** reason.']]],
    [6, [['p|Zoe should choose Option 1, a second mechanic.', 's|^This is because^ she ~turns customers away~ in spring.', 's|^As a result^, two people could mend more bikes.', 's|^Therefore^, she earns another ~£35~ each time.'], ['h|However, a mechanic would cost ~£1,400 a month~.', 's|^As a result^, she has to pay this in winter too, when there are only ~15 repairs~.'], ['d|Overall, I still think Option 1 is best.', '0|She could mend more bikes in spring.|You said this in paragraph 1. The ending needs a **new** reason.']]]
  ],
  'k2-j': [
    [3, [['p|Splash Lane should choose Option 1 and cut its price.', 's|^This is because^ people like low prices.', 's|^As a result^, more children will come.'], ['h|However, it would make less money from each child.', 's|^Therefore^, its profit might go down.'], ['d|Overall, Option 1 is the best choice.', '0|It’s a good idea and it will work.|This doesn’t give a reason. Say **why** it will work.']]],
    [7, [['p|Splash Lane should choose Option 1 and cut its price.', 's|^This is because^ ~20 parents~ said that price matters most.', 's|^As a result^, they won’t leave for the gym, which also charges ~£8~.', 's|^Therefore^, its classes stay full.'], ['h|However, it would get ~£3~ less for every lesson.', 's|^As a result^, a class of ~five children~ brings in £15 less.', 's|^Consequently^, it’s harder to pay ~the hotel~ for the pool.'], ['d|Overall, Option 1 is the better choice.', '0|It will stop parents from going to the gym.|You already said this in paragraph 1. Give a **new** reason.']]]
  ],
  'k6-j': [
    [2, [['p|Zingo should pay the famous runner.', 's|^As a result^, more people will see the drink.', 's|^Therefore^, more people will buy it.'], ['0|Two new flavours would cost money to make.|This is about the option you **didn’t** choose. Say what’s bad about the runner.'], ['d|In conclusion, the runner is better.', '0|Famous people are good for adverts.|This could be about any business. What about **Zingo**?']]],
    [5, [['p|Zingo should choose Option 1, two new flavours.', 's|^This is because^ ~new healthy drinks~ are taking its customers.', 's|^As a result^, its customers, ~aged 16 to 30~, have something new to try.'], ['h|However, two new flavours could use up the ~£60,000~.', 's|^Therefore^, there may be no money left to tell people about them.'], ['d|Overall, Option 1 is best for Zingo.', '0|New flavours will bring people back.|This repeats paragraph 1. The ending needs a **new** reason.'] ]]
  ],
  'k7-j': [
    [3, [['p|Tilefire should buy the robots.', 's|^This is because^ robots work quickly.', 's|^As a result^, it can make more tiles.'], ['h|However, robots are expensive.', 's|^Therefore^, it might have to borrow money.'], ['d|Overall, Option 1 is best.', '0|Technology is the future for every business.|This could go in any answer. What about **Tilefire**?']]],
    [8, [['p|Tilefire should buy the robots.', 's|^This is because^ HomeBarn wants ~50,000 white tiles~ every month.', 's|^As a result^, a machine that makes one kind of tile all day is perfect.', 's|^Therefore^, it can make more than the ~45,000~ it makes now.'], ['h|However, they cost ~£300,000~.', 's|^As a result^, Tilefire may need a big loan.', 's|^This leads to^ interest, which adds to its costs every month.'], ['d|Overall, the robots are the better choice.', 's|^This is because^ they don’t stop for ~two hours~ to change colour, so no time is wasted.']]]
  ],
  /* ---------------- Evaluate, 12 marks ---------------- */
  'k3-e': [
    [3, [['p|Putting up the price means more money for Moonreel.', 's|^As a result^, it will make more profit.'], ['h|However, some people might not want to pay more.', 's|^Therefore^, fewer people will come.'], ['0|So there are good and bad points to putting up the price.|This isn’t a decision. Say which side wins, and why.']]],
    [7, [['p|A higher price means more money from each person.', 's|^This is because^ its costs stay the same if ~20 people come, or 200~.', 's|^As a result^, the extra money is all profit.', 's|^Therefore^, it covers the ~£600~ for the evening sooner.'], ['h|However, fewer people may come if it costs more than ~£12~.', 's|^As a result^, Moonreel could sell fewer tickets.', 's|^Consequently^, it might not be able to pay for the screen, which it rents ~a month before~.'], ['d|Overall, I think it should put the price up.', '0|This is because it will get more money from each person.|You said this in paragraph 1. A new reason would get a mark.']]]
  ],
  'k6-e': [
    [4, [['p|If Zingo cuts its price, more people will buy it.', 's|^This is because^ people like cheap drinks.', 's|^As a result^, its sales will go up.', 's|^Therefore^, it gets more revenue.'], ['h|However, it will get less money for each bottle.', 's|^As a result^, its profit might go down.'], ['d|Overall, it should cut its price.', '0|It’s the best way to increase sales.|This repeats the question. Give a reason.']]],
    [9, [['p|A lower price could bring people back to Zingo.', 's|^This is because^ it costs ~£2.20~, but rivals cost about ~£1.50~.', 's|^As a result^, people can buy it more often.', 's|^Therefore^, sales could go back up from ~210,000~ bottles.'], ['h|However, a low price could harm its image.', 's|^This is because^ it’s made with ~real fruit~, so people expect to pay more.', 's|^As a result^, they may think that it’s now a cheap drink.'], ['d|Overall, cutting the price isn’t the best way.', 's|^This is because^ sales fell when ~new healthy drinks~ came out, not when the price changed.']]]
  ],
  'k8-e': [
    [2, [['p|Being ethical is good for Crateful.', '0|It means that it does the right thing.|This says what “ethical” means. It doesn’t say how it helps Crateful to compete.', 's|^Therefore^, people will like it.'], ['h|However, it costs more money.', '0|This is a problem for the business.|**What** problem? Say what happens next.'], ['0|In conclusion, being ethical is very important.|This doesn’t answer the question. Is it the **best way to compete**?']]],
    [10, [['p|Being ethical makes Crateful different from supermarkets.', 's|^This is because^ it pays its farmers ~15% more~.', 's|^As a result^, people who care about farmers choose it.', 's|^Therefore^, they’ll pay ~£18~ for a box.'], ['h|However, a supermarket sells the same food for about ~£13~.', 's|^As a result^, families with ~less to spend~ will leave.', 's|^Consequently^, it now has only ~1,840~ customers.'], ['d|Overall, being ethical isn’t enough to beat supermarkets.', 's|^This is because^ people also want quick answers, and some ~waited a week for a reply~.', 's|^Therefore^, it should fix its ~app~ before anything else.']]]
  ]
};
