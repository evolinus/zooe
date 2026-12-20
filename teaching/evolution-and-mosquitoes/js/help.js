// Shared help system for every room.
//
// One registry of topics + one modal, driven entirely by markup: put a
//   <button class="help-btn" data-help="topicId"></button>
// anywhere (static HTML or JS-generated), and it becomes a red "?" that opens
// that topic. The "?" glyph comes from CSS, and a MutationObserver labels any
// button that appears later, so dynamically-rendered panels need no extra
// wiring — they just include the same markup.
//
// To add a topic: add an entry to HELP_TOPICS and reference its key from a
// data-help attribute. Bodies are trusted static HTML authored here.
(function () {
  const HELP_TOPICS = {

    // ---------- Glossary ----------
    // The handful of words a first-time reader needs. Linked inline from the
    // first place each appears in a room, via <span class="gloss" data-help="…">,
    // and listed together on the README tab.

    glosChromosome: {
      title: 'Chromosome',
      body: `
        <p>A single very long molecule of <strong>DNA</strong>, carrying many genes lined up along it in a fixed order.</p>
        <p>Think of it as a very long shelf, with the genes as books on it — each book always in the same place.</p>
        <p>Most animals and plants carry <em>two</em> copies of every chromosome, one from each parent. In these rooms we keep things simple and give each individual just one copy.</p>`
    },

    glosGene: {
      title: 'Gene',
      body: `
        <p>A piece of DNA that holds instructions — usually the instructions for building one protein.</p>
        <p>Three words are easy to mix up, so it is worth pinning them down now:</p>
        <ul>
          <li><strong>gene</strong> — the thing itself, for example the gene for eye colour;</li>
          <li><strong>locus</strong> — its address on the chromosome (but not every address has a gene living at it);</li>
          <li><strong>allele</strong> — one particular version of it.</li>
        </ul>
        <p>In these rooms we usually say <em>locus</em>, because what we are following is a position that different versions can occupy — whether or not a gene sits there.</p>`
    },

    glosLocus: {
      title: 'Locus (more than one: loci)',
      body: `
        <p>A position on a chromosome — an <em>address</em>, not whatever lives there. The word is Latin for "place", and more than one are called <em>loci</em>.</p>
        <p>A locus does not have to hold a gene. Most DNA does not build proteins at all: there are long stretches that do nothing we know of, short pieces repeated over and over, and spots scientists use as <em>markers</em> to tell individuals or populations apart. All of these are loci too. What makes a place a locus is only this: <strong>a mutation there, of any kind, can make a new version — a new allele</strong>.</p>
        <p>The difference matters as soon as you start counting. A population does not have "more or fewer genes" at a locus. It has different <strong>alleles</strong> at that one locus, in some proportion.</p>
        <p>So a locus can have several alleles around, or just one left — and once only one is left, nothing at that locus can change any more.</p>`
    },

    glosAllele: {
      title: 'Allele',
      body: `
        <p>One of the different versions of the DNA that can sit at a locus — of a gene, if a gene sits there, but just as well of a stretch of DNA that builds nothing. If the locus is the address, the allele is who lives there.</p>
        <p>Throughout these rooms the two alleles are written <strong><var>A</var>₁</strong> and <strong><var>A</var>₂</strong>.</p>
        <p>What the simulations actually follow is the <strong>allele frequency</strong>: the share of all the copies in the population that are <var>A</var>₁, written <var>p</var>. Nearly everything else follows from that one number.</p>`
    },

    glosSelection: {
      title: 'Natural selection',
      body: `
        <p>Some alleles get passed on more often than others, because of what they do for the individual carrying them. That difference is <strong>selection</strong>, and how strong it is is written <var>s</var>.</p>
        <p><strong>Selection is a push, not a guarantee.</strong> In these rooms it tilts the odds before the next generation is picked at random. A better allele is <em>more likely</em> to spread — never certain to.</p>
        <p>In a small population an allele that really was better gets lost by bad luck all the time. What decides the outcome is not <var>s</var> on its own but <var>N</var> × <var>s</var>: the advantage <em>and</em> the size of the population together.</p>`
    },

    glosDrift: {
      title: 'Genetic drift',
      body: `
        <p>An allele becoming more or less common from one generation to the next purely by <strong>luck</strong> — because of which individuals happened to reproduce, not because any of them was better.</p>
        <p>Every generation is a limited sample of the one before, and small samples are unreliable. So drift is strong in small populations and weak in large ones.</p>
        <p>Drift has no direction, but it does have an ending: left alone, it always finishes with one allele filling the population and the others gone. That makes it a <em>destroyer</em> of variety — which is why mutation, which supplies new versions, matters so much.</p>`
    },

    glosMutation: {
      title: 'Mutation',
      body: `
        <p>A <strong>copying mistake</strong>. When DNA is copied it is almost always copied perfectly — but every so often
        something comes out slightly different, and that difference is passed on.</p>
        <p>A mutation is the only way a brand-new <span class="gloss" data-help="glosAllele">allele</span> can appear.
        Everything the other rooms do — luck, advantage, adaptation — only sorts through variants that mutation has
        already supplied.</p>
        <p><strong>It is blind.</strong> Whether a mutation happens has nothing to do with whether it would help. Most do
        nothing at all, some are harmful, and just occasionally one turns out to be useful.</p>`
    },

    glosPopulation: {
      title: 'Population',
      body: `
        <p>The <strong>group of individuals</strong> that live together and have offspring together — and, in these rooms,
        the thing that actually evolves.</p>
        <p>A single mosquito cannot evolve. It is born, it lives, it dies, and it never changes its genes. What changes is how
        common each version is <em>across the whole group</em>, and that takes generations.</p>
        <p><var>N</var> is how many individuals the population holds. It matters enormously: in a small population luck is
        loud, and in a big one it is almost silent.</p>`
    },

    glosGeneration: {
      title: 'Generation',
      body: `
        <p><strong>One complete round of reproduction</strong>: the whole population is replaced by the offspring it
        produced.</p>
        <p>Evolutionary time is counted in <em>generations</em>, not in years. That is why a bacterium, which can manage a
        new generation in twenty minutes, evolves so much faster than an elephant — not because its genes are different in
        kind, but because it gets so many more rounds.</p>
        <p>Every chart in these rooms has generations along the bottom.</p>`
    },

    glosNeutral: {
      title: 'Neutral',
      body: `
        <p>A change is <strong>neutral</strong> when it makes no difference to how well its carrier survives and reproduces —
        neither better nor worse, just different.</p>
        <p><span class="gloss" data-help="glosSelection">Selection</span> cannot see a neutral change, so its fate is left
        entirely to luck: it spreads or disappears by <span class="gloss" data-help="glosDrift">drift</span> alone.</p>
        <p>In the Adaptation Room the <strong>Neutral</strong> row of each table counts the changes that made no
        difference either way — mostly changes to features the host does not care about.</p>`
    },

    glosHabitat: {
      title: 'Habitat',
      body: `
        <p>Where something lives and finds its food, and everything about the place that affects how well it does there —
        what there is to eat, the light, what else lives there, what eats it. For the mosquitoes in these rooms, the habitat
        is the <strong>host</strong> they feed on: a flower, a fruit or an animal.</p>
        <p>The habitat is what decides which changes count as useful. A long needle is worth having to reach the nectar deep
        inside a flower and not much use on a soft fruit, so the <em>same</em> mutation can be favoured in one place and
        pushed out in another.</p>
        <p>Nothing about a mosquito is good or bad on its own. It is only ever good or bad <em>somewhere</em> — and nothing
        about it is there <em>for</em> anything. A feature stays because it happened to work where the mosquito was.</p>`
    },

    // ---------- Tier 1: core parameters ----------

    // ---------- The Fate Room ----------

    fatePopSize: {
      title: 'Mosquitoes in the swarm (<var>N</var>)',
      body: `
        <p>In the other rooms <var>N</var> is a dial for how strong luck is. Here it does
        something more exact, because a new mutation always starts in <strong>one single
        mosquito</strong>: <var>N</var> decides how rare the mutation is to begin with — one
        mosquito in <var>N</var>.</p>
        <p>And that same number is the mutation's chance of ever taking over the whole
        swarm. You do not need any maths to see why. Somewhere far in the future, every
        mosquito in the swarm will be descended from just one of the mosquitoes alive today.
        Each of the <var>N</var> mosquitoes is equally likely to be that one — and the mutant is one
        of them. So its chance is one in <var>N</var>.</p>
        <p><strong>Try this:</strong> run the room with 12 mosquitoes and then with 50, and watch
        the tally in the yellow box. A bigger swarm does not protect a new mutation — it
        buries it.</p>`
    },

    fateOdds: {
      title: 'Why these two swarms are misleading',
      body: `
        <p>Putting a swarm where the mutation was lost next to one where it survived is a
        useful thing to look at — same mutation, same rules, opposite endings. But if you
        just glance at the two pictures, they suggest the two endings are equally likely.
        They really are not.</p>
        <p>So the room does not simply run two swarms. It runs a big pile of them, tells you
        the real score, and only then picks out one loser and one winner to show you. The
        winner is a genuine run — the computer did not cheat to make it happen — but it is
        a <em>rare</em> one, and the yellow box tells you how rare.</p>
        <p>Only about one swarm in <var>N</var> ends with the mutation surviving. In all the
        others it vanished, most of them within a generation or two. That is the ordinary
        fate of a mutation, and it is why evolution needs mutations to keep happening,
        over and over, rather than just once.</p>`
    },

    popN: {
      title: 'Population size (<var>N</var>)',
      body: `
        <p><strong><var>N</var> is how many individuals are in the population</strong>, each carrying one copy of the gene.</p>
        <p><var>N</var> controls <strong>how strong luck is</strong>. Each generation is a random pick from the one before, and small samples are unreliable — just as 10 coin tosses go off-balance far more easily than 1000.</p>
        <p><strong>Try this:</strong> run the same starting frequency at <var>N</var> = 10 and then at <var>N</var> = 200. The small population lurches about and quickly ends up with one allele only; the large one barely moves. Nothing changed except how many individuals there are.</p>`
    },

    freqF: {
      title: 'Starting frequency (<var>p</var>)',
      body: `
        <p><strong><var>p</var> is the share of the population carrying allele <var>A</var>₁ at the start</strong>, from 0 (none of them) to 1 (all of them). <var>p</var> = 0.5 means an even split between <var>A</var>₁ and <var>A</var>₂.</p>
        <p>The starting population is built to match <var>p</var> as closely as whole individuals allow, so the real starting value can be a whisker off the slider. The readout shows the true one.</p>
        <p><strong>Why it matters:</strong> with luck alone, an allele's chance of eventually filling the population is simply how common it is right now. An allele at <var>p</var> = 0.1 has a 10% chance of taking over and a 90% chance of disappearing.</p>`
    },

    genG: {
      title: 'Generations (<var>G</var>)',
      body: `
        <p><strong>How many generations the simulation runs for.</strong> One generation is one complete round of reproduction: the whole population is replaced by a new one picked from it.</p>
        <p>A run stops early if an allele fills the population (<var>p</var> = 1) or disappears (<var>p</var> = 0). After that nothing can change, because there is no longer anything to choose between.</p>
        <p><strong>Rough guide:</strong> with luck alone, it usually takes a few times <var>N</var> generations for one allele to win. If your runs keep ending with both alleles still around, raise <var>G</var> or lower <var>N</var>.</p>`
    },

    mutSize: {
      title: 'Mutation size',
      body: `
        <p><strong>How different each copy can be from the one it was made from.</strong> Every time the mosquito is copied, each of its features is nudged by a random amount. This slider sets how big that nudge usually is.</p>
        <p>The nudges are <strong>even-handed</strong>: just as likely to go up as down, with nothing to aim at. Nothing here is steering the mosquito anywhere.</p>
        <p>The slider is a relative dial rather than an exact step. The Branching Room runs for far more generations, so it uses a gentler nudge at the same setting — otherwise its mosquitoes would stop being recognisable almost immediately.</p>
        <p><strong>What to notice:</strong> even at the smallest setting the mosquito still drifts away from the original, given enough generations. No single copy changes much; the changes just never stop adding up.</p>`
    },

    divergence: {
      title: 'How different two mosquitoes are (Δ)',
      body: `
        <p><strong>Δ is a single number for how different two mosquitoes are.</strong> Each feature's difference is measured against how much that feature could possibly vary, and then all of them are added together.</p>
        <p><strong>Δ = 0.00</strong> means identical. The bigger the number, the more different they look.</p>
        <p>It measures <em>looks only</em> — not how closely related two mosquitoes are. Two lines can reach the same Δ by completely different routes, and a line that happens to change very little can go on looking like a close relative.</p>
        <p>In the Branching Room, watch how two lines that split long ago can still end up with a small Δ — looks alone would put them together as close relatives.</p>`
    },

    selS: {
      title: 'Advantage of <var>A</var>₁ (<var>s</var>)',
      body: `
        <p><strong><var>s</var> is how much better allele <var>A</var>₁ is</strong> at getting into the next generation. At <var>s</var> = 0.10, an <var>A</var>₁ individual is 10% more likely to be picked than an <var>A</var>₂ one.</p>
        <p><strong>At <var>s</var> = 0 neither allele has an advantage</strong>, and the room shows luck on its own. Start there, so you can see what selection adds when you turn it up.</p>
        <p><strong>What matters is <var>N</var> × <var>s</var>, not <var>s</var> by itself.</strong> In a big population even a small advantage wins reliably. In a small one, bad luck regularly throws away an allele that really was better.</p>`
    },

    traitS: {
      title: 'Strength of selection (<var>s</var>)',
      body: `
        <p>Sets <strong>how strongly the habitat pushes</strong>. This one slider is shared by all six features.</p>
        <p>The slider only sets <em>how hard</em> the push is — the habitat decides <em>which way</em>. When a new version of a feature appears, it is compared with the current one: if it moves the mosquito towards what the habitat favours, it is helped; if it moves away, it is held back.</p>
        <p>Features the habitat has no opinion about are not pushed either way, however high you set this slider. An Animal host, for example, does not care about wings or eyes.</p>
        <p><strong>Set it to 0</strong> and neither the flower nor the new host pushes anything: both lines are left to luck — a useful check that the difference you normally see really is selection.</p>`
    },

    traitTable: {
      title: 'The mutations table',
      body: `
        <p><strong>Mut.</strong> counts how many new versions of that feature have <em>appeared</em>. <strong>Subs.</strong> counts how many actually <em>stuck</em> and became the normal form for the whole line.</p>
        <p>Most new versions disappear, so Subs. is always the much smaller number.</p>
        <p>The row colours show what the habitat cares about: <span style="background:rgba(46,90,140,0.15);padding:0 4px;">blue</span> features are being pushed by this habitat, <span style="background:var(--paper-dim);padding:0 4px;">grey</span> ones are left to luck, and the <span style="background:rgba(168,52,42,0.15);padding:0 4px;">Neutral</span> row totals the changes that were not pushed either way.</p>
        <p><strong>What to compare:</strong> new versions appear at about the same rate in a Flower line and a Habitat line, because mutation has no idea which host the mosquito feeds on. The difference is in <strong>Subs.</strong> — selection turns far more of them into permanent changes.</p>`
    },

    // ---------- Tier 2: reading the panels ----------

    wheel: {
      title: 'The sampling wheel',
      body: `
        <p>The wheel shows one pick. Its blue slice is the share of the population carrying <var>A</var>₁, the red slice the share carrying <var>A</var>₂, and one spin picks <strong>one individual</strong> for the next generation.</p>
        <p>A whole generation means spinning it once for every individual. The wheel does not change while that happens, so the same individual can be picked several times — or not at all. That is all genetic drift is: nobody is better, the sample is just never exact.</p>
        <p>Turning <var>s</var> up <strong>tilts the wheel</strong> before every spin, making <var>A</var>₁'s slice slightly bigger than its real share. The gold band on the rim shows how far it moved, and the <strong>Push from <var>s</var></strong> readout gives that as a number. Selection tilts the odds; luck still does the picking.</p>
        <p>The first three generations are spun one at a time so you can watch it happen. After that the same picks are made instantly.</p>`
    },

    popGrid: {
      title: 'The population',
      body: `
        <p><strong>Every mosquito is one individual</strong> in the generation you are looking at. Blue means it carries allele <var>A</var>₁; red means it carries <var>A</var>₂.</p>
        <p><strong>The colours are only labels.</strong> Blue and red can stand for the two alleles of any one feature: long antennae and short ones, a slender body and a stout one, a long needle and a short one. Whatever the feature is, the room does the same thing with it: it follows how many mosquitoes carry each version.</p>
        <p>During the first three generations the mosquitoes appear one at a time, as the wheel picks each new individual. After that a whole generation appears at once.</p>
        <p>Watch the mix of colours change from one generation to the next. When every mosquito is the same colour, the run is over — there is nothing left to change.</p>`
    },

    freqChart: {
      title: 'The frequency chart',
      body: `
        <p>This follows <strong>how common allele <var>A</var>₁ is</strong> as the generations go by. The solid black line is what actually happened; the blue and red bars behind it show the split of the population at each generation.</p>
        <p>The line is jagged because every generation is a fresh random pick. It stops if it reaches 0 or 1, because from there it can never come back.</p>
        <p><strong>Run the same settings several times.</strong> No two lines are ever the same. Your settings decide what is <em>likely</em>, never what actually happens in any one run — and that is the whole point.</p>`
    },

    deterministic: {
      title: 'The dashed line',
      body: `
        <p>The <strong>dashed line</strong> shows where selection would take the population <em>if there were no luck involved at all</em> — in an imaginary population so huge that chance evens out completely.</p>
        <p>The solid line is what really happened. <strong>The gap between them is luck.</strong></p>
        <p>Raise <var>N</var> and the two lines come together, because bigger samples are more reliable. Lower <var>N</var> and the real line wanders far away from the dashed one — it can even end up losing the better allele completely while the dashed line climbs confidently towards 1.</p>`
    },

    run10: {
      title: 'Run 10 simulations',
      body: `
        <p>Runs <strong>ten separate populations</strong> with exactly the same settings and draws all ten lines on one chart.</p>
        <p>One run tells you almost nothing about something driven by chance — it is just one of the many things that could have happened. Ten runs start to show you the whole range.</p>
        <p>The summary counts how many ended up with <var>A</var>₁, how many with <var>A</var>₂, and how many still had both.</p>
        <p><strong>Try it with a real advantage (<var>s</var> above 0) and a small <var>N</var></strong>, then count how often the better allele still loses.</p>`
    },

    fixation: {
      title: 'Winning and disappearing',
      body: `
        <p>An allele has <strong>taken over</strong> when everyone carries it (frequency 1), and has <strong>disappeared</strong> when nobody does (frequency 0). The banner tells you which happened, and in which generation.</p>
        <p>Both are dead ends. With only one allele left there is nothing for luck or selection to work on, so the population can never change again by itself. The run stops there.</p>
        <p>This is why drift <em>destroys</em> variety: left alone for long enough, and with no new mutations arriving, every population ends up with everyone the same.</p>`
    },

    splitGens: {
      title: 'When the lines split',
      body: `
        <p>Sets <strong>when each line splits in two</strong>. Drag the coloured marks to move the split points; the little tree updates as you drag.</p>
        <p>The first split is fixed at generation 0. The other two have to stay in order, and a few generations apart, because a line cannot split before it exists.</p>
        <p><strong>Worth trying:</strong> bunch all the splits close together. That makes lines which separated at almost the same moment, and they are very hard to tell apart afterwards — exactly the situation where a worked-out family tree goes wrong. Then spread them far apart and compare.</p>`
    },

    legend: {
      title: 'The colours',
      body: `
        <p>Each surviving line has its own colour, used for its branch across the page,
        so you can follow one line from left to right.</p>
        <p><strong>Black</strong> marks the ancestors — lines that existed for a while and then split in two.</p>
        <p>The four coloured lines are the ones that are still going at the last generation.</p>`
    },

    frozenCard: {
      title: 'The mosquitoes',
      body: `
        <p>Each mosquito shows what that line looked like at that moment. Distance <em>across</em> the page is time,
        so the further right a mosquito sits, the later it is.</p>
        <p>When a line splits, its mosquito is <strong>frozen</strong> where the branch forks. It is a permanent
        snapshot of the ancestor at the instant it split. The two new lines start as exact copies of it and
        drift apart from there.</p>
        <p>In real biology those ancestors are long dead, so you almost never get to see them — you only have
        the living species at the right-hand end, and have to work backwards from those.</p>`
    },

    consensusFish: {
      title: 'The mosquito at the end of each line',
      body: `
        <p>Each line of the tree ends in the <strong>typical mosquito</strong> of that line right now — not any one individual. For every feature it draws whichever form most of the population carries.</p>
        <p>A new version therefore shows up in the picture as soon as more than half the mosquitoes carry it, which happens well before <em>every</em> mosquito does.</p>
        <p>So a feature can appear to flip on the picture while the population is still mixed, and it can flip back if that version later disappears. The tables below the tree tell you what has actually stuck for good.</p>`
    },

    adaptDivMatrix: {
      title: 'How far each line travelled',
      body: `
        <p>At the end of a run, every line is compared with the mosquito it started from. Δ is how far it
        moved: 0.00 would mean it still looks exactly like its ancestor.</p>
        <p>The two numbers average those distances across the two mosquitoes — once for their <strong>Flower</strong>
        lines and once for their lines on a <strong>New host</strong>.</p>
        <p><strong>The New host average is normally well above the Flower one.</strong> Both lines are under
        selection; the difference is that the flower holds its lines where they already are, while a new host pushes
        them somewhere else. Set the strength of selection to 0 and run again: the two numbers should come out close
        together, because then both lines are running on luck alone.</p>
        <p><strong>Δ is a distance, and says nothing about direction.</strong> A mosquito could travel just as far
        from its ancestor whether the changes are the ones its new host rewards or not. <strong>Adapted to the new host</strong>
        counts what Δ cannot: of the traits this habitat actually scores, how many ended up changing the way
        the habitat prefers.</p>`
    },

    mutRate: {
      title: 'How often mutations happen',
      body: `
        <p>A mutation is a <strong>copying mistake</strong>: a feature changes from the form it had to a new one.</p>
        <p>In real life this is very rare. Roughly one mistake per billion letters, or fewer, each time a cell copies its DNA: a tiger mosquito cell makes about three in its 2.6 billion. So almost every letter is copied perfectly, almost every time.</p>
        <p><strong>This room is not about how often mutations happen.</strong> It simply assumes one has happened in each of the four features, and asks a different question: given that a mutation <em>has</em> happened, which change do you get — and does being useful make any difference to that?</p>`
    },

    mutWheel: {
      title: 'A feature’s mutation wheel',
      body: `
        <p>Each wheel belongs to one feature. Every slice is a change that could happen to it, and the <strong>size of the slice is how likely that change is</strong>.</p>
        <p>The slices are deliberately uneven, because in real life some changes are much easier to make than others — a small change in size, for instance, is an easier mistake than a huge one.</p>
        <p>So <strong>"random mutation" does not mean every outcome is equally likely.</strong> It means something more precise, and more important: the odds have nothing to do with whether the change would <em>help</em> the mosquito. Switch selection on and check the slices — they never move.</p>`
    },

    mutDrift: {
      title: 'What happens to the four new alleles',
      body: `
        <p>Making a mutation is only the first step. The four features change independently, so one spin creates <strong>four new alleles</strong>, and the panel follows all four at once — one coloured line each.</p>
        <p>Each one starts as a <strong>single copy</strong> in a population of <var>N</var>, so it begins very rare indeed.</p>
        <p>Every run lasts at least <var>G</var> = 2.5 × <var>N</var> generations, and if a line has not settled by then the run simply keeps going until it does. All four share one time axis, so a line that settles early just goes flat while the others carry on.</p>
        <p>With selection <em>off</em>, every line moves by luck alone — and a brand-new allele nearly always disappears. With selection <em>on</em>, the favoured ones are pushed up and the rest pushed down.</p>
        <p>The last panel builds the population's typical mosquito once everything has settled, wearing each new version only where it actually took over.</p>`
    },

    mutBatch: {
      title: 'The same four mutations, a hundred times',
      body: `
        <p>One run is only one roll of the dice. A brand-new allele nearly always disappears, so from one run you cannot tell whether an allele that took over was favoured or just lucky.</p>
        <p><strong>Run 100 Simulations</strong> keeps the four mutations the wheels just gave you and plays out what happens to them <strong>100 times</strong>, each time starting from a single copy.</p>
        <p>Each bar shows <strong>how often that allele took over</strong>, out of the 100 runs. The <strong>dashed line</strong> is what luck alone would give: a single new copy takes over about 1 time in <var>N</var>.</p>
        <p>With selection <em>off</em>, every bar should be close to the dashed line, whichever slice its wheel landed on. With selection <em>on</em>, the favoured ones (<strong>★</strong>) should stand well above it.</p>
        <p>A hundred runs is still luck, just less of it: a bar can easily read 0.00 or 0.05 when the line says 0.02. Change <var>N</var>, <var>s</var> or the scenario and the hundred runs are played again; <strong>Run again</strong> goes back to a single run.</p>`
    },

    mutSelection: {
      title: 'Selection changes the fate, not the origin',
      body: `
        <p>This mosquito feeds on the blood of animals, which favour a slender body, dark colour, a long needle and small wings. Those are marked <strong>★</strong>. One slider sets how strong the push is, and it applies to all four features.</p>
        <p>Raising it does <strong>two</strong> things — and one <strong>non-thing</strong>. It bends the lines in the <em>Derived alleles</em> panel, pushing favoured alleles up and the rest down, and it changes the mosquito you end up with.</p>
        <p>What it can <strong>never</strong> do is resize a slice on a wheel. The ★ slices stay exactly as big as they were, no matter how hard you push.</p>
        <p>That is the whole point. Mutation offers changes, blindly, with fixed odds. Selection decides what happens to them afterwards. It shapes a mutation's <em>fate</em>, never its <em>origin</em>.</p>
        <p>So a blood-feeding mosquito does not grow a long needle because it needs one. A longer needle has to turn up first, by chance, and only then can the animal host favour it.</p>`
    }

  };

  // Italian overlay, supplied by js/i18n-it.js as HELP_IT. Same keys, same
  // shape; a topic missing from it falls back to the English one above, so a
  // partial translation still reads correctly.
  function topic(id) {
    const it = window.HELP_IT;
    if (window.I18N && I18N.lang === 'it' && it && it[id]) return it[id];
    return HELP_TOPICS[id];
  }

  // A title may carry <var> markup so the dialog heading can italicise its
  // symbols. Tooltips and aria-labels are plain text, so strip it for those.
  const plainTitle = (s) => String(s).replace(/<[^>]*>/g, '');

  // --- modal ---
  let lastTrigger = null;
  let openId = null;          // re-rendered in place when the language changes

  const overlay = document.createElement('div');
  overlay.className = 'help-overlay';
  overlay.innerHTML = `
    <div class="help-dialog" role="dialog" aria-modal="true" aria-labelledby="helpDialogTitle">
      <div class="help-dialog-head">
        <h2 id="helpDialogTitle"></h2>
        <button type="button" class="help-close" aria-label="Close help">&times;</button>
      </div>
      <div class="help-dialog-body"></div>
    </div>`;
  document.addEventListener('DOMContentLoaded', () => document.body.appendChild(overlay));

  const titleEl = () => overlay.querySelector('#helpDialogTitle');
  const bodyEl = () => overlay.querySelector('.help-dialog-body');
  const closeBtn = () => overlay.querySelector('.help-close');

  function openHelp(id, trigger) {
    const t = topic(id);
    if (!t) return;
    lastTrigger = trigger || null;
    openId = id;
    titleEl().innerHTML = t.title;
    bodyEl().innerHTML = t.body;
    overlay.classList.add('open');
    closeBtn().focus();
  }

  function closeHelp() {
    if (!overlay.classList.contains('open')) return;
    overlay.classList.remove('open');
    if (lastTrigger && document.contains(lastTrigger)) lastTrigger.focus();
    lastTrigger = null;
    openId = null;
  }

  // Delegated so buttons rendered later work with no extra wiring.
  document.addEventListener('click', (e) => {
    // A red "?" button, or an inline glossary term — both carry data-help.
    const btn = e.target.closest('.help-btn, .gloss');
    if (btn) {
      e.preventDefault();
      openHelp(btn.dataset.help, btn);
      return;
    }
    if (e.target.closest('.help-close') || e.target === overlay) closeHelp();
  });

  document.addEventListener('keydown', (e) => {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('gloss')) {
      e.preventDefault();
      openHelp(e.target.dataset.help, e.target);
      return;
    }
    if (e.key === 'Escape') closeHelp();
    // Keep tabbing inside the dialog while it's open.
    if (e.key === 'Tab' && overlay.classList.contains('open')) {
      const focusable = overlay.querySelectorAll('button, a[href]');
      if (!focusable.length) return;
      const first = focusable[0], last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  // Give every help button an accessible name from its topic title. Runs for
  // buttons present at load and for any added later by a room's render code.
  function labelButtons(root) {
    const scope = root && root.querySelectorAll ? root : document;
    const help = window.I18N ? I18N.t('help.buttonLabel', 'Help') : 'Help';
    scope.querySelectorAll('.gloss').forEach(el => {
      const t = topic(el.dataset.help);
      el.setAttribute('tabindex', '0');
      el.setAttribute('role', 'button');
      if (t) el.setAttribute('title', plainTitle(t.title));
    });
    scope.querySelectorAll('.help-btn').forEach(btn => {
      const t = topic(btn.dataset.help);
      btn.setAttribute('type', 'button');
      btn.setAttribute('aria-label', t ? `${help}: ${plainTitle(t.title)}` : help);
      if (t) btn.setAttribute('title', plainTitle(t.title));
    });
  }

  function labelClose() {
    const btn = closeBtn();
    if (btn) btn.setAttribute('aria-label', window.I18N ? I18N.t('help.close', 'Close help') : 'Close help');
  }

  document.addEventListener('DOMContentLoaded', () => {
    labelButtons(document);
    labelClose();
    new MutationObserver(muts => {
      for (const m of muts) {
        for (const node of m.addedNodes) {
          if (node.nodeType !== 1) continue;
          if (node.classList && node.classList.contains('help-btn')) labelButtons(node.parentNode);
          else labelButtons(node);
        }
      }
    }).observe(document.body, { childList: true, subtree: true });
  });

  // Tooltips, aria-labels and whatever topic is on screen all follow the
  // language. Titles may carry <var>, so the heading takes innerHTML while the
  // attributes take the stripped form.
  if (window.I18N) I18N.onChange(() => {
    labelButtons(document);
    labelClose();
    if (openId) {
      const t = topic(openId);
      if (t) { titleEl().innerHTML = t.title; bodyEl().innerHTML = t.body; }
    }
  });
})();
