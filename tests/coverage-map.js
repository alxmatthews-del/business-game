/* Every syllabus item, and exactly where the game teaches it and tests it.
   ['what', [steps that teach it], [questions that test it]]
   A step is written round/step, such as 1.3.2a/learn3. A question is the name of a skill, such as costs-sort.
   Run node tests/coverage.js: it checks every place really exists, then writes COVERAGE.md. */
const topic = f => { try { return require('./coverage/' + f); } catch (e) { if (e.code !== 'MODULE_NOT_FOUND') throw e; return null; } };
const NONE = (id, name, rounds) => ({ id, name, rounds: rounds.map(([r, items]) => [r, items.split(' | ').map(t => [t, [], []])]) });
module.exports = [
  topic('1.1') || NONE('1.1', 'The idea', [
    ['1.1.1 Dynamic nature of business', 'Why new ideas appear: new technology | Why new ideas appear: what people want changes | Why new ideas appear: products go out of date | Original ideas | Adapting ideas that already exist'],
    ['1.1.2 Risk and reward', 'Risk: business failure | Risk: losing money | Risk: lack of security | Reward: success | Reward: profit | Reward: independence'],
    ['1.1.3 The role of business enterprise', 'Making goods and services | Meeting customer needs | Adding value: what it means | Adding value: convenience | Adding value: branding | Adding value: quality | Adding value: design | Adding value: unique selling points | What entrepreneurs do: organise resources | What entrepreneurs do: make decisions | What entrepreneurs do: take risks']]),
  topic('1.2') || NONE('1.2', 'Finding customers', [
    ['1.2.1 Customer needs', 'Needs: price | Needs: quality | Needs: choice | Needs: convenience | Why meeting needs matters: sales and survival'],
    ['1.2.2 Market research', 'What research is for | Primary: survey | Primary: questionnaire | Primary: focus group | Primary: observation | Secondary: internet | Secondary: market reports | Secondary: government reports | Qualitative data | Quantitative data | Using social media for research | Reliable data'],
    ['1.2.3 Market segmentation', 'By location | By demographics | By lifestyle | By income | By age | Market maps | Finding a gap | Seeing the competition'],
    ['1.2.4 The competitive environment', 'Strengths and weaknesses: price | Strengths and weaknesses: quality | Strengths and weaknesses: location | Strengths and weaknesses: product range | Strengths and weaknesses: customer service | How rivals change decisions']]),
  require('./coverage/1.3'),
  topic('1.4') || NONE('1.4', 'Opening properly', [
    ['1.4.1 Business ownership', 'Limited liability | Unlimited liability | Sole trader: good and bad | Partnership: good and bad | Private limited company: good and bad | Franchising: good and bad'],
    ['1.4.2 Business location', 'Near the market | Near labour | Near materials | Near competitors | The type of business | How the internet changes location'],
    ['1.4.3 The marketing mix', 'Price | Product | Promotion | Place | How the four work together | Changing customer needs | How technology changes the mix'],
    ['1.4.4 Business plans', 'Business idea | Aims and objectives | Target market | Forecast revenue, cost and profit | Cash-flow forecast | Sources of finance | Location | Marketing mix | Why plan: less risk | Why plan: getting finance']]),
  topic('1.5') || NONE('1.5', 'The outside world', [
    ['1.5.1 Stakeholders', 'Owners (shareholders) | Employees | Customers | Managers | Suppliers | Local community | Pressure groups | The government | How a business affects stakeholders | How stakeholders affect a business | Conflicts between stakeholders'],
    ['1.5.2 Technology and business', 'E-commerce | Social media | Digital communication | Payment systems | Effect on sales | Effect on costs | Effect on the marketing mix'],
    ['1.5.3 Legislation and business', 'Consumer law: quality | Consumer law: consumer rights | Employment law: recruitment | Employment law: pay | Employment law: discrimination | Employment law: health and safety | The cost of following the law | What happens if you break it'],
    ['1.5.4 The economy and business', 'Unemployment | Consumer income | Inflation | Interest rates | Taxation | Exchange rates'],
    ['1.5.5 External influences', 'Responding to technology | Responding to law | Responding to the economy']]),
  topic('2.1') || NONE('2.1', 'Growing and going global', [
    ['2.1.1 Business growth', 'Organic growth: new products | Organic growth: new markets | External growth: merger | External growth: takeover | Public limited companies | Internal finance: retained profit | Internal finance: selling assets | External finance: loan | External finance: share capital | Stock market flotation'],
    ['2.1.2 Changes in aims and objectives', 'Why they change: market conditions | Why they change: technology | Why they change: performance | Why they change: law | Why they change: internal reasons | How they change: survival or growth | How they change: entering or leaving markets | How they change: size of the workforce | How they change: product range'],
    ['2.1.3 Business and globalisation', 'Imports | Exports | Changing location | Multinationals | Tariffs | Trade blocs | Competing with e-commerce | Changing the marketing mix abroad'],
    ['2.1.4 Ethics, the environment and business', 'Ethics against profit | The environment against profit | Pressure groups and the marketing mix']]),
  topic('2.2') || NONE('2.2', 'Marketing', [
    ['2.2.1 Product', 'Design mix: function | Design mix: aesthetics | Design mix: cost | Product life cycle: every phase | Extension strategies | Differentiation'],
    ['2.2.2 Price', 'Pricing strategies | Influence of technology | Influence of competition | Influence of market segments | Influence of the life cycle'],
    ['2.2.3 Promotion', 'Advertising | Sponsorship | Product trials | Special offers | Branding | Choosing for each segment | Targeted online advertising | Viral advertising | E-newsletters'],
    ['2.2.4 Place', 'Retailers | E-tailers'],
    ['2.2.5 Using the marketing mix', 'How each part affects the others | Building a competitive advantage | Making decisions with the whole mix']]),
  topic('2.3') || NONE('2.3', 'Making and selling', [
    ['2.3.1 Business operations', 'What operations is for | Job production | Batch production | Flow production | Technology: cost | Technology: productivity | Technology: quality | Technology: flexibility'],
    ['2.3.2 Working with suppliers', 'Reading bar gate stock graphs | Just in time | Procurement: quality | Procurement: delivery | Procurement: availability | Procurement: cost | Procurement: trust | Effects on costs, reputation and customer satisfaction'],
    ['2.3.3 Managing quality', 'Quality control | Quality assurance | Effect on cost and competitive advantage'],
    ['2.3.4 The sales process', 'Product knowledge | Speed and efficiency | Customer engagement | Responding to feedback | After-sales service | Why good service matters']]),
  topic('2.4') || NONE('2.4', 'Finance', [
    ['2.4.1 Business calculations', 'Gross profit | Net profit | Gross profit margin | Net profit margin | Average rate of return'],
    ['2.4.2 Understanding business performance', 'Reading graphs and charts | Financial data | Marketing data | Market data | Limits of financial information']]),
  topic('2.5') || NONE('2.5', 'Hiring a team', [
    ['2.5.1 Organisational structures', 'Hierarchical | Flat | Centralised | Decentralised | Communication problems | Part-time and full-time | Flexible hours | Permanent, temporary and freelance | Technology and remote working'],
    ['2.5.2 Effective recruitment', 'Job roles and responsibilities | Job description | Person specification | Application form | CV | Internal recruitment | External recruitment'],
    ['2.5.3 Effective training and development', 'Formal training | Informal training | Self-learning | Ongoing training | Targets and performance reviews | Why train: motivation | Why train: keeping staff | Why train: new technology'],
    ['2.5.4 Motivation', 'Why motivation matters | Pay | Bonus | Commission | Promotion | Fringe benefits | Job rotation | Job enrichment | Autonomy']])
];
