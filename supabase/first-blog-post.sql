-- First blog post: "How Much Does a Truck Dispatcher Charge? Owner-Operator Fees Explained"
-- Run in Supabase -> SQL Editor (after schema.sql). Safe to re-run: it updates the same post.
-- It is published immediately and appears in /admin -> Blog Posts, where you can edit,
-- unpublish, reschedule or delete it like any other post.
insert into public.blog_posts
  (slug, title, excerpt, content, category, author, image, image_alt, seo_title, seo_description,
   social_description, primary_keyword, secondary_keywords, tags, featured, status, published_at)
values (
  'how-much-does-a-truck-dispatcher-charge',
  'How Much Does a Truck Dispatcher Charge? Owner-Operator Fees Explained',
  'What owner-operators really pay for truck dispatch: percentage, flat weekly and per-load fees, the math on a real week, hidden charges and the red flags to check before you sign.',
  $siranay_post$> **Quick answer:** Most truck dispatchers charge owner-operators **5% to 10% of the gross load rate**, and a single truck usually lands between 5% and 8%. Some services charge a flat weekly fee instead (roughly $150 to $500 per truck) or a per-load fee ($25 to $150). The headline rate matters less than the all-in cost, so ask for every fee in writing before you sign.

A dispatcher's fee comes out of your gross, not your profit. That's why a two-point difference in percentage can cost an owner-operator more in a year than a set of steer tires. Below is how dispatch pricing actually works in the U.S., what a fair number looks like on a real week of loads, and which "extras" turn a cheap-looking rate into an expensive one.

## What a Truck Dispatcher Does for the Fee

You're paying for time on the phone and on the load boards that you'd otherwise spend in the cab, parked, unpaid. A good dispatcher searches for freight that fits your equipment and preferred lanes, calls brokers, negotiates the rate, checks the broker's credit and history, and sends you the rate confirmation to approve. After booking, they handle appointment details, check calls and the paperwork that follows a load, such as the bill of lading and proof of delivery.

What a dispatcher does not do is own your authority. You keep your MC and USDOT numbers, your insurance and your right to say no to any load. If a service starts telling you which loads you must take, you're no longer buying dispatch. You're working for someone without the paycheck.

At Siranay, that list is the job description: [load sourcing](/services/load-sourcing-coordination/), [broker communication and rate negotiation](/services/broker-communication/), and the paperwork in between. You approve every load.

## The Three Ways Dispatchers Charge

Most U.S. dispatch services use one of three models. The numbers below are typical ranges quoted across the industry in 2026. They aren't a price list, and specialized freight often costs more.

| Pricing model | Typical range | Works best for | Watch out for |
|---|---|---|---|
| Percentage of gross | 5%–10% per load (5%–8% is common for one truck) | Full-time trucks running steady freight | The fee rises when rates rise, even if the work doesn't |
| Flat weekly fee | About $150–$500 per truck, per week | High-revenue trucks in strong markets | You pay the same in a slow week or a week off |
| Per load | About $25–$150 per load | Part-time carriers or a few loads a month | Can push the dispatcher toward volume over rate quality |

Equipment changes the math. Dry van and reefer usually sit at the low end of the percentage range. Flatbed, step deck and other specialized freight tend to run higher because finding and negotiating those loads takes more calls. Hotshot and box-truck operators often see the top of the range because each load pays less, so a dispatcher needs a bigger share to make the work worthwhile.

## What Dispatch Costs on a Real Week

Percentages are easy to wave off until you put them on an actual week. Say you run three loads that gross $7,500 in total.

- At 5%, dispatch costs $375 that week.
- At 8%, it's $600.
- At 10%, it's $750.

Now stretch that over a year of roughly 48 working weeks, or $360,000 in gross. The gap between a 6% service and an 8% service is about **$7,200 a year**. Neither number is wrong. The question is whether the higher-priced dispatcher books enough better freight to cover that gap. If you run about 100,000 miles a year, $7,200 works out to roughly 7 cents a mile. A dispatcher who negotiates well can find that. Empty promises can't.

Flat fees flip the risk. A $300 weekly fee on that same $7,500 week works out to 4%, which looks great. On a slow $3,000 week, the same $300 is 10%. If your freight is seasonal or you take time off, a percentage model usually protects you better.

![Owner-operator reviewing a dispatch agreement with a calculator beside the paperwork](/images/blog/dispatch-agreement-fees.webp)

## Fees That Don't Show Up in the Headline Rate

The advertised percentage is where many services start, not where they finish. Before you compare two dispatchers, ask about each of these:

- Setup or onboarding fees. Some charge a one-time fee to build your carrier packet and set you up with brokers.
- Monthly software or "admin" fees. A 5% service with a $200 monthly fee isn't a 5% service.
- Paperwork and invoicing charges. Billing support is sometimes included and sometimes billed per load.
- Minimum weekly charges, which are common with flat-fee plans, and painful in a slow week.
- Cancellation terms. Long contracts and early-exit penalties are a red flag for a service you should be able to leave any week.

Factoring is a separate cost. If your dispatcher pushes a specific factoring company, ask whether they get paid for the referral.

## Is 10% Too Much for a Dispatcher?

Not automatically. Ten percent is the high end of normal, and it can be fair for specialized freight, a truck that needs a lot of hands-on coordination, or a brand-new authority that brokers won't touch without someone vouching and chasing paperwork. It's expensive for a single dry van running the same lanes every week.

The better test is what you'd earn without the dispatcher. We work through that math in [is a truck dispatcher worth it](/blog/is-a-truck-dispatcher-worth-it/). If self-dispatching costs you a day a week in calls and dead time, and a dispatcher fills that day with a paid load, even 10% can come out ahead. If you already have steady brokers and good lanes, you probably need far less help, and you should pay accordingly.

## Red Flags Before You Sign

Most dispatchers are honest. A few patterns show up again and again with the ones that aren't:

1. They guarantee a weekly gross or a rate per mile. Nobody controls the spot market.
2. They want broker payments to go to them instead of straight to you or your factoring company.
3. They won't put the fee, the extras and the cancellation terms in writing.
4. They pressure you to take loads you've declined, or book without your approval.
5. They can't tell you which brokers they've worked with on your lanes.

The money question matters for a legal reason too. In June 2023, the FMCSA published final guidance (88 FR 39368) saying a dispatch service can be treated as either a broker or a carrier's bona fide agent, depending on what it actually does. A written agreement that has the dispatcher working only for you, not for shippers, and not handling the freight money, keeps the relationship on the right side of that line. A dispatcher acting like a broker without broker authority is a risk you don't need. See [freight broker vs dispatcher](/blog/freight-broker-vs-dispatcher/) and [what a dispatch agreement should include](/blog/truck-dispatch-agreement/).

## Questions to Ask Any Dispatch Service

Bring this list to every call, ours included (our [guide to choosing a dispatch company](/blog/how-to-choose-a-truck-dispatch-company/) has the full version):

1. What is the all-in cost per load or per week, including every monthly and setup fee?
2. Do I approve every load before it's booked?
3. Who will actually dispatch my truck, and who covers when that person is off?
4. Do you work my equipment type and lanes now? Which brokers?
5. How do broker payments reach me?
6. How much notice do I need to give to cancel?

The answer to the third question is the one most carriers forget to ask. One-person dispatch shops can be great until that person gets sick or goes on vacation. Siranay was built as a team for exactly that reason, so your loads keep moving when one dispatcher is out. If you run U.S.–Canada freight, ask about bilingual English/French support as well; it saves real time on [cross-border loads](/services/cross-border-support/).

## Frequently Asked Questions

### How much does a truck dispatcher charge per load?

Percentage-based dispatchers typically take 5% to 10% of each load's gross rate, so a $2,800 load at 6% costs $168. Per-load pricing, where offered, usually runs about $25 to $150 per load.

### Is a percentage or a flat fee better for owner-operators?

A percentage is usually safer if your weekly gross goes up and down, because the fee falls in slow weeks. A flat weekly fee can be cheaper for a high-earning truck that runs steadily every week.

### Do I need a dispatcher if I have my own MC number?

No. Plenty of owner-operators self-dispatch. A dispatcher makes sense when the hours you spend finding and negotiating loads cost you more than the fee, or when you're new and still building broker relationships.

### Can a dispatcher make me take loads?

No. You hold the authority and decide which loads to haul. A dispatcher should send you each rate confirmation for approval before booking.

### Does a truck dispatcher need broker authority?

It depends on what the dispatcher does. Under FMCSA's 2023 guidance, a service that works only for the carrier under a written agreement and doesn't handle shipper payments can act as the carrier's bona fide agent. One that acts for shippers or handles the freight money may need broker authority.

### How do I get started with Siranay?

Fill out the [carrier inquiry form](/carrier-inquiry/) with your equipment, lanes and goals. We're onboarding owner-operators and small fleets for January 2027, and we'll follow up to talk through how our [dispatch services](/services/dispatch-services/) would work for your truck.
$siranay_post$,
  'Rates & Brokers',
  'Simone Harris',
  '/images/blog/truck-dispatcher-cost-guide.webp',
  'Truck dispatcher planning loads across U.S. lanes on two route-map monitors',
  'How Much Does a Truck Dispatcher Charge? (2026 Fees)',
  'Most truck dispatchers charge owner-operators 5% to 10% of the gross load rate. Compare flat and per-load fees, real-week math and hidden costs to watch for.',
  'Dispatch fees explained for owner-operators: typical rates, what a fair fee looks like on a real week, and the extras that make a cheap rate expensive.',
  'how much does a truck dispatcher charge',
  array['truck dispatcher cost', 'dispatch fee percentage', 'owner operator dispatch service', 'truck dispatch services', 'how much do dispatchers charge per load']::text[],
  array['Truck Dispatch', 'Owner-Operators', 'Dispatch Fees', 'Broker Rates']::text[],
  true,
  'published',
  now()
)
on conflict (slug) do update set
  title = excluded.title, excerpt = excluded.excerpt, content = excluded.content, category = excluded.category,
  author = excluded.author, image = excluded.image, image_alt = excluded.image_alt, seo_title = excluded.seo_title,
  seo_description = excluded.seo_description, social_description = excluded.social_description,
  primary_keyword = excluded.primary_keyword, secondary_keywords = excluded.secondary_keywords, tags = excluded.tags,
  featured = excluded.featured, status = excluded.status;

select slug, status, published_at from public.blog_posts where slug = 'how-much-does-a-truck-dispatcher-charge';
